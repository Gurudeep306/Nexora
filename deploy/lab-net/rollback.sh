#!/usr/bin/env bash
# Undo deploy/lab-net/setup.sh (phase P29): the packaged Caddy and the
# Caddyfile from before, the token and the certificate timer removed, the
# app's LAB_* settings taken out. Run as root:
#
#   bash /opt/nexora/deploy/lab-net/rollback.sh
set -uo pipefail
APP_DIR=${APP_DIR:-/opt/nexora}
DEPLOY_USER=${DEPLOY_USER:-deploy}
BACKUP=/etc/caddy/Caddyfile.before-lab-net

echo "== Putting Caddy back"
if grep -q caddy.default <<<"$(dpkg-divert --list /usr/bin/caddy)"; then
  rm -f /usr/bin/caddy
  dpkg-divert --rename --remove /usr/bin/caddy >/dev/null
  echo "   the packaged Caddy is /usr/bin/caddy again"
fi
[ -f "$BACKUP" ] && cp -p "$BACKUP" /etc/caddy/Caddyfile && echo "   the Caddyfile from before is back"
rm -f /etc/systemd/system/caddy.service.d/lab-net.conf /etc/caddy/lab-net.env
systemctl disable --now nexora-lab-hello-cert.timer >/dev/null 2>&1 || true
rm -f /etc/systemd/system/nexora-lab-hello-cert.timer /etc/systemd/system/nexora-lab-hello-cert.service /usr/local/sbin/nexora-lab-hello-cert
systemctl daemon-reload
systemctl restart caddy && echo "   Caddy restarted"

echo "== The app's settings"
if [ -f "$APP_DIR/.env" ]; then
  sed -i '/^LAB_HELLO_PORT=/d; /^LAB_HELLO_CERT=/d; /^LAB_HELLO_KEY=/d; /^LAB_HELLO_URL=/d; /^LAB_PROBE_FRESH=/d; /^LAB_NET_DNS=/d' "$APP_DIR/.env"
  sudo -u "$DEPLOY_USER" -H bash -lc "cd '$APP_DIR' && pm2 reload deploy/oracle/ecosystem.config.cjs --update-env" >/dev/null && echo "   LAB_* removed, app reloaded"
fi
echo "Rolled back. (The copy $BACKUP is kept.)"
