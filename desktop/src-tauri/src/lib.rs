//! NexoraGuru for Mac and Windows.
//!
//! One window, drawn by the system's own web engine (WebKit on macOS, WebView2
//! on Windows), that shows NexoraGuru from the
//! app's own small server on 127.0.0.1 (see `bridge.rs`). The app adds what a
//! desktop app needs: a real menu (copy and paste, reload, full screen), links to
//! other sites opening in the default browser, downloads saved to Downloads,
//! one window at a time, and updates of the app itself.

mod bridge;

use std::time::Duration;

use tauri::{
    menu::{AboutMetadata, Menu, MenuItem, PredefinedMenuItem, Submenu},
    AppHandle, Manager, Url, WebviewUrl, WebviewWindowBuilder,
};
use tauri_plugin_dialog::{DialogExt, MessageDialogButtons, MessageDialogKind};
use tauri_plugin_opener::OpenerExt;
use tauri_plugin_updater::UpdaterExt;

pub use bridge::{start as start_bridge, Config as BridgeConfig};

/// The usual port. Keeping it the same keeps the window's own saved settings
/// (theme, Dock, exam choice) from one launch to the next.
const PORT: u16 = 47821;
const SITE: &str = "https://nexoraguru.in";

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            // Opening the app again brings the open window forward.
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.show();
                let _ = w.set_focus();
            }
        }))
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        // The window opens where and how big it was last time.
        .plugin(tauri_plugin_window_state::Builder::default().build())
        // macOS shows a menu bar at the top of the screen; on Windows a bar inside
        // the window would look out of place (copy, paste and reload work there
        // with the usual keys anyway).
        .menu(|app| {
            if cfg!(target_os = "macos") {
                build_menu(app)
            } else {
                Menu::new(app)
            }
        })
        .on_menu_event(|app, event| match event.id().as_ref() {
            "check-updates" => {
                let app = app.clone();
                tauri::async_runtime::spawn(async move { check_for_updates(app, true).await });
            }
            "reload" => {
                if let Some(w) = app.get_webview_window("main") {
                    let _ = w.eval("location.reload()");
                }
            }
            "open-site" => {
                let _ = app.opener().open_url(SITE, None::<&str>);
            }
            _ => {}
        })
        .setup(|app| {
            let handle = app.handle().clone();
            let site_dir = app.path().resource_dir()?.join("site");
            let data_dir = app.path().app_data_dir()?;
            let cache_dir = app.path().app_cache_dir()?.join("pages");
            std::fs::create_dir_all(&data_dir)?;
            std::fs::create_dir_all(&cache_dir)?;
            let upstream: Url = std::env::var("NEXORA_SERVER")
                .ok()
                .and_then(|s| s.parse().ok())
                .unwrap_or_else(|| SITE.parse().expect("a valid address"));

            let addr = tauri::async_runtime::block_on(bridge::start(bridge::Config {
                upstream,
                site_dir,
                cache_dir,
                jar_file: Some(data_dir.join("signin.json")),
                port: PORT,
            }))?;
            let port = addr.port();
            let start: Url = format!("http://127.0.0.1:{port}/").parse()?;

            let opener = handle.clone();
            let opener2 = handle.clone();
            WebviewWindowBuilder::new(app, "main", WebviewUrl::External(start))
                .title("NexoraGuru")
                .inner_size(1280.0, 840.0)
                .min_inner_size(900.0, 600.0)
                .center()
                // The site's dark page colour, so opening never flashes white.
                .background_color(tauri::window::Color(17, 17, 19, 255))
                .on_navigation(move |url| {
                    if is_local(url, port) || is_embed(url) || matches!(url.scheme(), "about" | "blob" | "data") {
                        return true;
                    }
                    // Another site: open it in the default browser, keep the app where it is.
                    open_outside(&opener, url);
                    false
                })
                .on_new_window(move |url, _features| {
                    // Links that open a new tab: in the app when they are its own pages,
                    // otherwise in the default browser.
                    if is_local(&url, port) {
                        if let Some(w) = opener2.get_webview_window("main") {
                            let _ = w.eval(format!("location.assign({})", serde_json::Value::String(url.to_string())));
                        }
                    } else {
                        open_outside(&opener2, &url);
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

            // Look for a new version of the app a little after it opens.
            let h = handle.clone();
            tauri::async_runtime::spawn(async move {
                tokio::time::sleep(Duration::from_secs(8)).await;
                check_for_updates(h, false).await;
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("NexoraGuru could not start");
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

fn free_name(dir: &std::path::Path, name: &str) -> std::path::PathBuf {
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

/// The Mac menu bar. The Edit menu matters: without it ⌘C and ⌘V do nothing.
fn build_menu(app: &AppHandle) -> tauri::Result<Menu<tauri::Wry>> {
    let about = AboutMetadata {
        name: Some("NexoraGuru".into()),
        version: Some(app.package_info().version.to_string()),
        website: Some(SITE.into()),
        website_label: Some("nexoraguru.in".into()),
        ..Default::default()
    };
    let app_menu = Submenu::with_items(
        app,
        "NexoraGuru",
        true,
        &[
            &PredefinedMenuItem::about(app, Some("About NexoraGuru"), Some(about))?,
            &MenuItem::with_id(app, "check-updates", "Check for Updates…", true, None::<&str>)?,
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
            &MenuItem::with_id(app, "reload", "Reload", true, Some("CmdOrCtrl+R"))?,
            &PredefinedMenuItem::separator(app)?,
            &PredefinedMenuItem::fullscreen(app, None)?,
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
        &[&MenuItem::with_id(app, "open-site", "Open nexoraguru.in in the browser", true, None::<&str>)?],
    )?;
    Menu::with_items(app, &[&app_menu, &edit, &view, &window, &help])
}

/// Look for a newer version of the app on GitHub. When found, ask before
/// installing; `asked` says the person chose "Check for Updates…" themselves,
/// so they also hear when there is nothing new or the check failed.
async fn check_for_updates(app: AppHandle, asked: bool) {
    let found = match app.updater() {
        Ok(u) => u.check().await,
        Err(e) => Err(e),
    };
    match found {
        Ok(Some(update)) => {
            let version = update.version.clone();
            let question = format!(
                "NexoraGuru {version} is ready. It takes a minute to download, then the app restarts.\n\nYou have {}.",
                app.package_info().version
            );
            let yes = app
                .dialog()
                .message(question)
                .title("A new version of NexoraGuru")
                .buttons(MessageDialogButtons::OkCancelCustom("Update and restart".into(), "Later".into()))
                .blocking_show();
            if !yes {
                return;
            }
            match update.download_and_install(|_, _| {}, || {}).await {
                Ok(()) => app.restart(),
                Err(e) => tell(&app, "The update didn't install", &format!("Please try again later from NexoraGuru → Check for Updates.\n\n({e})")),
            }
        }
        Ok(None) => {
            if asked {
                tell(&app, "You're up to date", &format!("NexoraGuru {} is the newest version.", app.package_info().version));
            }
        }
        Err(e) => {
            if asked {
                tell(&app, "Couldn't check for updates", &format!("Check your internet connection and try again.\n\n({e})"));
            }
        }
    }
}

fn tell(app: &AppHandle, title: &str, text: &str) {
    app.dialog()
        .message(text)
        .title(title)
        .kind(MessageDialogKind::Info)
        .buttons(MessageDialogButtons::Ok)
        .blocking_show();
}
