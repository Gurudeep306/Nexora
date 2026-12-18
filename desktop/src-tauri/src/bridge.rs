//! The app's own small web server on 127.0.0.1.
//!
//! Pages, scripts, pictures and animations: the app always shows the site's
//! current version. Each launch asks the server for the latest page; the
//! files it names are kept in the app's own cache, and the copy of the site
//! built into the app (`client/dist`) is the fallback for the first launch and
//! for when there is no internet. So every change pushed to the site appears in
//! the app by itself, with nothing to download.
//!
//! Data (`/api`, `/socket.io`, uploads, sign-in) is passed on to the
//! NexoraGuru server, so the app shares one database with the site: the same
//! accounts, progress, messages and rooms.
//!
//! The sign-in cookie lives here, in the app's own jar (saved in the app's data
//! folder), not in the web view. The window only ever talks to 127.0.0.1, so it
//! sees one site and nothing is blocked as a third-party cookie.

use std::{
    collections::HashSet,
    net::SocketAddr,
    path::{Component, Path, PathBuf},
    sync::{Arc, Mutex},
    time::{Duration, Instant},
};

use axum::{
    body::Body,
    extract::{
        ws::{Message as AxMsg, WebSocket, WebSocketUpgrade},
        FromRequestParts, Request, State,
    },
    http::{header, HeaderMap, HeaderName, HeaderValue, Method, StatusCode},
    response::{IntoResponse, Response},
    Router,
};
use cookie_store::CookieStore;
use futures_util::{SinkExt, StreamExt};
use tokio_tungstenite::tungstenite::{client::IntoClientRequest, Message as TMsg};
use tower::ServiceExt;
use bytes::Bytes;
use tower_http::services::ServeFile;
use url::Url;

/// Paths that always belong to the server, never to the built-in pages.
const SERVER_PREFIXES: &[&str] = &[
    "/api/",
    "/socket.io/",
    "/uploads/",
    "/auth/",
    "/legacy",
    "/forgebuilder",
    "/studio",
    "/live-class",
];

/// Request headers that describe this hop, not the request.
const HOP_HEADERS: &[&str] = &[
    "host",
    "connection",
    "keep-alive",
    "proxy-connection",
    "proxy-authorization",
    "te",
    "trailer",
    "transfer-encoding",
    "upgrade",
    "content-length",
    "cookie",
    "origin",
    "referer",
];

/// Largest request body passed on (video explanations upload in pieces).
const MAX_BODY: usize = 512 * 1024 * 1024;

/// How long a page waits for the server before showing the saved copy.
const PAGE_WAIT: Duration = Duration::from_secs(5);

/// How often the app may ask the server whether the site has a new version.
const VERSION_EVERY: Duration = Duration::from_secs(60);

/// Shows a system notification: (title, text).
pub type Notify = Arc<dyn Fn(String, String) + Send + Sync>;

/// Something the app does with an address (open it in the browser, or in its window).
pub type OpenUrl = Arc<dyn Fn(String) + Send + Sync>;

/// How long the app waits for a sign-in in the browser (Google or GitHub) to come back.
const HANDOFF_WAIT: Duration = Duration::from_secs(15 * 60);

pub struct Config {
    /// The NexoraGuru server, e.g. https://nexoraguru.in
    pub upstream: Url,
    /// The built-in pages (a copy of client/dist).
    pub site_dir: PathBuf,
    /// Where the latest pages and files from the server are kept.
    pub cache_dir: PathBuf,
    /// Where the sign-in cookie is kept between launches.
    pub jar_file: Option<PathBuf>,
    /// The port to listen on. A fixed port keeps the window's own storage
    /// (theme, Dock, exam choice) the same from one launch to the next.
    pub port: u16,
    /// Turns the site's alerts into system notifications (the app sets it).
    pub notify: Option<Notify>,
    /// Opens an address in the default browser (sign-in with Google or GitHub).
    pub open_external: Option<OpenUrl>,
    /// Shows a page of the app in its window, and brings it forward (after sign-in).
    pub on_signed_in: Option<OpenUrl>,
}

struct Bridge {
    upstream: Url,
    site_dir: PathBuf,
    cache_dir: PathBuf,
    client: reqwest::Client,
    jar: Mutex<CookieStore>,
    jar_file: Option<PathBuf>,
    /// Files already checked against the server in this launch.
    checked: Mutex<HashSet<String>>,
    /// The port the window uses; requests for any other address are refused.
    port: u16,
    notify: Option<Notify>,
    /// The site's newest version seen, and when it was checked.
    latest: Mutex<Option<(String, Instant)>>,
    open_external: Option<OpenUrl>,
    on_signed_in: Option<OpenUrl>,
    /// The browser sign-in the app started: its random state and when.
    handoff: Mutex<Option<(String, Instant)>>,
}

