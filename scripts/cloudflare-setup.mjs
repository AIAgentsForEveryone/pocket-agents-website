#!/usr/bin/env node
// Automates the Cloudflare zone setup for Pocket Agents with a scoped API token.
//
//   CLOUDFLARE_API_TOKEN=... FORWARD_TO=you@example.com node scripts/cloudflare-setup.mjs          # dry run
//   CLOUDFLARE_API_TOKEN=... FORWARD_TO=you@example.com node scripts/cloudflare-setup.mjs --apply  # make changes
//
// What it does (each step is skipped if it is already in place):
//   1. DNS: proxied placeholder records for www.getpocketagents.com, pocketagentsapp.com and
//      www.pocketagentsapp.com, so the redirect rules below can run. Existing records are never
//      changed or deleted; if a record already exists for a name, it is reported and left alone.
//   2. Redirect Rules (301, path and query kept):
//        www.getpocketagents.com/*                       -> https://getpocketagents.com/*
//        pocketagentsapp.com/*, www.pocketagentsapp.com/* -> https://getpocketagents.com/*
//   3. SSL/TLS: Full (strict), Always Use HTTPS, HSTS (1 year, include subdomains, no preload).
//   4. Email Routing on getpocketagents.com: MX + SPF (added by Cloudflare), DMARC,
//      destination address FORWARD_TO (Cloudflare emails it a verification link) and rules for
//      contact@, support@ and privacy@. pocketagentsapp.com gets "no mail" SPF and DMARC records.
//
// Token permissions (Profile → API Tokens → Create Custom Token), for both zones:
//   Zone → Zone: Read · Zone → DNS: Edit · Zone → Zone Settings: Edit ·
//   Zone → Single Redirect: Edit · Zone → Email Routing Rules: Edit ·
//   Account → Email Routing Addresses: Edit
// The token is read from the environment only. Never commit it.

const PRIMARY = "getpocketagents.com";
const SECONDARY = "pocketagentsapp.com";
const ALIASES = ["contact", "support", "privacy"];
const API = "https://api.cloudflare.com/client/v4";

const token = process.env.CLOUDFLARE_API_TOKEN;
const forwardTo = process.env.FORWARD_TO;
const apply = process.argv.includes("--apply");
if (!token) {
  console.error("Set CLOUDFLARE_API_TOKEN in the environment.");
  process.exit(1);
}

const log = (...a) => console.log(...a);
const plan = (msg) => log(apply ? `  ✔ ${msg}` : `  • would ${msg}`);

async function cf(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!json.success) {
    const err = new Error(`${method} ${path} → ${res.status} ${JSON.stringify(json.errors || json)}`);
    err.status = res.status;
    throw err;
  }
  return json.result;
}
const write = async (method, path, body) => (apply ? cf(method, path, body) : null);

async function zone(name) {
  const [z] = await cf("GET", `/zones?name=${name}`);
  if (!z) throw new Error(`Zone ${name} not found for this token.`);
  return z;
}

async function ensureRecord(zoneId, rec) {
  const existing = await cf("GET", `/zones/${zoneId}/dns_records?name=${rec.name}&per_page=100`);
  const same = existing.filter((r) => r.type === rec.type);
  const conflicting = existing.filter((r) => ["A", "AAAA", "CNAME"].includes(r.type));
  if (rec.type === "TXT") {
    const match = same.find((r) => r.content.replaceAll('"', "").startsWith(rec.content.split(";")[0].split(" ")[0]));
    if (match) return log(`  = TXT ${rec.name} already exists ("${match.content}"); left unchanged`);
  } else if (conflicting.length) {
    return log(`  = ${rec.name} already has ${conflicting.map((r) => `${r.type} ${r.content}${r.proxied ? " (proxied)" : ""}`).join(", ")}; left unchanged`);
  }
  await write("POST", `/zones/${zoneId}/dns_records`, rec);
  plan(`add ${rec.type} ${rec.name} → ${rec.content}${rec.proxied ? " (proxied)" : ""}`);
}

async function ensureRedirect(zoneId, ref, description, expression) {
  const phase = `/zones/${zoneId}/rulesets/phases/http_request_dynamic_redirect/entrypoint`;
  const rule = {
    ref,
    description,
    expression,
    action: "redirect",
    action_parameters: {
      from_value: {
        status_code: 301,
        target_url: { expression: `concat("https://${PRIMARY}", http.request.uri.path)` },
        preserve_query_string: true,
      },
    },
    enabled: true,
  };
  let ruleset = null;
  try {
    ruleset = await cf("GET", phase);
  } catch (e) {
    if (e.status !== 404) throw e;
  }
  if (!ruleset) {
    await write("PUT", phase, { rules: [rule] });
    return plan(`create redirect rule "${description}"`);
  }
  if ((ruleset.rules || []).some((r) => r.ref === ref || r.expression === expression)) {
    return log(`  = redirect rule "${description}" already exists`);
  }
  await write("POST", `/zones/${zoneId}/rulesets/${ruleset.id}/rules`, rule);
  plan(`add redirect rule "${description}" (existing rules kept)`);
}

