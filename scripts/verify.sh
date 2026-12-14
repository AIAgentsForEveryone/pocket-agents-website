#!/usr/bin/env bash
# Checks the live site against the definition of done. Run from any computer with curl:
#   bash scripts/verify.sh
# Prints PASS/FAIL per check and the raw `curl -I` output for the security headers.
set -u
P=https://getpocketagents.com
pass=0; fail=0
ok()  { echo "PASS  $1"; pass=$((pass+1)); }
bad() { echo "FAIL  $1"; fail=$((fail+1)); }

status_loc() { curl -s -o /dev/null -w '%{http_code} %{redirect_url}' --max-time 15 "$1"; }

expect_redirect() { # url expected_target
  read -r code loc <<<"$(status_loc "$1")"
  if [[ "$code" == "301" && "$loc" == "$2" ]]; then ok "$1 → 301 $2"; else bad "$1 → $code $loc (expected 301 $2)"; fi
}
expect_200() {
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$1")
  [[ "$code" == "200" ]] && ok "$1 → 200" || bad "$1 → $code"
}

echo "== Primary domain"
expect_200 "$P/"
for p in privacy terms delete-account support; do expect_200 "$P/$p"; done
code=$(curl -s -o /dev/null -w '%{http_code}' "$P/this-page-does-not-exist"); [[ $code == 404 ]] && ok "unknown path → 404" || bad "unknown path → $code"
expect_redirect "http://getpocketagents.com/privacy" "$P/privacy"
expect_redirect "https://www.getpocketagents.com/terms?x=1" "$P/terms?x=1"

echo "== Footer links"
html=$(curl -s "$P/")
for p in /privacy /terms /delete-account /support; do
  grep -q "href=\"$p\"" <<<"$html" && ok "footer links to $p" || bad "no link to $p"
done

echo "== Secondary domain (path and query preserved)"
for host in pocketagentsapp.com www.pocketagentsapp.com; do
  expect_redirect "https://$host/" "$P/"
  expect_redirect "https://$host/privacy" "$P/privacy"
  expect_redirect "https://$host/some/deep/path?utm_source=test&a=1" "$P/some/deep/path?utm_source=test&a=1"
  final=$(curl -sL -o /dev/null -w '%{url_effective}' --max-time 15 "http://$host/support?q=1")
  [[ "$final" == "$P/support?q=1" ]] && ok "http://$host/support?q=1 ends at $final" || bad "http://$host/support?q=1 ends at $final"
done

echo "== Security headers"
h=$(curl -sI "$P/")
for name in strict-transport-security content-security-policy x-content-type-options referrer-policy permissions-policy; do
  grep -qi "^$name:" <<<"$h" && ok "header $name" || bad "missing header $name"
done
echo; echo "---- curl -I $P/ ----"; echo "$h"

echo "== SEO files"
expect_200 "$P/sitemap-index.xml"
expect_200 "$P/robots.txt"
expect_200 "$P/og-image.png"

echo; echo "Result: $pass passed, $fail failed"
[[ $fail -eq 0 ]]
