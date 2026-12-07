//! NexoraGuru for Mac and Windows.
//!
//! One window, drawn by the system's own web engine (WebKit on macOS, WebView2
//! on Windows), that shows NexoraGuru from the app's own small server on
//! 127.0.0.1 (see `bridge.rs`). The app adds what a desktop app needs:
//!
//! - a real Mac menu (copy and paste, reload, zoom, back and forward, print,
//!   full screen) and, on Windows, a tray icon with the app's own options;
//! - the site's alerts as system notifications;
//! - links to other sites in the default browser, downloads to Downloads;
//! - one window at a time, opening where and how big it was last time;
//! - open at login (optional), "Reset NexoraGuru" for when something is stuck;
//! - updates of the app itself, checked at launch and every hour, downloaded
//!   in the background, then one "Restart now" question. The pages update by
//!   themselves within a minute or two (see `app.js`).

mod bridge;

use std::{
    path::PathBuf,
    sync::{Arc, Mutex},
    time::Duration,
};

use tauri::{
    menu::{AboutMetadata, CheckMenuItem, Menu, MenuItem, PredefinedMenuItem, Submenu},
    AppHandle, Manager, Url, WebviewUrl, WebviewWindow, WebviewWindowBuilder,
};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt as _};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_opener::OpenerExt;
use tauri_plugin_updater::UpdaterExt;

pub use bridge::{start as start_bridge, Config as BridgeConfig, Notify, OpenUrl};

/// The usual port. Keeping it the same keeps the window's own saved settings
/// (theme, Dock, exam choice) from one launch to the next.
const PORT: u16 = 47821;
const SITE: &str = "https://nexoraguru.in";
/// How often an open app looks for a new version of itself.
const UPDATE_EVERY: Duration = Duration::from_secs(60 * 60);
/// Zoom steps, as in browsers; index 4 is normal size.
const ZOOMS: [f64; 9] = [0.67, 0.75, 0.8, 0.9, 1.0, 1.1, 1.25, 1.5, 1.75];

/// What the app keeps while it runs.
struct AppState {
    zoom: Mutex<f64>,
    zoom_file: PathBuf,
    cache_dir: PathBuf,
    jar_file: PathBuf,
}