async function setSetting(zoneId, id, value, label) {
  const cur = await cf("GET", `/zones/${zoneId}/settings/${id}`);
  if (JSON.stringify(cur.value) === JSON.stringify(value)) return log(`  = ${label} already set`);
  await write("PATCH", `/zones/${zoneId}/settings/${id}`, { value });
  plan(`set ${label}`);
}

log(apply ? "Applying changes…" : "Dry run (add --apply to make these changes):");
const primary = await zone(PRIMARY);
const secondary = await zone(SECONDARY);
const accountId = primary.account.id;
const PLACEHOLDER = { type: "AAAA", content: "100::", proxied: true, ttl: 1, comment: "Redirect-only placeholder (Pocket Agents)" };

log("\n1. DNS for redirects");
await ensureRecord(primary.id, { ...PLACEHOLDER, name: `www.${PRIMARY}` });
await ensureRecord(secondary.id, { ...PLACEHOLDER, name: SECONDARY });
await ensureRecord(secondary.id, { ...PLACEHOLDER, name: `www.${SECONDARY}` });
log(`  (the apex ${PRIMARY} record is created by the Worker custom domain, not here)`);

log("\n2. Redirect rules");
await ensureRedirect(primary.id, "www_to_apex", `www.${PRIMARY} → ${PRIMARY}`, `(http.host eq "www.${PRIMARY}")`);
await ensureRedirect(
  secondary.id,
  "secondary_to_primary",
  `${SECONDARY} → ${PRIMARY}`,
  `(http.host in {"${SECONDARY}" "www.${SECONDARY}"})`,
);

log("\n3. SSL/TLS");
const hsts = { strict_transport_security: { enabled: true, max_age: 31536000, include_subdomains: true, preload: false, nosniff: true } };
for (const z of [primary, secondary]) {
  log(` ${z.name}`);
  await setSetting(z.id, "ssl", "strict", "SSL mode Full (strict)");
  await setSetting(z.id, "always_use_https", "on", "Always Use HTTPS");
  await setSetting(z.id, "security_header", hsts, "HSTS");
}

log("\n4. Email");
const mx = await cf("GET", `/zones/${primary.id}/dns_records?type=MX&per_page=100`);
const cfMx = mx.every((r) => r.content.endsWith("mx.cloudflare.net"));
if (mx.length && !cfMx) {
  log(`  ! ${PRIMARY} already has MX records (${mx.map((r) => r.content).join(", ")}).`);
  log("    Email Routing would replace your current mail provider, so this step is skipped. Tell Claude what those records are for.");
} else {
  if (!mx.length) {
    await write("POST", `/zones/${primary.id}/email/routing/dns`, {});
    plan(`enable Email Routing on ${PRIMARY} (Cloudflare adds its MX and SPF records)`);
  } else log("  = Email Routing MX records already present");
  await ensureRecord(primary.id, { type: "TXT", name: `_dmarc.${PRIMARY}`, content: `v=DMARC1; p=quarantine; adkim=r; aspf=r`, ttl: 1 });
  if (!forwardTo) {
    log("  ! FORWARD_TO is not set, so destination address and routing rules were skipped.");
  } else {
    const addrs = await cf("GET", `/accounts/${accountId}/email/routing/addresses?per_page=50`);
    const dest = addrs.find((a) => a.email.toLowerCase() === forwardTo.toLowerCase());
    if (!dest) {
      await write("POST", `/accounts/${accountId}/email/routing/addresses`, { email: forwardTo });
      plan(`add destination ${forwardTo} (Cloudflare emails it a verification link: click it)`);
    } else log(`  = destination ${forwardTo} exists (${dest.verified ? "verified" : "NOT verified yet: check your inbox"})`);
    const rules = await cf("GET", `/zones/${primary.id}/email/routing/rules?per_page=50`);
    for (const alias of ALIASES) {
      const addr = `${alias}@${PRIMARY}`;
      if (rules.some((r) => r.matchers?.some((m) => m.value === addr))) {
        log(`  = rule for ${addr} already exists`);
        continue;
      }
      await write("POST", `/zones/${primary.id}/email/routing/rules`, {
        name: `${alias} → inbox`,
        enabled: true,
        matchers: [{ type: "literal", field: "to", value: addr }],
        actions: [{ type: "forward", value: [forwardTo] }],
      });
      plan(`forward ${addr} → ${forwardTo}`);
    }
  }
}
log(` ${SECONDARY} (sends no email: block spoofing)`);
await ensureRecord(secondary.id, { type: "TXT", name: SECONDARY, content: "v=spf1 -all", ttl: 1 });
await ensureRecord(secondary.id, { type: "TXT", name: `_dmarc.${SECONDARY}`, content: "v=DMARC1; p=reject; adkim=s; aspf=s", ttl: 1 });

log(apply ? "\nDone. Run scripts/verify.sh to check everything." : "\nNothing changed. Re-run with --apply.");
