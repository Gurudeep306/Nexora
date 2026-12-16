#!/usr/bin/env bash
# The lab's live probes on the server (phase P29; RISKS.md R25, S11).
#
# Run as root on the server, from the app's checkout (the owner pastes one line
# into Azure → the VM → Run command → RunShellScript; docs/engineering/OWNER-REVIEW.md):
#
#   CF_API_TOKEN='<the Cloudflare token>' bash /opt/nexora/deploy/lab-net/setup.sh
#
# Without CF_API_TOKEN it sets up everything except the fresh-connection names
# (*.probe.nexoraguru.in). Safe to run again. Undo: bash deploy/lab-net/rollback.sh
#
# What it does, in order (it stops at the first problem, and puts everything
# back by itself if the site does not answer afterwards):
#   1. Checks that the DNS works from here (spike S11 part a). If not, the
#      lab's lookup rests and lessons show their Model (LAB_NET_DNS=off).
#   2. Checks /etc/caddy/Caddyfile is the one this repository expects, and keeps a copy.
#   3. Downloads Caddy built with caddy-l4 and caddy-dns/cloudflare from
#      Caddy's own build service and checks both add-ons are in it. The
#      packaged Caddy is kept aside (dpkg-divert), so apt never overwrites ours.
#   4. Stores the Cloudflare token for Caddy only (root-only file).
#   5. Installs deploy/lab-net/Caddyfile, validates it, restarts Caddy.
#   6. Checks https://nexoraguru.in still answers; if not, rolls back.
#   7. Waits for hello.lab's certificate and copies it for the app (a timer
#      keeps the copy fresh after each renewal).
#   8. Adds the LAB_* settings to /opt/nexora/.env and reloads the app.
#   9. Checks each probe and prints a short report.
set -euo pipefail

APP_DIR=${APP_DIR:-/opt/nexora}
DEPLOY_USER=${DEPLOY_USER:-deploy}
SITE=${SITE:-nexoraguru.in}
HERE="$APP_DIR/deploy/lab-net"
HELLO_PORT=8444
CERT_DIR="$APP_DIR/data/lab-hello"
ENV_FILE="$APP_DIR/.env"
BACKUP=/etc/caddy/Caddyfile.before-lab-net

say() { printf '\n== %s\n' "$*"; }
ok() { printf '   OK  %s\n' "$*"; }
warn() { printf '   NOTE %s\n' "$*"; }
die() { printf '\n   STOPPED: %s\n   Nothing else was changed. Send a screenshot of this to Claude.\n' "$*"; exit 1; }

[ "$(id -u)" = 0 ] || die "run this as root (Azure Run command does)."
[ -f "$HERE/Caddyfile" ] || die "$HERE/Caddyfile not found: is the app at $APP_DIR, on the latest main?"
command -v caddy >/dev/null || die "Caddy is not installed."

# ---------------------------------------------------------------- 1. DNS
say "1. Can this server ask the internet's DNS directly?"
DNS_LIVE=on
if sudo -u "$DEPLOY_USER" -H node "$APP_DIR/scripts/engineering/capture-net.mjs" --check >/tmp/lab-net-dns.txt 2>&1; then
  ok "yes: $(head -1 /tmp/lab-net-dns.txt)"
else
  DNS_LIVE=off
  warn "no (Azure may block outgoing DNS). The lookup will show its labelled Model instead."
  head -5 /tmp/lab-net-dns.txt | sed 's/^/        /'
fi

# --------------------------------------------------------- 2. the Caddyfile
say "2. Checking the current Caddyfile"
normalize() { grep -v '^\s*#' "$1" | sed 's/[[:space:]]\+/ /g; s/^ //; s/ $//' | grep -v '^$'; }
expected=$(mktemp)
sed "s/^api\.nexoraguru\.in {/${SITE}, www.${SITE}, api.${SITE} {/" "$APP_DIR/deploy/oracle/Caddyfile" >"$expected"
current=/etc/caddy/Caddyfile
[ -f "$BACKUP" ] && current="$BACKUP" # a second run compares the original
if ! diff <(normalize "$expected") <(normalize "$current") >/tmp/lab-net-caddy.diff; then
  if [ "${FORCE:-}" != 1 ]; then
    cat /tmp/lab-net-caddy.diff | head -40
    die "the server's Caddyfile is not the one this repository expects (the lines above differ). Claude must look at it first."
  fi
  warn "it differs, continuing because FORCE=1"