/// Start the server; returns the address it listens on.
pub async fn start(cfg: Config) -> std::io::Result<SocketAddr> {
    // Both HTTP clients use rustls; pick its crypto once for the whole app.
    let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();

    let jar = cfg
        .jar_file
        .as_deref()
        .and_then(load_jar)
        .unwrap_or_default();
    let client = reqwest::Client::builder()
        // Pass redirects back to the window unchanged; it follows them itself.
        .redirect(reqwest::redirect::Policy::none())
        .build()
        .map_err(std::io::Error::other)?;
    // The usual port keeps the window's saved settings (they belong to its
    // address). Right after an update the old copy may still be closing, so
    // wait a few seconds for it before taking any free port.
    let mut listener = None;
    for _ in 0..20 {
        match tokio::net::TcpListener::bind(("127.0.0.1", cfg.port)).await {
            Ok(l) => {
                listener = Some(l);
                break;
            }
            Err(_) => tokio::time::sleep(std::time::Duration::from_millis(250)).await,
        }
    }
    let listener = match listener {
        Some(l) => l,
        // Still taken (another program): use any free one.
        None => tokio::net::TcpListener::bind(("127.0.0.1", 0)).await?,
    };
    let addr = listener.local_addr()?;
    let bridge = Arc::new(Bridge {
        upstream: cfg.upstream,
        site_dir: cfg.site_dir,
        cache_dir: cfg.cache_dir,
        client,
        jar: Mutex::new(jar),
        jar_file: cfg.jar_file,
        checked: Mutex::new(HashSet::new()),
        port: addr.port(),
        notify: cfg.notify,
        latest: Mutex::new(None),
        open_external: cfg.open_external,
        on_signed_in: cfg.on_signed_in,
        handoff: Mutex::new(None),
    });
    let app = Router::new().fallback(handle).with_state(bridge);
    tokio::spawn(async move {
        let _ = axum::serve(listener, app).await;
    });
    Ok(addr)
}

async fn handle(State(b): State<Arc<Bridge>>, req: Request) -> Response {
    // The browser coming back from a sign-in (Google or GitHub). It is not the app's
    // window, so it is checked by the state only the app knows instead.
    if req.uri().path() == "/__nexora-app/signin" && req.method() == Method::GET {
        return signin_from_browser(b, req).await;
    }
    if !from_the_window(b.port, req.headers()) {
        return (StatusCode::FORBIDDEN, "Only the NexoraGuru app can use this.").into_response();
    }
    let path = req.uri().path().to_owned();
    if let Some(what) = path.strip_prefix("/__nexora-app/") {
        return app_route(b, what.to_owned(), req).await;
    }
    // Sign-in with Google or GitHub happens in the browser and comes back here.
    if req.method() == Method::GET && b.open_external.is_some() {
        if let Some(provider) = browser_signin(&path) {
            return begin_browser_signin(&b, provider);
        }
    }
    if is_server_path(&path) {
        return if is_websocket(req.headers()) {
            ws_proxy(b, req).await
        } else {
            proxy(b, req).await
        };
    }
    if req.method() == Method::GET || req.method() == Method::HEAD {
        return if is_page(&path) { page(b, req).await } else { file(b, req, &path).await };
    }
    proxy(b, req).await
}

/* ── who may use the bridge ───────────────────────────────────────────── */

/// The bridge carries the person's NexoraGuru sign-in, so only the app's own
/// window may use it. Any other web page open on this computer (in a browser)
/// could otherwise send requests to 127.0.0.1 and ride on that sign-in:
/// - the address must be this bridge's own (stops DNS rebinding),
/// - a request that names where it comes from must come from the window,
/// - browsers mark requests one site sends to another; those are refused.
fn from_the_window(port: u16, h: &HeaderMap) -> bool {
    let ours = |v: &str| v == format!("127.0.0.1:{port}") || v == format!("localhost:{port}");
    let host_ok = h.get(header::HOST).and_then(|v| v.to_str().ok()).is_some_and(ours);
    let origin_ok = match h.get(header::ORIGIN).and_then(|v| v.to_str().ok()) {
        None => true,
        Some(o) => o.strip_prefix("http://").is_some_and(ours),
    };
    let not_cross_site = h.get("sec-fetch-site").and_then(|v| v.to_str().ok()) != Some("cross-site");
    host_ok && origin_ok && not_cross_site
}

/* ── sign-in with Google or GitHub: in the browser, then back to the app ── */
//
// Google shows its sign-in only in a real browser, and GitHub's own sign-in
// offers "Continue with Google", passkeys and saved sign-ins that only work
// there too (the way OAuth for apps is meant to be done, RFC 8252). The app
// opens /auth/<provider> in the browser with its port and a random state; the server
// (src/app-handoff.js) answers by sending the browser to
// /__nexora-app/signin with a one-time pass. The app checks the state, swaps
// the pass for a session of its own (POST /auth/app-pass) and opens the result
// in its window.

fn random_state() -> String {
    let mut buf = [0u8; 32];
    let _ = getrandom::fill(&mut buf);
    buf.iter().map(|b| format!("{b:02x}")).collect()
}

/// The providers whose sign-in goes through the browser, by their start address.
fn browser_signin(path: &str) -> Option<&'static str> {
    match path {
        "/auth/google" => Some("google"),
        "/auth/github" => Some("github"),
        _ => None,
    }
}