/// The "Open at login" ticks (Mac menu, Windows tray), kept in step.
static LOGIN_ITEMS: Mutex<Vec<CheckMenuItem<tauri::Wry>>> = Mutex::new(Vec::new());

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            // Opening the app again brings the open window forward.
            show_window(app);
        }))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(MacosLauncher::LaunchAgent, None))
        .plugin(tauri_plugin_updater::Builder::new().build())
        // The window opens where and how big it was last time.
        .plugin(tauri_plugin_window_state::Builder::default().build())
        // macOS shows a menu bar at the top of the screen; Windows gets a tray
        // icon instead (a bar inside the window would look out of place, and
        // copy, paste, zoom, print and reload work there with the usual keys).
        .menu(|app| {
            if cfg!(target_os = "macos") {
                build_menu(app)
            } else {
                Menu::new(app)
            }
        })
        .on_menu_event(|app, event| on_command(app, event.id().as_ref()))
        .setup(|app| {
            let handle = app.handle().clone();
            let site_dir = app.path().resource_dir()?.join("site");
            let data_dir = app.path().app_data_dir()?;
            let cache_dir = app.path().app_cache_dir()?.join("pages");
            std::fs::create_dir_all(&data_dir)?;
            std::fs::create_dir_all(&cache_dir)?;
            let jar_file = data_dir.join("signin.json");
            let zoom_file = data_dir.join("zoom.txt");
            let upstream: Url = std::env::var("NEXORA_SERVER")
                .ok()
                .and_then(|s| s.parse().ok())
                .unwrap_or_else(|| SITE.parse().expect("a valid address"));

            // The site's alerts (new messages) as system notifications.
            let notifier = handle.clone();
            let notify: Notify = Arc::new(move |title: String, body: String| {
                let _ = notifier.notification().builder().title(title).body(body).show();
            });

            let site_host = upstream.host_str().unwrap_or("nexoraguru.in").to_owned();

            // Sign-in with Google or GitHub happens in the browser (Google refuses
            // app windows, and GitHub's own sign-in offers Google, passkeys and
            // saved sign-ins that only work there); when it comes back, the app
            // shows the result and comes forward.
            let browser = handle.clone();
            let open_external: OpenUrl = Arc::new(move |url: String| {
                let _ = browser.opener().open_url(url, None::<&str>);
            });
            let shower = handle.clone();
            let on_signed_in: OpenUrl = Arc::new(move |next: String| {
                if let Some(w) = shower.get_webview_window("main") {
                    if let Some(url) = w.url().ok().and_then(|u| u.join(&next).ok()) {
                        let _ = w.navigate(url);
                    }
                }
                show_window(&shower);
            });
            let addr = tauri::async_runtime::block_on(bridge::start(bridge::Config {
                upstream,
                site_dir,
                cache_dir: cache_dir.clone(),
                jar_file: Some(jar_file.clone()),
                port: PORT,
                notify: Some(notify),
                open_external: Some(open_external),
                on_signed_in: Some(on_signed_in),
            }))?;
            let port = addr.port();
            let zoom = std::fs::read_to_string(&zoom_file)
                .ok()
                .and_then(|s| s.trim().parse::<f64>().ok())
                .filter(|z| (0.5..=2.0).contains(z))
                .unwrap_or(1.0);
            app.manage(AppState { zoom: Mutex::new(zoom), zoom_file, cache_dir, jar_file });

            let start: Url = format!("http://127.0.0.1:{port}/").parse()?;
            let opener = handle.clone();
            let opener2 = handle.clone();
            let site_host2 = site_host.clone();
            let window = WebviewWindowBuilder::new(app, "main", WebviewUrl::External(start))
                .title("NexoraGuru")
                .inner_size(1280.0, 840.0)
                .min_inner_size(900.0, 600.0)
                .center()
                // The site's dark page colour, so opening never flashes white.
                .background_color(tauri::window::Color(17, 17, 19, 255))
                .on_navigation(move |url| match where_to(url, port, &site_host) {
                    Go::Stay => true,
                    Go::Inside(local) => {
                        // nexoraguru.in itself (GitHub's sign-in sends people back
                        // there): the same page inside the app, so the sign-in
                        // finishes in the app's own session.
                        open_inside(&opener, local);
                        false
                    }
                    Go::Outside => {
                        // Another site: open it in the default browser, keep the app where it is.
                        open_outside(&opener, url);
                        false
                    }
                })
                .on_new_window(move |url, _features| {
                    // Links that open a new tab: in the app when they are its own pages
                    // (or nexoraguru.in), otherwise in the default browser.
                    match where_to(&url, port, &site_host2) {
                        Go::Stay if is_local(&url, port) => open_inside(&opener2, url),
                        Go::Inside(local) => open_inside(&opener2, local),
                        _ => open_outside(&opener2, &url),
                    }
                    tauri::webview::NewWindowResponse::Deny
                })
                .on_download(|webview, event| {
                    if let tauri::webview::DownloadEvent::Requested { url, destination } = event {
                        // Save to Downloads under the file's own name, never over an existing file.
                        if let Ok(dir) = webview.path().download_dir() {
                            let name = destination
                                .file_name()
                                .map(|n| n.to_string_lossy().into_owned())
                                .filter(|n| !n.is_empty())
                                .or_else(|| url.path_segments().and_then(|mut s| s.next_back().map(str::to_owned)))
                                .unwrap_or_else(|| "download".into());
                            *destination = free_name(&dir, &name);
                        }
                    }
                    true
                })
                .build()?;
            if (zoom - 1.0).abs() > 0.001 {
                let _ = window.set_zoom(zoom);
            }

            #[cfg(not(target_os = "macos"))]
            build_tray(&handle)?;
            // The "Open at login" ticks show the real setting.
            set_login_ticks(handle.autolaunch().is_enabled().unwrap_or(false));

            // Look for a new version of the app a little after it opens, then every hour.
            // An app macOS runs from a read-only copy (opened from the .dmg or
            // Downloads) can't update itself, so first offer to move it to Applications.
            let h = handle.clone();
            tauri::async_runtime::spawn(async move {
                tokio::time::sleep(Duration::from_secs(3)).await;
                if update_selftest(&h).await {
                    return;
                }
                if offer_move_to_applications(&h, false).await {
                    return;
                }
                tokio::time::sleep(Duration::from_secs(5)).await;
                loop {
                    check_for_updates(h.clone(), false).await;
                    tokio::time::sleep(UPDATE_EVERY).await;
                }
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("NexoraGuru could not start");
}

/* ── commands (Mac menu and Windows tray) ─────────────────────────────── */

fn on_command(app: &AppHandle, id: &str) {
    let window = app.get_webview_window("main");
    match id {
        "check-updates" => {
            let app = app.clone();
            tauri::async_runtime::spawn(async move { check_for_updates(app, true).await });
        }
        "open-at-login" => toggle_login(app),
        "show" => show_window(app),
        "quit" => app.exit(0),
        "reload" => eval(&window, "location.reload()"),
        "back" => eval(&window, "history.back()"),
        "forward" => eval(&window, "history.forward()"),
        "home" => eval(&window, "location.assign('/')"),
        "print" => {
            if let Some(w) = &window {
                let _ = w.print();
            }
        }
        "zoom-in" => zoom(app, 1),
        "zoom-out" => zoom(app, -1),
        "zoom-reset" => zoom(app, 0),
        "open-page" => open_page_in_browser(app),
        "open-site" => {
            let _ = app.opener().open_url(SITE, None::<&str>);
        }
        "reset" => reset_app(app),
        _ => {}
    }
}

fn eval(window: &Option<WebviewWindow>, js: &str) {
    if let Some(w) = window {
        let _ = w.eval(js);
    }
}

fn show_window(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

/// One step bigger (1), smaller (-1) or back to normal (0); remembered.
fn zoom(app: &AppHandle, step: i32) {
    let Some(state) = app.try_state::<AppState>() else { return };
    let Ok(mut z) = state.zoom.lock() else { return };
    let i = ZOOMS.iter().position(|x| (x - *z).abs() < 0.01).unwrap_or(4) as i32;
    let next = if step == 0 { 4 } else { (i + step).clamp(0, ZOOMS.len() as i32 - 1) };
    *z = ZOOMS[next as usize];
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.set_zoom(*z);
    }
    let _ = std::fs::write(&state.zoom_file, z.to_string());
}

fn toggle_login(app: &AppHandle) {
    let auto = app.autolaunch();
    let want = !auto.is_enabled().unwrap_or(false);
    let _ = if want { auto.enable() } else { auto.disable() };
    set_login_ticks(auto.is_enabled().unwrap_or(want));
}

fn set_login_ticks(on: bool) {
    if let Ok(items) = LOGIN_ITEMS.lock() {
        for item in items.iter() {
            let _ = item.set_checked(on);
        }
    }
}

fn login_item(app: &AppHandle, text: &str) -> tauri::Result<CheckMenuItem<tauri::Wry>> {
    let item = CheckMenuItem::with_id(app, "open-at-login", text, true, false, None::<&str>)?;
    if let Ok(mut items) = LOGIN_ITEMS.lock() {
        items.push(item.clone());
    }
    Ok(item)
}

/// The page on screen, on nexoraguru.in in the default browser (to share it).
fn open_page_in_browser(app: &AppHandle) {
    let mut target = SITE.to_owned();
    if let Some(Ok(url)) = app.get_webview_window("main").map(|w| w.url()) {
        target.push_str(url.path());
        if let Some(q) = url.query() {
            target.push('?');
            target.push_str(q);
        }
    }
    let _ = app.opener().open_url(target, None::<&str>);
}

/// For when something is stuck: forget the saved pages and the sign-in, restart.
fn reset_app(app: &AppHandle) {
    let app = app.clone();
    // A question box waits for an answer: keep it off the menu's own thread.
    std::thread::spawn(move || {
        let yes = app
            .dialog()
            .message("NexoraGuru will forget its saved pages and sign you out, then restart. Your progress and messages are safe on the server.")
            .title("Reset NexoraGuru?")
            .kind(MessageDialogKind::Warning)
            .buttons(MessageDialogButtons::OkCancelCustom("Reset and restart".into(), "Cancel".into()))
            .blocking_show();
        if !yes {
            return;
        }
        if let Some(state) = app.try_state::<AppState>() {
            let _ = std::fs::remove_dir_all(&state.cache_dir);
            let _ = std::fs::remove_file(&state.jar_file);
        }
        app.restart();
    });
}

/* ── window helpers ───────────────────────────────────────────────────── */

/// Where a page the window is about to open belongs.
#[derive(Debug, PartialEq)]
enum Go {
    /// Open it in the window as it is.
    Stay,
    /// A nexoraguru.in address: open the same page in the app instead.
    Inside(Url),
    /// Another site: the default browser.
    Outside,
}

fn where_to(url: &Url, port: u16, site_host: &str) -> Go {
    if is_local(url, port) || is_embed(url) || is_github_signin(url) || matches!(url.scheme(), "about" | "blob" | "data") {
        return Go::Stay;
    }
    let host = url.host_str().unwrap_or("");
    let ours = host == site_host || host.strip_prefix("www.") == Some(site_host);
    if ours && matches!(url.scheme(), "https" | "http") {
        let mut local = format!("http://127.0.0.1:{port}{}", url.path());
        if let Some(q) = url.query() {
            local.push('?');
            local.push_str(q);
        }
        if let Some(f) = url.fragment() {
            local.push('#');
            local.push_str(f);
        }
        if let Ok(local) = local.parse() {
            return Go::Inside(local);
        }
    }
    Go::Outside
}

/// GitHub's own sign-in pages (password, two-step, the "Authorize" page).
/// "Sign in with GitHub" now runs in the browser (see `bridge.rs`); these stay
/// in the window for "Connect GitHub" in Settings, which needs the app's own
/// session, and for an app from before that change. Any other GitHub page
/// opens in the browser.
fn is_github_signin(url: &Url) -> bool {
    url.scheme() == "https"
        && url.host_str() == Some("github.com")
        && ["/login", "/session", "/sessions", "/password_reset"]
            .iter()
            .any(|p| url.path() == *p || url.path().strip_prefix(p).is_some_and(|rest| rest.starts_with('/')))
}

fn open_inside(app: &AppHandle, url: Url) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.navigate(url);
    }
}

fn is_local(url: &Url, port: u16) -> bool {
    url.scheme() == "http" && url.host_str() == Some("127.0.0.1") && url.port() == Some(port)
}

/// Videos the site embeds in its pages (the same list the site allows).
fn is_embed(url: &Url) -> bool {
    let host = url.host_str().unwrap_or("");
    let path = url.path();
    url.scheme() == "https"
        && (((host == "www.youtube.com" || host == "www.youtube-nocookie.com") && path.starts_with("/embed/"))
            || host == "player.vimeo.com")
}

fn open_outside(app: &AppHandle, url: &Url) {
    if matches!(url.scheme(), "http" | "https" | "mailto" | "tel") {
        let _ = app.opener().open_url(url.as_str(), None::<&str>);
    }
}

fn free_name(dir: &std::path::Path, name: &str) -> PathBuf {
    let first = dir.join(name);
    if !first.exists() {
        return first;
    }
    let (stem, ext) = match name.rsplit_once('.') {
        Some((s, e)) if !s.is_empty() => (s.to_owned(), format!(".{e}")),
        _ => (name.to_owned(), String::new()),
    };
    (2..1000)
        .map(|i| dir.join(format!("{stem} ({i}){ext}")))
        .find(|p| !p.exists())
        .unwrap_or(first)
}

/* ── the Mac menu bar ─────────────────────────────────────────────────── */

/// The Edit menu matters: without it ⌘C and ⌘V do nothing on a Mac.
fn build_menu(app: &AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let about = AboutMetadata {
        name: Some("NexoraGuru".into()),
        version: Some(app.package_info().version.to_string()),
        website: Some(SITE.into()),
        website_label: Some("nexoraguru.in".into()),
        ..Default::default()
    };
    let item = |id: &str, text: &str, keys: Option<&str>| MenuItem::with_id(app, id, text, true, keys);

    let app_menu = Submenu::with_items(
        app,
        "NexoraGuru",
        true,
        &[
            &PredefinedMenuItem::about(app, Some("About NexoraGuru"), Some(about))?,
            &item("check-updates", "Check for Updates…", None)?,
            &PredefinedMenuItem::separator(app)?,
            &login_item(app, "Open at Login")?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::services(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::hide(app, None)?,
            &PredefinedMenuItem::hide_others(app, None)?,
            &PredefinedMenuItem::show_all(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::quit(app, None)?,
        ],
    )?;
    let file = Submenu::with_items(
        app,
        "File",
        true,
        &[
            &item("open-page", "Open This Page in the Browser", Some("CmdOrCtrl+Shift+O"))?,
            &PredefinedMenuItem::separator(app)?,
            &item("print", "Print…", Some("CmdOrCtrl+P"))?,
        ],
    )?;
    let edit = Submenu::with_items(
        app,
        "Edit",
        true,
        &[
            &PredefinedMenuItem::undo(app, None)?,
            &PredefinedMenuItem::redo(app, None)?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::cut(app, None)?,
            &PredefinedMenuItem::copy(app, None)?,
            &PredefinedMenuItem::paste(app, None)?,
            &PredefinedMenuItem::select_all(app, None)?,
        ],
    )?;
    let view = Submenu::with_items(
        app,
        "View",
        true,
        &[
            &item("reload", "Reload", Some("CmdOrCtrl+R"))?,
            &PredefinedMenuItem::separator(app)?,
            &item("zoom-reset", "Actual Size", Some("CmdOrCtrl+0"))?,
            &item("zoom-in", "Zoom In", Some("CmdOrCtrl+="))?,
            &item("zoom-out", "Zoom Out", Some("CmdOrCtrl+-"))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::fullscreen(app, None)?,
        ],
    )?;
    let go = Submenu::with_items(
        app,
        "Go",
        true,
        &[
            &item("back", "Back", Some("CmdOrCtrl+["))?,
            &item("forward", "Forward", Some("CmdOrCtrl+]"))?,
            &PredefinedMenuItem::separator(app)?,
            &item("home", "Home", Some("CmdOrCtrl+Shift+H"))?,
        ],
    )?;
    let window = Submenu::with_items(
        app,
        "Window",
        true,
        &[
            &PredefinedMenuItem::minimize(app, None)?,
            &PredefinedMenuItem::maximize(app, Some("Zoom"))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::close_window(app, None)?,
        ],
    )?;
    let help = Submenu::with_items(
        app,
        "Help",
        true,
        &[
            &item("open-site", "Open nexoraguru.in in the Browser", None)?,
            &PredefinedMenuItem::separator(app)?,
            &item("reset", "Reset NexoraGuru…", None)?,
        ],
    )?;
    Menu::with_items(app, &[&app_menu, &file, &edit, &view, &go, &window, &help])
}

/* ── the Windows tray icon ────────────────────────────────────────────── */

#[cfg(not(target_os = "macos"))]
fn build_tray(app: &AppHandle) -> tauri::Result<()> {
    use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
    let menu = Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, "show", "Open NexoraGuru", true, None::<&str>)?,
            &MenuItem::with_id(app, "open-page", "Open this page in the browser", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "check-updates", "Check for updates", true, None::<&str>)?,
            &login_item(app, "Open at login")?,
            &MenuItem::with_id(app, "reset", "Reset NexoraGuru…", true, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "quit", "Quit NexoraGuru", true, None::<&str>)?,
        ],
    )?;
    let mut tray = TrayIconBuilder::with_id("main")
        .tooltip("NexoraGuru")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| on_command(app, event.id().as_ref()))
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = event {
                show_window(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app)?;
    Ok(())
}