fi
[ -f "$BACKUP" ] || cp -p /etc/caddy/Caddyfile "$BACKUP"
ok "kept a copy at $BACKUP"

# ------------------------------------------------------- 3. Caddy with add-ons
say "3. Caddy with the layer-4 and Cloudflare DNS add-ons"
mods=$(caddy list-modules 2>/dev/null || true)
if grep -qx 'layer4' <<<"$mods" && grep -qx 'dns.providers.cloudflare' <<<"$mods"; then
  ok "already installed: $(caddy version | cut -d' ' -f1)"
else
  arch=$(dpkg --print-architecture)
  curl -fsSL --retry 3 -o /tmp/caddy.lab-net "https://caddyserver.com/api/download?os=linux&arch=${arch}&p=github.com%2Fmholt%2Fcaddy-l4&p=github.com%2Fcaddy-dns%2Fcloudflare" || die "could not download Caddy from caddyserver.com."
  chmod 755 /tmp/caddy.lab-net
  newmods=$(/tmp/caddy.lab-net list-modules)
  grep -qx 'layer4' <<<"$newmods" || die "the downloaded Caddy has no layer4 add-on."
  grep -qx 'dns.providers.cloudflare' <<<"$newmods" || die "the downloaded Caddy has no Cloudflare add-on."
  # keep the packaged binary as /usr/bin/caddy.default; apt updates go there, not over ours
  if ! grep -q caddy.default <<<"$(dpkg-divert --list /usr/bin/caddy)"; then
    dpkg-divert --divert /usr/bin/caddy.default --rename /usr/bin/caddy >/dev/null
  fi
  install -m 755 /tmp/caddy.lab-net /usr/bin/caddy
  ok "installed $(caddy version | cut -d' ' -f1); the packaged one is /usr/bin/caddy.default"
fi

# --------------------------------------------------------- 4. the token
say "4. The Cloudflare token (for the *.probe certificate)"
FRESH=off
install -d -m 755 /etc/systemd/system/caddy.service.d
if [ -n "${CF_API_TOKEN:-}" ]; then
  umask 077
  printf 'CF_API_TOKEN=%s\n' "$CF_API_TOKEN" >/etc/caddy/lab-net.env
  chown root:root /etc/caddy/lab-net.env && chmod 600 /etc/caddy/lab-net.env
  umask 022
  printf '[Service]\nEnvironmentFile=/etc/caddy/lab-net.env\n' >/etc/systemd/system/caddy.service.d/lab-net.conf
  systemctl daemon-reload
  FRESH=on
  ok "stored in /etc/caddy/lab-net.env (root only)"
elif [ -f /etc/caddy/lab-net.env ]; then
  FRESH=on
  ok "kept the token stored earlier"
else
  warn "no token given: the fresh-connection names stay off (everything else works)"
fi

# --------------------------------------------------------- 5. the new Caddyfile
say "5. The new Caddyfile"
new=$(mktemp)
sed "s/nexoraguru\.in/${SITE}/g" "$HERE/Caddyfile" >"$new"
if [ "$FRESH" = off ]; then sed -i '/^# BEGIN probe/,/^# END probe/d' "$new"; fi
( set -a; [ -f /etc/caddy/lab-net.env ] && . /etc/caddy/lab-net.env; caddy validate --config "$new" --adapter caddyfile >/tmp/lab-net-validate.txt 2>&1 ) || { tail -3 /tmp/lab-net-validate.txt; die "the new Caddyfile did not validate (the old one is still in place)."; }
install -m 644 "$new" /etc/caddy/Caddyfile
chown -R caddy:caddy /var/log/caddy
systemctl restart caddy
ok "Caddy restarted with the new Caddyfile"

# --------------------------------------------------------- 6. still up?
say "6. Is the site still up?"
up=0
for _ in $(seq 1 30); do
  if curl -fsS --max-time 5 --resolve "${SITE}:443:127.0.0.1" "https://${SITE}/api/health" >/dev/null 2>&1; then up=1; break; fi
  sleep 2