fn begin_browser_signin(b: &Bridge, provider: &'static str) -> Response {
    let state = random_state();
    if let Ok(mut h) = b.handoff.lock() {
        *h = Some((state.clone(), Instant::now()));
    }
    let Ok(mut url) = b.upstream.join(&format!("/auth/{provider}")) else {
        return offline();
    };
    url.query_pairs_mut()
        .append_pair("app_port", &b.port.to_string())
        .append_pair("app_state", &state);
    if let Some(open) = &b.open_external {
        open(url.to_string());
    }
    let (text, again) = match provider {
        "github" => (
            "GitHub sign-in opened in your browser. Finish there and this window signs you in by itself.",
            r#"<a class="primary" href="/auth/github">Open the browser again</a><a href="/auth">Back to sign-in</a>"#,
        ),
        _ => (
            "Google sign-in opened in your browser. Finish there and this window signs you in by itself.",
            r#"<a class="primary" href="/auth/google">Open the browser again</a><a href="/auth">Back to sign-in</a>"#,
        ),
    };
    // The window waits as long as the app accepts the answer (HANDOFF_WAIT), and says so.
    handoff_page(&Handoff { title: "Continue in your browser", text, actions: again, wait: HANDOFF_WAIT.as_secs(), close: false })
}

async fn signin_from_browser(b: Arc<Bridge>, req: Request) -> Response {
    let mut pass = None;
    let mut state = None;
    for (k, v) in url::form_urlencoded::parse(req.uri().query().unwrap_or("").as_bytes()) {
        match k.as_ref() {
            "pass" => pass = Some(v.into_owned()),
            "state" => state = Some(v.into_owned()),
            _ => {}
        }
    }
    // Only the sign-in this app started, once, and not long ago.
    let expected = b.handoff.lock().ok().and_then(|mut h| h.take());
    let ok_state = match (&expected, &state) {
        (Some((want, at)), Some(got)) => want == got && at.elapsed() < HANDOFF_WAIT,
        _ => false,
    };
    let (Some(pass), true) = (pass, ok_state) else {
        return handoff_page(&Handoff {
            title: "This sign-in link has expired",
            text: "Links to the app work once, and only for a short time. Start again from the app.",
            ..Handoff::default()
        });
    };
    let Ok(url) = b.upstream.join("/auth/app-pass") else { return offline() };
    let mut headers = HeaderMap::new();
    headers.insert(header::ORIGIN, HeaderValue::from_static("http://127.0.0.1"));
    headers.insert(header::CONTENT_TYPE, HeaderValue::from_static("application/json"));
    headers.insert(header::ACCEPT, HeaderValue::from_static("application/json"));
    let body = Bytes::from(serde_json::json!({ "pass": pass }).to_string());
    let rb = build_request(&b, Method::POST, &url, &headers, Some(body));
    let answer = match rb.send().await {
        Ok(res) => {
            keep_cookies(&b, &url, res.headers());
            res.json::<serde_json::Value>().await.ok()
        }
        Err(_) => None,
    };
    let next = answer
        .as_ref()
        .filter(|v| v.get("ok").and_then(|x| x.as_bool()) == Some(true))
        .and_then(|v| v.get("next").and_then(|x| x.as_str()))
        .filter(|n| n.starts_with('/') && !n.starts_with("//"))
        .map(str::to_owned);
    match next {
        Some(next) => {
            if let Some(show) = &b.on_signed_in {
                show(next);
            }
            handoff_page(&Handoff {
                title: "You're signed in to the app",
                text: "You can close this tab and go back to NexoraGuru. This browser isn't signed in.",
                close: true,
                ..Handoff::default()
            })
        }
        None => handoff_page(&Handoff {
            title: "Sign-in didn't finish",
            text: "The app couldn't finish signing you in. Start again from the app.",
            ..Handoff::default()
        }),
    }
}

/// What one hand-off page says (fixed texts only: no user data ever reaches it).
#[derive(Default)]
struct Handoff {
    title: &'static str,
    text: &'static str,
    /// Links: the first may be the ink button (class "primary").
    actions: &'static str,
    /// Seconds this window keeps waiting, counted down on the page (0: none).
    wait: u64,
    /// The browser tab after success: try to close itself after 3 s.
    close: bool,
}

/// The small page used during the hand-off.
fn handoff_html(h: &Handoff) -> String {
    include_str!("handoff.html")
        .replace("{{TITLE}}", h.title)
        .replace("{{TEXT}}", h.text)
        .replace("{{ACTIONS}}", h.actions)
        .replace("{{NOTE}}", "")
        .replace("{{WAIT}}", &h.wait.to_string())
        .replace("{{CLOSE}}", if h.close { "1" } else { "0" })
}

fn handoff_page(h: &Handoff) -> Response {
    html_response(Bytes::from(handoff_html(h)))
}

/* ── the app's own helpers: version check, notifications, script ─────────── */

