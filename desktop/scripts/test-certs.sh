#!/usr/bin/env bash
# For the release pipeline's update test: a throwaway certificate authority and
# a certificate for 127.0.0.1 it signs, valid for two days. The CI machine
# trusts the authority, so the app's normal HTTPS checks pass unchanged.
#   bash desktop/scripts/test-certs.sh <folder>   → ca.pem, cert.pem, key.pem
set -euo pipefail
d="$1"
mkdir -p "$d"
cd "$d"
cat > ca.cnf <<'CNF'
[req]
distinguished_name = dn
prompt = no
x509_extensions = v3_ca
[dn]
CN = NexoraGuru update test CA
[v3_ca]
basicConstraints = critical, CA:TRUE
keyUsage = critical, keyCertSign, cRLSign
subjectKeyIdentifier = hash
CNF
cat > leaf.cnf <<'CNF'
basicConstraints = critical, CA:FALSE
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = IP:127.0.0.1, DNS:localhost
authorityKeyIdentifier = keyid
CNF
openssl req -x509 -newkey rsa:2048 -nodes -days 2 -keyout ca-key.pem -out ca.pem -config ca.cnf
openssl req -newkey rsa:2048 -nodes -keyout key.pem -out leaf.csr -subj "/CN=127.0.0.1"
openssl x509 -req -in leaf.csr -CA ca.pem -CAkey ca-key.pem -CAcreateserial -days 2 -sha256 -out cert.pem -extfile leaf.cnf
openssl x509 -in cert.pem -noout -subject -ext subjectAltName
