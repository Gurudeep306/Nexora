//! The app's bridge on its own, with no window, for testing from a normal
//! browser:
//!
//!   cargo run --example bridge -- <site dir> [server] [port]
//!
//! e.g. `cargo run --example bridge -- ../../client/dist http://localhost:3100 47900`
//! then open http://127.0.0.1:47900/.

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let mut args = std::env::args().skip(1);
    let site_dir = args.next().unwrap_or_else(|| "../../client/dist".into());
    let upstream = args.next().unwrap_or_else(|| "https://nexoraguru.in".into());
    let port: u16 = args.next().and_then(|p| p.parse().ok()).unwrap_or(47900);
    let tmp = std::env::temp_dir().join(format!("nexora-bridge-{port}"));
    std::fs::create_dir_all(&tmp)?;
    let addr = nexoraguru_lib::start_bridge(nexoraguru_lib::BridgeConfig {
        upstream: upstream.parse().map_err(std::io::Error::other)?,
        site_dir: site_dir.into(),
        cache_dir: tmp.join("pages"),
        jar_file: Some(tmp.join("signin.json")),
        port,
        notify: Some(std::sync::Arc::new(|title: String, body: String| println!("notification: {title} — {body}"))),
        open_external: Some(std::sync::Arc::new(|url: String| println!("open in the browser: {url}"))),
        on_signed_in: Some(std::sync::Arc::new(|next: String| println!("signed in, show: {next}"))),
    })
    .await?;
    println!("bridge on http://{addr}/ → {upstream}");
    tokio::signal::ctrl_c().await?;
    Ok(())
}