/* ── updates of the app itself ────────────────────────────────────────── */

/// A new version that is downloaded and waiting for a restart. On a Mac it is
/// already installed in place (the running app keeps working until it
/// restarts); on Windows the installer runs when the person says so.
static READY: Mutex<Option<Ready>> = Mutex::new(None);
/// One check at a time (the timer and "Check for Updates…" can meet).
static CHECKING: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);
/// A failed install is reported once per launch, not every hour.
static TOLD_FAILURE: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

enum Ready {
    /// Mac: the new version is already in place.
    Installed(String),
    /// Windows: the installer, waiting to run.
    Downloaded(String, Box<tauri_plugin_updater::Update>, Vec<u8>),
}

impl Ready {
    fn version(&self) -> &str {
        match self {
            Ready::Installed(v) | Ready::Downloaded(v, _, _) => v,
        }
    }
}

/// Look for a newer version of the app on GitHub and get it ready quietly:
/// it downloads in the background (and, on a Mac, installs in place), then
/// one small question offers to restart now. `asked` says the person chose
/// "Check for Updates…" themselves, so they also hear when there is nothing
/// new or the check failed.
async fn check_for_updates(app: AppHandle, asked: bool) {
    use std::sync::atomic::Ordering;
    if CHECKING.swap(true, Ordering::SeqCst) {
        if asked {
            tell(&app, "Checking for updates", "NexoraGuru is already looking for a new version. It will tell you when it's ready.".into());
        }
        return;
    }
    check_once(&app, asked).await;
    CHECKING.store(false, Ordering::SeqCst);
}

