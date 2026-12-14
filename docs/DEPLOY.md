# Deploying getpocketagents.com

Hosting: **Cloudflare Workers with static assets**, connected to GitHub with **Workers Builds**.
This is Cloudflare's current recommendation for new static sites (Pages still works, but new
features land on Workers). `wrangler.jsonc` in this repo holds the config; there is no Worker
script, Cloudflare serves `dist/` directly and applies `public/_headers`.

Work in this order. Steps marked 🔑 need your Cloudflare or GitHub login.

---

## A. Connect GitHub and get a preview URL

1. 🔑 Cloudflare dashboard → **Workers & Pages** → **Create application** → **Import a repository**
   (on some accounts the button is **Create → Workers → Import a repository**).
2. 🔑 **Connect GitHub** → install the *Cloudflare Workers and Pages* GitHub App on the
   **AIAgentsForEveryone** account → choose **Only select repositories** →
   `pocket-agents-website` → **Install & Authorize**.
3. Back in Cloudflare, pick `AIAgentsForEveryone/pocket-agents-website` and fill in:

   | Field | Value |
   |---|---|
   | Project name | `pocket-agents-website` (must match `name` in `wrangler.jsonc`) |
   | Production branch | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Non-production branch deploy command | `npx wrangler versions upload` |
   | Root directory | `/` (leave empty) |
   | Builds for non-production branches | **On** |

4. **Advanced settings → Build variables** (add both; leave the token empty for now):
   - `PUBLIC_PLAY_STORE_URL` = `https://play.google.com/store/apps/details?id=com.pocketagents`
   - `PUBLIC_CF_WEB_ANALYTICS_TOKEN` = *(from step C, later)*
5. **Deploy**. When it finishes, the Worker page shows a URL like
   `https://pocket-agents-website.<your-subdomain>.workers.dev`. **Send that URL to Claude** for
   review before connecting domains.

PR previews: every PR now gets a build, and the preview URL is posted as a comment on the PR.
To check: open a small PR (e.g. edit README) and look for the Cloudflare comment.

---

## B. Connect the primary domain (after you approve the preview)

1. 🔑 **Workers & Pages → pocket-agents-website → Settings → Domains & Routes → Add →
   Custom domain** → `getpocketagents.com` → **Add domain**.
   - Cloudflare creates the DNS record and certificate itself.
   - If it says a DNS record already exists for `getpocketagents.com`, tell Claude what it is
     before deleting anything (it may be a registrar parking record).
2. Do **not** add `www` here. `www` is handled by a redirect rule (step D) so it 301s to the apex.

---

## C. Web Analytics (cookieless)

1. 🔑 Dashboard home → **Analytics & Logs → Web Analytics → Add a site**.
2. Hostname: `getpocketagents.com`. Choose **manual setup (JS snippet)**, not automatic, so the
   script isn't added twice.
3. Copy the `token` value from the snippet (the string inside `{"token": "…"}`).
4. Worker → **Settings → Build → Variables and secrets** → set
   `PUBLIC_CF_WEB_ANALYTICS_TOKEN` to it → **Deployments → Retry/redeploy** the latest `main`
   build (or push any commit).

---

## D. DNS, redirects, SSL and email

You can do this part either with the script (fast) or by hand.

### Option 1: script with a scoped API token (recommended)

1. 🔑 **My Profile → API Tokens → Create Token → Create Custom Token**:
   - Permissions: `Zone · Zone · Read`, `Zone · DNS · Edit`, `Zone · Zone Settings · Edit`,
     `Zone · Single Redirect · Edit`, `Zone · Email Routing Rules · Edit`,
     `Account · Email Routing Addresses · Edit`
   - Zone resources: **Include → Specific zone →** `getpocketagents.com` and
     `pocketagentsapp.com`
   - Account resources: your account. TTL: 1 day is plenty.
2. On your computer (Node 22+), in this repo:
   ```bash
   export CLOUDFLARE_API_TOKEN=…            # never commit this
   export FORWARD_TO=you@example.com        # your inbox
   node scripts/cloudflare-setup.mjs        # dry run: shows what it would change
   node scripts/cloudflare-setup.mjs --apply
   ```
   It never edits or deletes existing records. Anything already there is reported and skipped.
3. Click the verification link Cloudflare emails to `FORWARD_TO`.
4. Delete the token when you're done (**API Tokens → … → Delete**).