async fn app_route(b: Arc<Bridge>, what: String, req: Request) -> Response {
    match (req.method().clone(), what.as_str()) {
        (Method::GET, "app.js") => {
            let mut res = Response::new(Body::from(include_str!("app.js")));
            res.headers_mut()
                .insert(header::CONTENT_TYPE, HeaderValue::from_static("text/javascript; charset=utf-8"));
            no_cache(res.headers_mut());
            res
        }
        (Method::GET, "version") => {
            let build = latest_build(&b).await;
            let mut res = axum::Json(serde_json::json!({ "build": build })).into_response();
            no_cache(res.headers_mut());
            res
        }
        (Method::POST, "notify") => {
            let Ok(body) = axum::body::to_bytes(req.into_body(), 16 * 1024).await else {
                return StatusCode::PAYLOAD_TOO_LARGE.into_response();
            };
            let Ok(v) = serde_json::from_slice::<serde_json::Value>(&body) else {
                return StatusCode::BAD_REQUEST.into_response();
            };
            let field = |k: &str, max: usize| v.get(k).and_then(|x| x.as_str()).unwrap_or("").chars().take(max).collect::<String>();
            let title = field("title", 120);
            if let (Some(notify), false) = (&b.notify, title.is_empty()) {
                notify(title, field("body", 300));
            }
            StatusCode::NO_CONTENT.into_response()
        }
        _ => StatusCode::NOT_FOUND.into_response(),
    }
}

/// The site's newest version: asks the server at most once a minute.
async fn latest_build(b: &Arc<Bridge>) -> Option<String> {
    if let Ok(guard) = b.latest.lock() {
        if let Some((build, at)) = guard.as_ref() {
            if at.elapsed() < VERSION_EVERY {
                return Some(build.clone());
            }
        }
    }
    let url = b.upstream.join("/").ok()?;
    let rb = build_request(b, Method::GET, &url, &HeaderMap::new(), None);
    let res = tokio::time::timeout(PAGE_WAIT, rb.send()).await.ok()?.ok()?;
    keep_cookies(b, &url, res.headers());
    let body = tokio::time::timeout(PAGE_WAIT, res.bytes()).await.ok()?.ok()?;
    if !contains(&body, b"/assets/") {
        // Not the app page (private-mode screen, an error): no version to compare.
        return None;
    }
    let build = build_id(&body);
    seen_build(b, &build);
    Some(build)
}

fn seen_build(b: &Bridge, build: &str) {
    if let Ok(mut guard) = b.latest.lock() {
        *guard = Some((build.to_owned(), Instant::now()));
    }
}

/// A short name for one version of the site: its page's script and style
/// files, whose names change whenever their content does.
fn build_id(index: &[u8]) -> String {
    use std::hash::{Hash, Hasher};
    let mut names = asset_names(index);
    names.sort();
    names.dedup();
    let mut h = std::collections::hash_map::DefaultHasher::new();
    names.hash(&mut h);
    format!("{:016x}", h.finish())
}

/// The app's helper script and the page's version, put at the top of <head>
/// so the script runs before the site's own code.
fn inject(index: &[u8]) -> Bytes {
    if !contains(index, b"/assets/") {
        return Bytes::copy_from_slice(index);
    }
    let tag = format!(
        "<meta name=\"nexora-build\" content=\"{}\"><script src=\"/__nexora-app/app.js\" defer></script>",
        build_id(index)
    );
    let lower = index.to_ascii_lowercase();
    match lower.windows(5).position(|w| w == b"<head").and_then(|i| lower[i..].iter().position(|&c| c == b'>').map(|j| i + j + 1)) {
        Some(at) => {
            let mut out = Vec::with_capacity(index.len() + tag.len());
            out.extend_from_slice(&index[..at]);
            out.extend_from_slice(tag.as_bytes());
            out.extend_from_slice(&index[at..]);
            Bytes::from(out)
        }
        None => Bytes::copy_from_slice(index),
    }
}

/* ── pages and files ──────────────────────────────────────────────────── */

/// An address of the app (a React route, or the start page), not a file.
fn is_page(path: &str) -> bool {
    !has_extension(path) || path.ends_with("/index.html")
}

/// The latest page from the server; the saved copy when it can't be reached.
async fn page(b: Arc<Bridge>, req: Request) -> Response {
    let Some(url) = upstream_url(&b, &req) else {
        return saved_page(&b).await;
    };
    // Pages and files the app keeps are fetched uncompressed, so the saved copy is plain.
    let rb = build_request(&b, Method::GET, &url, &plain(req.headers()), None);
    let res = match tokio::time::timeout(PAGE_WAIT, rb.send()).await {
        Ok(Ok(r)) => r,
        // No connection at all: say so plainly (the page reloads itself when back).
        Ok(Err(e)) if e.is_connect() => return offline_page(),
        // Slow or interrupted: open the saved copy; data follows when it can.
        _ => return saved_page(&b).await,
    };
    keep_cookies(&b, &url, res.headers());
    let html = res
        .headers()
        .get(header::CONTENT_TYPE)
        .and_then(|v| v.to_str().ok())
        .is_some_and(|v| v.starts_with("text/html"));
    if !res.status().is_success() || !html {
        // A redirect or an error: the window handles it as the website would.
        return to_response(&b, res);
    }
    let csp = res.headers().get(header::CONTENT_SECURITY_POLICY).cloned();
    let body = match tokio::time::timeout(PAGE_WAIT, res.bytes()).await {
        Ok(Ok(body)) => body,
        _ => return saved_page(&b).await,
    };
    // Keep it for the next launch without internet (only the real app page),
    // and when it is a new version of the site, fetch all of that version's
    // files in the background so every screen also works offline.
    if contains(&body, b"/assets/") {
        seen_build(&b, &build_id(&body));
        let saved = b.cache_dir.join("index.html");
        let changed = tokio::fs::read(&saved).await.map_or(true, |old| old != body);
        if changed {
            write_atomic(&saved, &body).await;
            tokio::spawn(fetch_whole_build(b.clone(), body.clone()));
        }
    }
    let mut out = html_response(inject(&body));
    if let Some(v) = csp.and_then(|v| clean_csp(&v)) {
        out.headers_mut().insert(header::CONTENT_SECURITY_POLICY, v);
    }
    out
}