async fn check_once(app: &AppHandle, asked: bool) {
    let waiting = READY.lock().unwrap().as_ref().map(|r| r.version().to_owned());
    if let Some(version) = waiting {
        // Already downloaded: the hourly check doesn't ask again; the menu does.
        if asked {
            offer_restart(app, &version).await;
        }
        return;
    }
    let found = match app.updater() {
        Ok(u) => u.check().await,
        Err(e) => Err(e),
    };
    let update = match found {
        Ok(Some(update)) => update,
        Ok(None) => {
            if asked {
                tell(app, "You're up to date", format!("NexoraGuru {} is the newest version.", app.package_info().version));
            }
            return;
        }
        Err(e) => {
            if asked {
                tell(app, "Couldn't check for updates", format!("Check your internet connection and try again.\n\n({e})"));
            }
            return;
        }
    };
    // A copy macOS runs from the download is read-only: it has to move first.
    if read_only_copy().is_some() {
        offer_move_to_applications(app, true).await;
        return;
    }
    let version = update.version.clone();
    let bytes = match update.download(|_, _| {}, || {}).await {
        Ok(b) => b,
        Err(e) => {
            if asked {
                tell(app, "The update didn't download", format!("Check your internet connection and try again with Check for Updates.\n\n({e})"));
            }
            return;
        }
    };
    let ready = if cfg!(target_os = "macos") {
        if let Err(e) = update.install(&bytes) {
            if asked || !TOLD_FAILURE.swap(true, std::sync::atomic::Ordering::SeqCst) {
                tell(
                    app,
                    "The update didn't install",
                    format!("Make sure NexoraGuru is in your Applications folder, then choose Check for Updates again.\n\n({e})"),
                );
            }
            return;
        }
        Ready::Installed(version.clone())
    } else {
        Ready::Downloaded(version.clone(), Box::new(update), bytes)
    };
    *READY.lock().unwrap() = Some(ready);
    offer_restart(app, &version).await;
}