### Option 2: by hand

**D1. Placeholder DNS records** (needed so redirect rules can run; they never serve content)

| Zone | Type | Name | Content | Proxy |
|---|---|---|---|---|
| getpocketagents.com | AAAA | `www` | `100::` | Proxied (orange) |
| pocketagentsapp.com | AAAA | `@` | `100::` | Proxied |
| pocketagentsapp.com | AAAA | `www` | `100::` | Proxied |

🔑 Select the zone → **DNS → Records → Add record**. If a record with that name already exists,
stop and tell Claude what it is.

**D2. www → apex** · 🔑 zone `getpocketagents.com` → **Rules → Overview → Create rule →
Redirect Rule** → *Template:* **Redirect from WWW to root** (or custom):
- If incoming requests match: Custom filter expression → `(http.host eq "www.getpocketagents.com")`
- Then: **Dynamic** → `concat("https://getpocketagents.com", http.request.uri.path)`
- Status code **301**, **Preserve query string** ✔ → **Deploy**

**D3. Secondary domain → primary** · 🔑 zone `pocketagentsapp.com` → **Rules → Overview →
Create rule → Redirect Rule**:
- Rule name: `pocketagentsapp → getpocketagents`
- Expression: `(http.host in {"pocketagentsapp.com" "www.pocketagentsapp.com"})`
- Then: **Dynamic** → `concat("https://getpocketagents.com", http.request.uri.path)`
- Status code **301**, **Preserve query string** ✔ → **Deploy**

**D4. SSL/TLS** (do it on **both** zones) · 🔑
- **SSL/TLS → Overview → Configure → Full (strict)** → Save
- **SSL/TLS → Edge Certificates → Always Use HTTPS → On**
- **SSL/TLS → Edge Certificates → HTTP Strict Transport Security (HSTS) → Enable HSTS** →
  Max-Age **12 months**, Include subdomains **On**, Preload **Off**, No-Sniff **On**.
  (Leave Preload off for now: it is very hard to undo.)

**D5. Email Routing** · 🔑 zone `getpocketagents.com` → **Email → Email Routing**
1. **Get started / Enable Email Routing**. If the zone already has MX records, **stop** and tell
   Claude: enabling would replace your current mail setup.
2. **Destination addresses → Add destination address** → your inbox → click the verification
   email.
3. **Routing rules → Create address**: `support` → *Send to an email* → your inbox → Save.
   Repeat for `privacy` and `contact`.
4. Cloudflare offers **Add records and enable**: accept. It adds 3 MX records
   (`route1/2/3.mx.cloudflare.net`) and SPF `v=spf1 include:_spf.mx.cloudflare.net ~all`.
5. **DNS → Records → Add record**: TXT, name `_dmarc`, content
   `v=DMARC1; p=quarantine; adkim=r; aspf=r`.
6. Zone `pocketagentsapp.com` (it never sends mail), add two TXT records:
   `@` → `v=spf1 -all` and `_dmarc` → `v=DMARC1; p=reject; adkim=s; aspf=s`.

> If you later want to *send* email as support@ (e.g. Gmail "Send mail as"), you'll need that
> provider's SPF include and DKIM added first, or replies may land in spam.

---

## E. Verify

```bash
bash scripts/verify.sh
```

It checks HTTPS, www → apex, every secondary-domain URL (path + query) → primary, the four
legal/support pages and footer links, 404s, the security headers (and prints the `curl -I`
output), sitemap and robots. Then:

- Send a test email to `contact@`, `support@` and `privacy@getpocketagents.com` from a
  different address and confirm all three arrive.
- Lighthouse: Chrome → open the site → DevTools → **Lighthouse** → Mobile → Analyze, or
  https://pagespeed.web.dev/analysis?url=https://getpocketagents.com

---

## F. Google Play Console

- **App content → Privacy policy:** `https://getpocketagents.com/privacy`
- **App content → Data safety → Data deletion:** `https://getpocketagents.com/delete-account`
- **Store listing → Website:** `https://getpocketagents.com`; **Email:** `support@getpocketagents.com`
- In the app repo, point the in-app "About & privacy" link and `PRIVACY_POLICY.md` to
  `https://getpocketagents.com/privacy` and replace `CONTACT_EMAIL`.