/// Every file of one version of the site: start from the files the page names,
/// then follow the names inside each script and style sheet. Files under
/// /assets/ carry their content in their name, so one already kept (or built
/// into the app) never needs fetching again.
async fn fetch_whole_build(b: Arc<Bridge>, index: Bytes) {
    let mut seen: HashSet<String> = HashSet::new();
    let mut queue: Vec<String> = asset_names(&index);
    while let Some(name) = queue.pop() {
        if !seen.insert(name.clone()) {
            continue;
        }
        let cached = b.cache_dir.join("assets").join(&name);
        let bundled = b.site_dir.join("assets").join(&name);
        let body = if let Ok(x) = tokio::fs::read(&cached).await {
            Bytes::from(x)
        } else if let Ok(x) = tokio::fs::read(&bundled).await {
            Bytes::from(x)
        } else {
            let Ok(url) = b.upstream.join(&format!("/assets/{name}")) else { continue };
            let rb = build_request(&b, Method::GET, &url, &HeaderMap::new(), None);
            let Ok(res) = rb.send().await else { return }; // offline: try again next launch
            if res.status() != StatusCode::OK {
                continue;
            }
            let Ok(body) = res.bytes().await else { return };
            write_atomic(&cached, &body).await;
            body
        };
        if name.ends_with(".js") || name.ends_with(".css") {
            queue.extend(asset_names(&body).into_iter().filter(|n| !seen.contains(n)));
        }
    }
}

/// The file names after every "assets/" in a page, script or style sheet.
fn asset_names(text: &[u8]) -> Vec<String> {
    let mut out = Vec::new();
    let pat = b"assets/";
    let mut i = 0;
    while i + pat.len() <= text.len() {
        if &text[i..i + pat.len()] == pat {
            let start = i + pat.len();
            let mut end = start;
            while end < text.len() && (text[end].is_ascii_alphanumeric() || matches!(text[end], b'.' | b'_' | b'-')) {
                end += 1;
            }
            let name = String::from_utf8_lossy(&text[start..end]).into_owned();
            // A real file name: has an extension, does not climb out.
            if name.contains('.') && !name.starts_with('.') && !name.contains("..") {
                out.push(name);
            }
            i = end.max(i + 1);
        } else {
            i += 1;
        }
    }
    out
}

/// The window's headers without "send it compressed".
fn plain(h: &HeaderMap) -> HeaderMap {
    let mut h = h.clone();
    h.remove(header::ACCEPT_ENCODING);
    h
}

fn contains(hay: &[u8], needle: &[u8]) -> bool {
    hay.windows(needle.len()).any(|w| w == needle)
}

async fn saved_page(b: &Bridge) -> Response {
    for dir in [&b.cache_dir, &b.site_dir] {
        if let Ok(bytes) = tokio::fs::read(dir.join("index.html")).await {
            return html_response(inject(&bytes));
        }
    }
    (StatusCode::INTERNAL_SERVER_ERROR, "The app's pages are missing. Please reinstall NexoraGuru.").into_response()
}

fn offline_page() -> Response {
    html_response(Bytes::from_static(include_bytes!("offline.html")))
}

fn html_response(body: Bytes) -> Response {
    let mut res = Response::new(Body::from(body));
    res.headers_mut()
        .insert(header::CONTENT_TYPE, HeaderValue::from_static("text/html; charset=utf-8"));
    no_cache(res.headers_mut());
    res
}

/// A script, style, picture or font.
///
/// Files under /assets/ have their content in their name, so a saved copy is
/// always right. Other files (pictures, figures) are shown from the saved copy
/// at once and checked against the server in the background, once a launch.
async fn file(b: Arc<Bridge>, req: Request, path: &str) -> Response {
    let Some(rel) = safe_relative(path) else {
        return StatusCode::NOT_FOUND.into_response();
    };
    let cached = b.cache_dir.join(&rel);
    let bundled = b.site_dir.join(&rel);
    let local = if cached.is_file() {
        Some(cached.clone())
    } else if bundled.is_file() {
        Some(bundled.clone())
    } else {
        None
    };
    if let Some(f) = local {
        if !path.starts_with("/assets/") {
            check_later(&b, path, cached, bundled);
        }
        return serve_file(&f, req).await;
    }
    // Not in the app yet: fetch it and keep it.
    let Some(url) = upstream_url(&b, &req) else {
        return StatusCode::NOT_FOUND.into_response();
    };
    let rb = build_request(&b, Method::GET, &url, &plain(req.headers()), None);
    let res = match rb.send().await {
        Ok(r) => r,
        Err(_) => return offline(),
    };
    if res.status() != StatusCode::OK {
        return to_response(&b, res);
    }
    let headers = res.headers().clone();
    let Ok(body) = res.bytes().await else {
        return offline();
    };
    write_atomic(&cached, &body).await;
    let mut out = Response::new(Body::from(body));
    for name in [header::CONTENT_TYPE, header::CACHE_CONTROL, header::ETAG, header::LAST_MODIFIED] {
        if let Some(v) = headers.get(&name) {
            out.headers_mut().insert(name, v.clone());
        }
    }
    out
}

