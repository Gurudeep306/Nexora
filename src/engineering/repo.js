'use strict';
/*
  "Your own project" for the Project map (phase P11, RISKS.md R24,
  CONTRACTS.md C7 `GET /api/engineering/repo`): a public GitHub repository's
  default branch, streamed to the learner's browser as GitHub's own gzip
  tarball and never stored.

  The guard against server-side request forgery is that the server never
  fetches an address it was given. It reads an owner and a repository name
  out of `https://github.com/<owner>/<repo>`, checks both against GitHub's
  own naming rules, and builds the one address it ever fetches itself:
  `https://codeload.github.com/<owner>/<repo>/tar.gz/HEAD`. Redirects are not
  followed (a renamed repository answers 404 here), and the size and time are
  capped. The browser unpacks the archive (DecompressionStream plus a small
  tar reader), so nothing here parses it.
*/

const ARCHIVE_HOST = 'codeload.github.com';
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_MS = 20 * 1000;
const DAILY = 10;

// GitHub: a user or organisation name is 1–39 letters, digits or single
// hyphens, not starting or ending with one; a repository name is letters,
// digits, '.', '_' and '-', and never '.' or '..'.
const OWNER = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const REPO = /^[A-Za-z0-9._-]{1,100}$/;

/** `https://github.com/<owner>/<repo>` (a trailing `/` or `.git` allowed) → { owner, repo }, else null. */
function parseRepoUrl(input) {
  if (typeof input !== 'string' || input.length > 200) return null;
  let u;
  try {
    u = new URL(input.trim());
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' || u.hostname !== 'github.com' || u.port || u.username || u.password || u.search || u.hash) return null;
  const parts = u.pathname.replace(/\/$/, '').split('/').slice(1);
  if (parts.length !== 2) return null;
  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/, '');
  if (!OWNER.test(owner) || !REPO.test(repo) || repo === '.' || repo === '..') return null;
  return { owner, repo };
}

const archiveUrl = ({ owner, repo }) => `https://${ARCHIVE_HOST}/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/tar.gz/HEAD`;

/**
 * Streams the archive to `res`. Resolves to what happened, so the route can
 * give back the learner's daily share when nothing reached them:
 *   { sent: true }                         the whole archive went out
 *   { sent: false, status, error }         answered with an error before any byte (404, 413, 502, 504)
 *   { sent: 'cut', reason }                cut off after it began ('size' or 'time')
 * `beforeError` runs (and is awaited) before an error answer goes out, so the
 * share is back before the learner can see the answer and ask again.
 */
async function streamArchive(target, res, { fetchImpl = fetch, maxBytes = MAX_BYTES, maxMs = MAX_MS, beforeError = async () => {} } = {}) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, maxMs);
  const fail = async (status, error) => {
    clearTimeout(timer);
    await beforeError();
    if (!res.headersSent) res.status(status).json({ error });
    return { sent: false, status, error };
  };
  let upstream;
  try {
    upstream = await fetchImpl(archiveUrl(target), { redirect: 'manual', signal: controller.signal, headers: { 'User-Agent': 'NexoraGuru-ProjectMap', Accept: 'application/x-gzip, application/gzip' } });
  } catch {
    return timedOut ? fail(504, 'eng.ui.map.repo.slow') : fail(502, 'eng.ui.map.repo.unreachable');
  }
  if (upstream.status === 404 || (upstream.status >= 300 && upstream.status < 400)) {
    controller.abort();
    return fail(404, 'eng.ui.map.repo.missing');
  }
  if (upstream.status !== 200 || !upstream.body) {
    controller.abort();
    return fail(502, 'eng.ui.map.repo.unreachable');
  }
  const declared = Number(upstream.headers.get('content-length'));
  if (declared > maxBytes) {
    controller.abort();
    return fail(413, 'eng.ui.map.repo.too-big');
  }

  const reader = upstream.body.getReader();
  let total = 0;
  try {
    let first = await reader.read();
    if (first.done) return fail(502, 'eng.ui.map.repo.unreachable');
    res.status(200);
    res.set({ 'Content-Type': 'application/gzip', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': `attachment; filename="${target.repo}.tar.gz"` });
    for (let chunk = first; !chunk.done; chunk = await reader.read()) {
      total += chunk.value.byteLength;
      if (total > maxBytes) {
        controller.abort();
        clearTimeout(timer);
        res.destroy();
        return { sent: 'cut', reason: 'size' };
      }
      if (!res.write(Buffer.from(chunk.value))) await new Promise((r) => res.once('drain', r));
    }
    clearTimeout(timer);
    res.end();
    return { sent: true };
  } catch {
    clearTimeout(timer);
    if (!res.headersSent) return timedOut ? fail(504, 'eng.ui.map.repo.slow') : fail(502, 'eng.ui.map.repo.unreachable');
    res.destroy();
    return { sent: 'cut', reason: timedOut ? 'time' : 'error' };
  }
}

module.exports = { parseRepoUrl, archiveUrl, streamArchive, MAX_BYTES, MAX_MS, DAILY, ARCHIVE_HOST };
