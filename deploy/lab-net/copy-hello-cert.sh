#!/usr/bin/env bash
# Copy hello.lab's certificate, which Caddy obtains and renews, to where the
# app's hello reader reads it (phase P29). Installed by setup.sh as
# /usr/local/sbin/nexora-lab-hello-cert and run by a timer every 6 hours; the
# app notices a changed file within a minute. Exits 1 while there is no
# certificate yet.
set -euo pipefail
SITE=${SITE:-nexoraguru.in}
CERT_DIR=${CERT_DIR:-/opt/nexora/data/lab-hello}
DEPLOY_USER=${DEPLOY_USER:-deploy}
name="hello.lab.${SITE}"
# Caddy keeps certificates per issuer (Let's Encrypt, or ZeroSSL as its fallback): take the newest
crt=$(find /var/lib/caddy -type f -path "*/${name}/${name}.crt" -printf '%T@ %p\n' 2>/dev/null | sort -nr | head -1 | cut -d' ' -f2-)
[ -n "$crt" ] || { echo "no certificate for ${name} yet"; exit 1; }
key="${crt%.crt}.key"
[ -f "$key" ] || { echo "no key next to $crt"; exit 1; }
install -d -m 700 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$CERT_DIR"
if ! cmp -s "$crt" "$CERT_DIR/cert.pem" || ! cmp -s "$key" "$CERT_DIR/key.pem"; then
  install -m 600 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$key" "$CERT_DIR/key.pem.new"
  install -m 644 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$crt" "$CERT_DIR/cert.pem.new"
  mv "$CERT_DIR/key.pem.new" "$CERT_DIR/key.pem"
  mv "$CERT_DIR/cert.pem.new" "$CERT_DIR/cert.pem"
  echo "copied $crt"
else
  echo "already current"
fi