/// Refresh a saved file from the server in the background, once per launch.
fn check_later(b: &Arc<Bridge>, path: &str, cached: PathBuf, bundled: PathBuf) {
    let first = b.checked.lock().map(|mut s| s.insert(path.to_owned())).unwrap_or(false);
    if !first {
        return;
    }
    let Ok(url) = b.upstream.join(path) else { return };
    let b = b.clone();
    tokio::spawn(async move {
        let rb = build_request(&b, Method::GET, &url, &HeaderMap::new(), None);
        let Ok(res) = rb.send().await else { return };
        if res.status() != StatusCode::OK {
            return;
        }
        let Ok(body) = res.bytes().await else { return };
        let same_as_bundled = tokio::fs::read(&bundled).await.is_ok_and(|x| x == body);
        if same_as_bundled {
            // The built-in copy is current: no need for a second copy.
            let _ = tokio::fs::remove_file(&cached).await;
        } else if tokio::fs::read(&cached).await.map_or(true, |x| x != body) {
            write_atomic(&cached, &body).await;
        }
    });
}

async fn serve_file(f: &Path, req: Request) -> Response {
    let (parts, _) = req.into_parts();
    let req = Request::from_parts(parts, Body::empty());
    match ServeFile::new(f).oneshot(req).await {
        Ok(res) => res.map(Body::new),
        Err(_) => StatusCode::NOT_FOUND.into_response(),
    }
}

/// "/a/b.png" as a relative path, refusing anything that climbs out.
fn safe_relative(path: &str) -> Option<PathBuf> {
    let decoded = percent_decode(path.trim_start_matches('/'))?;
    let rel = PathBuf::from(decoded);
    rel.components()
        .all(|c| matches!(c, Component::Normal(_)))
        .then_some(rel)
}

fn percent_decode(s: &str) -> Option<String> {
    let mut out = Vec::with_capacity(s.len());
    let bytes = s.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            let hex = std::str::from_utf8(&bytes[i + 1..i + 3]).ok()?;
            out.push(u8::from_str_radix(hex, 16).ok()?);
            i += 3;
        } else {
            out.push(bytes[i]);
            i += 1;
        }
    }
    String::from_utf8(out).ok()
}

async fn write_atomic(file: &Path, body: &[u8]) {
    if let Some(dir) = file.parent() {
        let _ = tokio::fs::create_dir_all(dir).await;
    }
    let tmp = file.with_extension(format!("part{}", std::process::id()));
    if tokio::fs::write(&tmp, body).await.is_ok() {
        let _ = tokio::fs::rename(&tmp, file).await;
    }
}

/// The server's page rules, minus "upgrade to https": the app's pages live on
/// http://127.0.0.1, which is already private to this Mac.
fn clean_csp(v: &HeaderValue) -> Option<HeaderValue> {
    let s = v.to_str().ok()?;
    let kept: Vec<&str> = s
        .split(';')
        .map(str::trim)
        .filter(|d| !d.is_empty() && !d.starts_with("upgrade-insecure-requests") && !d.starts_with("block-all-mixed-content"))
        .collect();
    HeaderValue::from_str(&kept.join("; ")).ok()
}

fn is_server_path(path: &str) -> bool {
    SERVER_PREFIXES.iter().any(|p| path.starts_with(p) || path == p.trim_end_matches('/'))
}

fn has_extension(path: &str) -> bool {
    path.rsplit('/').next().is_some_and(|last| last.contains('.'))
}

fn is_websocket(h: &HeaderMap) -> bool {
    h.get(header::UPGRADE)
        .and_then(|v| v.to_str().ok())
        .is_some_and(|v| v.eq_ignore_ascii_case("websocket"))
}

fn no_cache(h: &mut HeaderMap) {
    h.insert(header::CACHE_CONTROL, HeaderValue::from_static("no-cache"));
}

/// The server's address for a path and query of the window.
fn upstream_url(b: &Bridge, req: &Request) -> Option<Url> {
    let pq = req.uri().path_and_query().map(|x| x.as_str()).unwrap_or("/");
    b.upstream.join(pq).ok()
}

/// The server's origin, as browsers write it ("https://nexoraguru.in").
fn upstream_origin(b: &Bridge) -> String {
    b.upstream.origin().ascii_serialization()
}

