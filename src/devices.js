// Settings → Devices (docs/redesign/06 E3): each signed-in session, shown as
// "Chrome on Windows · Active now". A session is named by a hash of its id,
// never the id itself, so the list can't be used to take over a session.
const crypto = require("crypto");

/** SHA-256 of a session id, shortened: the id the client sees. */
const sessionKey = (sid) => crypto.createHash("sha256").update(String(sid)).digest("hex").slice(0, 32);

/** "Chrome", "Windows" from a user agent, with no extra package. Order matters. */
function parseAgent(ua) {
  const s = String(ua || "");
  const app = /NexoraGuru|Tauri/i.test(s) ? "NexoraGuru app" : null;
  const browser =
    app ||
    (/Edg(e|A|iOS)?\//.test(s) && "Edge") ||
    (/OPR\/|Opera/.test(s) && "Opera") ||
    (/SamsungBrowser\//.test(s) && "Samsung Internet") ||
    (/Firefox\/|FxiOS\//.test(s) && "Firefox") ||
    (/Chrome\/|CriOS\//.test(s) && "Chrome") ||
    (/Safari\//.test(s) && /Version\//.test(s) && "Safari") ||
    (s ? "A browser" : "Unknown");
  const os =
    (/iPad/.test(s) && "iPad") ||
    (/iPhone|iPod/.test(s) && "iPhone") ||
    (/Android/.test(s) && "Android") ||
    (/Windows/.test(s) && "Windows") ||
    (/CrOS/.test(s) && "ChromeOS") ||
    (/Mac OS X|Macintosh/.test(s) && "Mac") ||
    (/Linux/.test(s) && "Linux") ||
    "Unknown";
  return { browser, os };
}

const TOUCH_MS = 60 * 1000;

/** Middleware: note when a signed-in session was last used, at most once a minute. */
function touchLastSeen(req, _res, next) {
  const s = req.session;
  if (s?.user?.username) {
    const now = Date.now();
    if (!s.lastSeen || now - s.lastSeen >= TOUCH_MS) s.lastSeen = now;
  }
  next();
}

module.exports = { sessionKey, parseAgent, touchLastSeen, TOUCH_MS };