done
if [ "$up" != 1 ]; then
  printf '\n   The site did not answer: putting everything back.\n'
  bash "$HERE/rollback.sh"
  die "the site did not answer with the new Caddy, so it was rolled back."
fi
ok "https://${SITE} answers"

# --------------------------------------------------------- 7. hello.lab's certificate
say "7. hello.lab's certificate for the hello reader"
install -m 755 "$HERE/copy-hello-cert.sh" /usr/local/sbin/nexora-lab-hello-cert
cat >/etc/systemd/system/nexora-lab-hello-cert.service <<UNIT
[Unit]
Description=Copy hello.lab.${SITE}'s certificate for the lab's hello reader
[Service]
Type=oneshot
Environment=SITE=${SITE} CERT_DIR=${CERT_DIR} DEPLOY_USER=${DEPLOY_USER}
ExecStart=/usr/local/sbin/nexora-lab-hello-cert
UNIT
cat >/etc/systemd/system/nexora-lab-hello-cert.timer <<'UNIT'
[Unit]
Description=Keep the hello reader's certificate copy fresh
[Timer]
OnBootSec=2min
OnUnitActiveSec=6h
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable --now nexora-lab-hello-cert.timer >/dev/null
HELLO=off
for _ in $(seq 1 45); do
  if SITE="$SITE" CERT_DIR="$CERT_DIR" DEPLOY_USER="$DEPLOY_USER" /usr/local/sbin/nexora-lab-hello-cert >/dev/null 2>&1; then HELLO=on; break; fi
  sleep 4
done
if [ "$HELLO" = on ]; then ok "copied to $CERT_DIR"; else warn "no certificate for hello.lab.${SITE} yet: is its DNS record there (grey cloud)? The timer will copy it once Caddy has it; run this script again then."; fi

# --------------------------------------------------------- 8. the app's settings
say "8. The app's settings"
set_env() {
  local key=$1 value=$2
  if grep -q "^${key}=" "$ENV_FILE"; then sed -i "s|^${key}=.*|${key}=${value}|" "$ENV_FILE"; else printf '%s=%s\n' "$key" "$value" >>"$ENV_FILE"; fi
}
set_env LAB_NET_DNS "$DNS_LIVE"
set_env LAB_PROBE_FRESH "$FRESH"
if [ "$HELLO" = on ]; then
  set_env LAB_HELLO_PORT "$HELLO_PORT"
  set_env LAB_HELLO_CERT "$CERT_DIR/cert.pem"
  set_env LAB_HELLO_KEY "$CERT_DIR/key.pem"
  set_env LAB_HELLO_URL "https://hello.lab.${SITE}/"
fi
sudo -u "$DEPLOY_USER" -H bash -lc "cd '$APP_DIR' && pm2 reload deploy/oracle/ecosystem.config.cjs --update-env" >/dev/null
ok "LAB_* settings written to $ENV_FILE and the app reloaded"

# --------------------------------------------------------- 9. report
say "9. Report"
sleep 5
panel=$(curl -fsS --max-time 10 --resolve "${SITE}:443:127.0.0.1" "https://${SITE}/lab/net/panel" || true)
echo "   panel: $panel" | cut -c1-300
if [ "$HELLO" = on ]; then
  if grep -q '"hello"' <<<"$(curl -fsS --max-time 10 --resolve "hello.lab.${SITE}:443:127.0.0.1" "https://hello.lab.${SITE}/" || true)"; then ok "hello.lab reads hellos"; else warn "hello.lab did not answer yet"; fi
fi
if [ "$FRESH" = on ]; then
  name="$(head -c 8 /dev/urandom | od -An -tx1 | tr -d ' \n').probe.${SITE}"
  if grep -q ok <<<"$(curl -fsS --max-time 20 --resolve "${name}:443:127.0.0.1" "https://${name}/lab/net/ping" || true)"; then ok "a fresh probe name answers"; else warn "the probe names are not ready yet (their certificate can take a few minutes; their DNS record must exist)"; fi
fi
printf '\nDone. DNS lookups: %s. Hello reader: %s. Fresh connections: %s.\n' "$DNS_LIVE" "$HELLO" "$FRESH"