fn cookie_header(b: &Bridge, url: &Url) -> Option<String> {
    let jar = b.jar.lock().ok()?;
    let pairs: Vec<String> = jar
        .get_request_values(url)
        .map(|(name, value)| format!("{name}={value}"))
        .collect();
    (!pairs.is_empty()).then(|| pairs.join("; "))
}

fn keep_cookies(b: &Bridge, url: &Url, headers: &HeaderMap) {
    let mut changed = false;
    if let Ok(mut jar) = b.jar.lock() {
        for v in headers.get_all(header::SET_COOKIE) {
            if let Ok(s) = v.to_str() {
                changed |= jar.parse(s, url).is_ok();
            }
        }
        if changed {
            if let Some(file) = &b.jar_file {
                save_jar(&jar, file);
            }
        }
    }
}

fn load_jar(file: &Path) -> Option<CookieStore> {
    let f = std::fs::File::open(file).ok()?;
    cookie_store::serde::json::load_all(std::io::BufReader::new(f)).ok()
}

fn save_jar(jar: &CookieStore, file: &Path) {
    // Write beside it, then swap, so a crash never leaves half a file.
    let tmp = file.with_extension("tmp");
    if let Ok(f) = std::fs::File::create(&tmp) {
        let mut w = std::io::BufWriter::new(f);
        if cookie_store::serde::json::save_incl_expired_and_nonpersistent(jar, &mut w).is_ok() {
            drop(w);
            let _ = std::fs::rename(&tmp, file);
        }
    }
}

/// The window's own address ("http://127.0.0.1:47821"), from its request.
fn local_origin(h: &HeaderMap) -> Option<String> {
    h.get(header::ORIGIN)
        .and_then(|v| v.to_str().ok())
        .map(str::to_owned)
        .or_else(|| h.get(header::HOST).and_then(|v| v.to_str().ok()).map(|host| format!("http://{host}")))
}

fn offline() -> Response {
    let body = serde_json::json!({
        "ok": false,
        "error": "Can't reach NexoraGuru. Check your internet connection and try again.",
        "offline": true,
    });
    (StatusCode::BAD_GATEWAY, axum::Json(body)).into_response()
}

/// A request to the server carrying the app's sign-in and the site's own origin.
fn build_request(b: &Bridge, method: Method, url: &Url, headers: &HeaderMap, body: Option<Bytes>) -> reqwest::RequestBuilder {
    let here = local_origin(headers);
    let there = upstream_origin(b);
    let mut rb = b.client.request(method, url.as_str());
    for (k, v) in headers.iter() {
        if HOP_HEADERS.contains(&k.as_str()) {
            continue;
        }
        rb = rb.header(k, v);
    }
    // The server checks where a request comes from: tell it the site itself.
    if headers.contains_key(header::ORIGIN) {
        rb = rb.header(header::ORIGIN, &there);
    }
    if let Some(r) = headers.get(header::REFERER).and_then(|v| v.to_str().ok()) {
        let r = match &here {
            Some(h) if r.starts_with(h.as_str()) => format!("{there}{}", &r[h.len()..]),
            _ => r.to_owned(),
        };
        rb = rb.header(header::REFERER, r);
    }
    if let Some(c) = cookie_header(b, url) {
        rb = rb.header(header::COOKIE, c);
    }
    if let Some(body) = body {
        rb = rb.body(body);
    }
    rb
}

/// The server's answer, for the window.
fn to_response(b: &Bridge, res: reqwest::Response) -> Response {
    let there = upstream_origin(b);
    let mut out = Response::builder().status(res.status());
    for (k, v) in res.headers().iter() {
        let name = k.as_str();
        if matches!(name, "set-cookie" | "connection" | "keep-alive" | "transfer-encoding" | "strict-transport-security" | "alt-svc") {
            continue;
        }
        if name == "content-security-policy" {
            if let Some(v) = clean_csp(v) {
                out = out.header(k, v);
            }
            continue;
        }
        if name == "location" {
            // A redirect to the site itself stays inside the app.
            if let Ok(loc) = v.to_str() {
                if let Some(rest) = loc.strip_prefix(there.as_str()) {
                    let rest = if rest.is_empty() { "/" } else { rest };
                    out = out.header(header::LOCATION, rest);
                    continue;
                }
            }
        }
        out = out.header(k, v);
    }
    out.body(Body::from_stream(res.bytes_stream())).unwrap_or_else(|_| offline())
}

async fn proxy(b: Arc<Bridge>, req: Request) -> Response {
    let Some(url) = upstream_url(&b, &req) else {
        return (StatusCode::BAD_REQUEST, "Bad address").into_response();
    };
    let (parts, body) = req.into_parts();
    let body = if matches!(parts.method, Method::GET | Method::HEAD) {
        None
    } else {
        match axum::body::to_bytes(body, MAX_BODY).await {
            Ok(bytes) => Some(bytes),
            Err(_) => return (StatusCode::PAYLOAD_TOO_LARGE, "Too large").into_response(),
        }
    };
    let rb = build_request(&b, parts.method.clone(), &url, &parts.headers, body);
    let res = match rb.send().await {
        Ok(r) => r,
        Err(_) => return offline(),
    };
    keep_cookies(&b, &url, res.headers());
    to_response(&b, res)
}