/// The one question an update asks: restart now, or later.
async fn offer_restart(app: &AppHandle, version: &str) {
    let text = if cfg!(target_os = "macos") {
        format!("NexoraGuru {version} is installed. Restart now to use it, or it opens the next time you open NexoraGuru.")
    } else {
        format!("NexoraGuru {version} is downloaded. Restart now to update; it takes a few seconds.")
    };
    if ask(app, "A new version of NexoraGuru", text, "Restart now", "Later").await {
        restart_into_update(app);
    }
}

fn restart_into_update(app: &AppHandle) {
    let ready = READY.lock().unwrap().take();
    match ready {
        Some(Ready::Downloaded(_, update, bytes)) => {
            // Runs the installer and closes the app; the installer opens the new version.
            if let Err(e) = update.install(&bytes) {
                tell(app, "The update didn't install", format!("Please try again with Check for Updates.\n\n({e})"));
            }
        }
        _ => app.restart(),
    }
}

/// For the release pipeline only: with NEXORA_UPDATE_SELFTEST set to the address
/// of a latest.json, the app updates itself from there at once, without asking,
/// and restarts, so CI can prove the whole update path (download, signature
/// check, swap, restart) on a real installed app. The signature is still checked
/// against the key built into the app, so this can't install anything else. A
/// marker file stops the restarted app from doing it again.
async fn update_selftest(app: &AppHandle) -> bool {
    let Ok(url) = std::env::var("NEXORA_UPDATE_SELFTEST") else { return false };
    let done = std::env::temp_dir().join("nexoraguru-update-selftest.done");
    if done.exists() {
        return true;
    }
    let _ = std::fs::write(&done, b"started");
    let result = async {
        let url: Url = url.parse().map_err(|e| format!("{e}"))?;
        let updater = app
            .updater_builder()
            .endpoints(vec![url])
            .map_err(|e| e.to_string())?
            // Update to whatever the file names, even the same version.
            .version_comparator(|_, _| true)
            .build()
            .map_err(|e| e.to_string())?;
        let update = updater.check().await.map_err(|e| e.to_string())?.ok_or("no update offered")?;
        // download() also checks the signature against the app's own key.
        let bytes = update.download(|_, _| {}, || {}).await.map_err(|e| e.to_string())?;
        let _ = std::fs::write(&done, b"verified");
        // On Windows this runs the installer and closes the app; the installer reopens it.
        update.install(&bytes).map_err(|e| e.to_string())
    }
    .await;
    match result {
        Ok(()) => {
            let _ = std::fs::write(&done, b"verified installed");
            app.restart();
        }
        Err(e) => {
            let _ = std::fs::write(&done, format!("failed: {e}"));
        }
    }
    true
}

