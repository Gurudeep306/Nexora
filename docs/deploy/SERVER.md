# Where the site runs (2026-11)

| Part | Where | Notes |
|---|---|---|
| Website + API | Azure VM `nexora-api`, region `indiasouthcentral` (India), size `Standard_B2ats_v2` (2 vCPU, 1 GB + 2 GB swap), Ubuntu 24.04 | Paid from the Azure for Students credit (no card on the account). One server answers `nexoraguru.in`, `www` and `api` through Caddy (HTTPS from Let's Encrypt). |
| Database | Turso `nexora-in`, group `india`, `aws-ap-south-1` (Mumbai) | The server keeps a synced local copy (`TURSO_REPLICA_DIR=/opt/nexora/data/replicas`), so reads come from its disk. The old `nexora` database (Virginia) is kept as a fallback for now. |
| DNS | Cloudflare (domain registered at GoDaddy) | `A @` and `A api` → the server, `CNAME www` → `nexoraguru.in`, all **DNS only** (grey) so Caddy can renew its certificates. |
| Render | Suspended | Was the host until 2026-11-19. |

## Deploys

Merging to `main` runs CI, then **Deploy site** (`.github/workflows/deploy-api.yml`):
it builds the pages on GitHub's runner, copies them to the server, checks out
the tested commit there, installs server packages and reloads pm2. If the new
version isn't healthy it rolls back. It needs the repository secrets
`DEPLOY_HOST`, `DEPLOY_USER` (`deploy`), `DEPLOY_SSH_KEY` and, optionally,
`DEPLOY_KNOWN_HOSTS`.

## Setting up a server from scratch

1. Ubuntu 24.04, ports 22, 80 and 443 open.
2. `curl -fsSL https://raw.githubusercontent.com/Gurudeep306/Nexora/main/deploy/oracle/setup.sh -o setup.sh`
3. On a 1 GB server: `sudo ENABLE_PISTON=0 SWAP_SIZE=2G bash setup.sh` (code runs on the remote judge). With 4 GB or more, plain `sudo bash setup.sh` also installs Piston.
4. Fill `/opt/nexora/.env` (Turso URL and token, `SESSION_SECRET`, OAuth keys, …), set `API_URL`, `PUBLIC_URL` and `APP_URL` to `https://nexoraguru.in`, and run the script again.
5. In `/etc/caddy/Caddyfile`, serve `nexoraguru.in, www.nexoraguru.in, api.nexoraguru.in`.
6. Add the deploy key and secrets above, then run **Deploy site** once from the Actions tab: it puts the pages (`client/dist`) on the server.

## The Engineering lab's live probes (P29)

`/lab/net/*` (the DNS lookup, the ping and the live panel's data) runs in the
app itself and needs nothing on the server except outgoing DNS (UDP and TCP
to port 53). Two more parts need Caddy built with two free add-ons
(`deploy/lab-net/`):

- `hello.lab.nexoraguru.in`: Caddy's layer-4 add-on (caddy-l4) passes these
  connections, unread, to the app's TLS hello reader on `127.0.0.1:8444`
  (`src/engineering/tls-hello.js`), still on port 443. Caddy obtains the
  name's certificate over port 80; a systemd timer
  (`nexora-lab-hello-cert.timer`) copies it to `/opt/nexora/data/lab-hello/`
  for the app.
- `*.probe.nexoraguru.in`: never-used names for the fresh-connection probe,
  with a wildcard certificate through Cloudflare's DNS API (caddy-dns/cloudflare;
  the token in `/etc/caddy/lab-net.env`, root only). Only `/lab/net/ping`
  answers there.

`deploy/lab-net/setup.sh` does all of it (the owner's steps are in
`docs/engineering/OWNER-REVIEW.md`), keeping the packaged Caddy as
`/usr/bin/caddy.default` (`dpkg-divert`) and the old Caddyfile as
`/etc/caddy/Caddyfile.before-lab-net`; `deploy/lab-net/rollback.sh` puts both
back. The app reads `LAB_NET_DNS`, `LAB_PROBE_FRESH`, `LAB_HELLO_PORT`,
`LAB_HELLO_CERT`, `LAB_HELLO_KEY` and `LAB_HELLO_URL` from `/opt/nexora/.env`
(the script writes them). Check: `curl -s https://nexoraguru.in/lab/net/panel`.

## Turso: copying a database between locations

`turso db create … --from-dump` reported success but produced an empty
database for our 482 MB dump. What worked:

```bash
turso db shell nexora .dump > dump.sql
sqlite3 copy.db < dump.sql
turso db create nexora-in --group india --from-file copy.db
turso db shell nexora-in "select count(*) from users"   # compare with the source
```

Delete `dump.sql` and `copy.db` afterwards: they hold users' data.
