/*
 * Serves the client's index.html with the site's default theme written in
 * (Admin → Site → Default theme), so the very first paint — the landing page,
 * sign-in and every other page — already wears it. The first-paint script in
 * client/index.html reads <meta name="nx-default-style"> when the visitor has
 * not chosen a theme of their own on this device.
 */
const fs = require("fs");

const META_RE = /<meta name="nx-default-style" content="[^"]*"\s*\/?>/;
let cached = { file: "", mtime: 0, html: "" };

function readIndex(file) {
  const mtime = fs.statSync(file).mtimeMs;
  if (cached.file !== file || cached.mtime !== mtime) cached = { file, mtime, html: fs.readFileSync(file, "utf8") };
  return cached.html;
}

/** The page with the default style in its meta tag (ids are [a-z-] only). */
function withDefaultStyle(html, style) {
  const id = typeof style === "string" && /^[a-z-]{2,40}$/.test(style) ? style : "";
  return html.replace(META_RE, `<meta name="nx-default-style" content="${id}" />`);
}

/** Express handler factory: send `file` with the current default style. */
function sendIndex(file, getSettings) {
  return async (req, res, next) => {
    try {
      const settings = await getSettings();
      res.setHeader("Cache-Control", "no-cache");
      res.type("html").send(withDefaultStyle(readIndex(file), settings.default_style));
    } catch (e) {
      next(e);
    }
  };
}

module.exports = { withDefaultStyle, sendIndex };