/* ── a Mac app opened from a read-only place ───────────────────────────── */

/// The app's bundle when macOS runs it from a read-only place: straight from
/// the .dmg (/Volumes/…), or a downloaded app it "translocated" because it was
/// never moved with Finder (…/AppTranslocation/…). There it can't update itself.
fn read_only_copy() -> Option<PathBuf> {
    if !cfg!(target_os = "macos") {
        return None;
    }
    let exe = std::env::current_exe().ok()?;
    let bundle = exe.ancestors().find(|p| p.extension().is_some_and(|e| e == "app"))?.to_path_buf();
    is_read_only_place(&bundle).then_some(bundle)
}

fn is_read_only_place(bundle: &std::path::Path) -> bool {
    let s = bundle.to_string_lossy();
    s.contains("/AppTranslocation/") || s.starts_with("/Volumes/")
}

/// Offer to copy the app into Applications and open it from there. Returns
/// true when the app is moving (this copy is about to quit). `for_update`
/// words it for the update the person just chose; at launch it asks once per
/// copy so "Not now" is respected.
async fn offer_move_to_applications(app: &AppHandle, for_update: bool) -> bool {
    let Some(bundle) = read_only_copy() else { return false };
    let text = if for_update {
        "A new version is ready, but NexoraGuru is running from the download (the .dmg or Downloads), where macOS doesn't let it update.\n\nMove it to Applications? It reopens from there in a moment, still signed in, and then updates normally."
    } else {
        "NexoraGuru is running from the download (the .dmg or Downloads). macOS keeps apps there read-only, so it can't update itself.\n\nMove it to Applications? It reopens from there in a moment, still signed in."
    };
    if !ask(app, "Move NexoraGuru to Applications", text.into(), "Move to Applications", "Not now").await {
        return false;
    }
    match move_to_applications(&bundle) {
        Ok(target) => {
            // Open the new copy once this one has quit (one copy runs at a time).
            let started = std::process::Command::new("/bin/sh")
                .args(["-c", "sleep 1; /usr/bin/open \"$0\"", &target.to_string_lossy()])
                .spawn();
            match started {
                Ok(_) => {
                    app.exit(0);
                    true
                }
                Err(e) => {
                    tell(app, "Moved to Applications", format!("Quit NexoraGuru and open it from Applications.\n\n({e})"));
                    false
                }
            }
        }
        Err(e) => {
            tell(
                app,
                "Couldn't move NexoraGuru",
                format!("Quit NexoraGuru, drag it from the .dmg window onto Applications in Finder, then open it from Applications.\n\n({e})"),
            );
            false
        }
    }
}