async fn ws_proxy(b: Arc<Bridge>, req: Request) -> Response {
    let Some(mut url) = upstream_url(&b, &req) else {
        return (StatusCode::BAD_REQUEST, "Bad address").into_response();
    };
    let ws_scheme = if url.scheme() == "https" { "wss" } else { "ws" };
    let _ = url.set_scheme(ws_scheme);
    let mut http_url = url.clone();
    let _ = http_url.set_scheme(if ws_scheme == "wss" { "https" } else { "http" });

    let (mut parts, _) = req.into_parts();
    let upgrade = match WebSocketUpgrade::from_request_parts(&mut parts, &()).await {
        Ok(u) => u,
        Err(e) => return e.into_response(),
    };

    let mut up_req = match url.as_str().into_client_request() {
        Ok(r) => r,
        Err(_) => return offline(),
    };
    let h = up_req.headers_mut();
    if let Ok(v) = HeaderValue::from_str(&upstream_origin(&b)) {
        h.insert(header::ORIGIN, v);
    }
    if let Some(c) = cookie_header(&b, &http_url).and_then(|c| HeaderValue::from_str(&c).ok()) {
        h.insert(header::COOKIE, c);
    }
    if let Some(ua) = parts.headers.get(header::USER_AGENT) {
        h.insert(header::USER_AGENT, ua.clone());
    }
    for name in ["sec-websocket-protocol"] {
        if let Some(v) = parts.headers.get(name) {
            h.insert(HeaderName::from_static(name), v.clone());
        }
    }

    let upstream = match tokio_tungstenite::connect_async(up_req).await {
        Ok((s, _)) => s,
        Err(_) => return offline(),
    };
    upgrade.on_upgrade(move |client| pipe(client, upstream))
}

async fn pipe(
    client: WebSocket,
    upstream: tokio_tungstenite::WebSocketStream<tokio_tungstenite::MaybeTlsStream<tokio::net::TcpStream>>,
) {
    let (mut c_tx, mut c_rx) = client.split();
    let (mut u_tx, mut u_rx) = upstream.split();
    let to_server = async {
        while let Some(Ok(m)) = c_rx.next().await {
            let m = match m {
                AxMsg::Text(t) => TMsg::Text(t.as_str().into()),
                AxMsg::Binary(d) => TMsg::Binary(d),
                AxMsg::Ping(d) => TMsg::Ping(d),
                AxMsg::Pong(d) => TMsg::Pong(d),
                AxMsg::Close(_) => break,
            };
            if u_tx.send(m).await.is_err() {
                break;
            }
        }
        let _ = u_tx.send(TMsg::Close(None)).await;
    };
    let to_window = async {
        while let Some(Ok(m)) = u_rx.next().await {
            let m = match m {
                TMsg::Text(t) => AxMsg::Text(t.as_str().into()),
                TMsg::Binary(d) => AxMsg::Binary(d),
                TMsg::Ping(d) => AxMsg::Ping(d),
                TMsg::Pong(d) => AxMsg::Pong(d),
                TMsg::Close(_) => break,
                TMsg::Frame(_) => continue,
            };
            if c_tx.send(m).await.is_err() {
                break;
            }
        }
        let _ = c_tx.send(AxMsg::Close(None)).await;
    };
    tokio::select! {
        _ = to_server => {},
        _ = to_window => {},
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn google_and_github_sign_in_go_through_the_browser() {
        assert_eq!(browser_signin("/auth/google"), Some("google"));
        assert_eq!(browser_signin("/auth/github"), Some("github"));
        // Their returns, and linking GitHub to an account, stay in the window.
        assert_eq!(browser_signin("/auth/github/callback"), None);
        assert_eq!(browser_signin("/auth/github/link"), None);
        assert_eq!(browser_signin("/auth/google/callback"), None);
        assert_eq!(browser_signin("/auth"), None);
    }

    #[test]
    fn the_handoff_page_is_ink_and_fills_every_slot() {
        let waiting = handoff_html(&Handoff { title: "Continue in your browser", text: "t", actions: r#"<a class="primary" href="/auth/google">x</a>"#, wait: 900, close: false });
        // No slot is left unfilled, and the old clay colour is gone (06 B11).
        assert!(!waiting.contains("{{"), "every placeholder is filled");
        assert!(!waiting.to_uppercase().contains("#D97757"), "no clay");
        assert!(waiting.contains(r#"data-wait="900""#));
        assert!(waiting.contains(r#"data-close="0""#));
        // The vermilion stop, light and dark.
        assert!(waiting.contains("#CE2C1D") && waiting.contains("#F75F4C"));
        // Nothing is fetched: no external stylesheet, font or script.
        assert!(!waiting.contains("<link") && !waiting.contains("src=\"http") && !waiting.contains("url("));
        let done = handoff_html(&Handoff { title: "You're signed in to the app", text: "t", close: true, ..Handoff::default() });
        assert!(done.contains(r#"data-close="1""#) && done.contains(r#"data-wait="0""#));
    }
}