/// Copy the bundle into /Applications (or ~/Applications when that isn't
/// writable), replacing an older copy, and clear the download mark so macOS
/// runs it in place. The person already allowed this app with "Open Anyway".
fn move_to_applications(bundle: &std::path::Path) -> Result<PathBuf, String> {
    let name = bundle.file_name().ok_or("no app name")?;
    let mut places = vec![PathBuf::from("/Applications")];
    if let Some(home) = std::env::var_os("HOME") {
        places.push(PathBuf::from(home).join("Applications"));
    }
    let mut last = String::from("no place to copy to");
    for dir in places {
        let target = dir.join(name);
        let _ = std::fs::create_dir_all(&dir);
        if target.exists() {
            if let Err(e) = std::fs::remove_dir_all(&target) {
                last = format!("{}: {e}", target.display());
                continue;
            }
        }
        let copied = std::process::Command::new("/usr/bin/ditto").arg(bundle).arg(&target).status();
        match copied {
            Ok(s) if s.success() => {
                let _ = std::process::Command::new("/usr/bin/xattr")
                    .args(["-dr", "com.apple.quarantine"])
                    .arg(&target)
                    .status();
                return Ok(target);
            }
            Ok(s) => last = format!("copy to {} failed ({s})", dir.display()),
            Err(e) => last = format!("copy to {} failed: {e}", dir.display()),
        }
    }
    Err(last)
}

/// A question with two answers, without holding up the app while it waits.
async fn ask(app: &AppHandle, title: &str, text: String, yes: &str, no: &str) -> bool {
    let (tx, rx) = tokio::sync::oneshot::channel();
    app.dialog()
        .message(text)
        .title(title)
        .buttons(MessageDialogButtons::OkCancelCustom(yes.into(), no.into()))
        .show(move |answer| {
            let _ = tx.send(answer);
        });
    rx.await.unwrap_or(false)
}

fn tell(app: &AppHandle, title: &str, text: String) {
    app.dialog()
        .message(text)
        .title(title)
        .kind(MessageDialogKind::Info)
        .buttons(MessageDialogButtons::Ok)
        .show(|_| {});
}

#[cfg(test)]
mod tests {
    use super::*;

    fn go(u: &str) -> Go {
        where_to(&u.parse().unwrap(), 47821, "nexoraguru.in")
    }

    #[test]
    fn a_copy_run_from_the_download_is_seen() {
        let p = |s: &str| is_read_only_place(std::path::Path::new(s));
        assert!(p("/private/var/folders/g8/x/T/AppTranslocation/3A83/d/NexoraGuru.app"));
        assert!(p("/Volumes/NexoraGuru/NexoraGuru.app"));
        assert!(!p("/Applications/NexoraGuru.app"));
        assert!(!p("/Users/asha/Applications/NexoraGuru.app"));
    }

    #[test]
    fn the_apps_own_pages_stay() {
        assert_eq!(go("http://127.0.0.1:47821/gate/pyqs"), Go::Stay);
        assert_eq!(go("about:blank"), Go::Stay);
    }

    #[test]
    fn github_sign_in_stays_in_the_window() {
        assert_eq!(go("https://github.com/login/oauth/authorize?client_id=x&redirect_uri=y"), Go::Stay);
        assert_eq!(go("https://github.com/login"), Go::Stay);
        assert_eq!(go("https://github.com/session"), Go::Stay);
        assert_eq!(go("https://github.com/sessions/two-factor/app"), Go::Stay);
        assert_eq!(go("https://github.com/password_reset"), Go::Stay);
    }

    #[test]
    fn the_return_from_github_finishes_in_the_app() {
        assert_eq!(
            go("https://nexoraguru.in/auth/github/callback?code=abc&state=s"),
            Go::Inside("http://127.0.0.1:47821/auth/github/callback?code=abc&state=s".parse().unwrap())
        );
        assert_eq!(
            go("https://www.nexoraguru.in/courses/dsa#top"),
            Go::Inside("http://127.0.0.1:47821/courses/dsa#top".parse().unwrap())
        );
    }

    #[test]
    fn other_sites_open_in_the_browser() {
        assert_eq!(go("https://github.com/Gurudeep306/Nexora"), Go::Outside);
        assert_eq!(go("https://github.com/sessionsx"), Go::Outside);
        assert_eq!(go("https://accounts.google.com/o/oauth2/v2/auth"), Go::Outside);
        assert_eq!(go("https://nexoraguru.in.evil.example/x"), Go::Outside);
        assert_eq!(go("https://evilnexoraguru.in/x"), Go::Outside);
        assert_eq!(go("http://127.0.0.1:9999/"), Go::Outside);
    }
}
