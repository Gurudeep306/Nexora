/*
  "Get the app" (docs/redesign/06 E12): NexoraGuru for Mac and Windows, the
  visitor's own computer first with the one primary button. Every fact is
  from the repo: macOS 11 or later (desktop/src-tauri/tauri.conf.json
  minimumSystemVersion), Windows 10 and 11 (desktop/README.md), and both
  update themselves. No version or size is shown: the release replaces the
  files behind fixed links (lib/desktopApp.ts), so a number here would go
  stale. Used by /download and by Settings → Desktop app in a browser.
*/
import { Button } from "@/components/sc/button";
import {
  DESKTOP_DOWNLOADS,
  detectDesktopOs,
  type DesktopOs,
} from "@/lib/desktopApp";
import "./download.css";

const APPS: Record<DesktopOs, { name: string; needs: string }> = {
  mac: { name: "Mac", needs: "macOS 11 or later" },
  windows: { name: "Windows", needs: "Windows 10 and 11" },
};

export function GetTheApp({ headingLevel = 2 }: { headingLevel?: 2 | 3 }) {
  const os = detectDesktopOs();
  const order: DesktopOs[] =
    os === "windows" ? ["windows", "mac"] : ["mac", "windows"];
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <>
      {!os && (
        <p className="dl-note">
          The app is for Mac and Windows computers. Open this page on one to
          download it.
        </p>
      )}
      <div className="dl-apps">
        {order.map((k) => {
          const mine = k === os;
          return (
            <section
              key={k}
              className="dl-app"
              data-mine={mine || undefined}
              aria-labelledby={`dl-${k}`}
            >
              <H id={`dl-${k}`} className="dl-app-name">
                {APPS[k].name}
                {mine && <span className="dl-app-mine"> · this computer</span>}
              </H>
              <ul className="dl-app-facts">
                <li>{APPS[k].needs}</li>
                <li>Updates itself</li>
                <li>Same account and progress as the site</li>
              </ul>
              <Button
                variant={mine ? "primary" : "secondary"}
                render={<a href={DESKTOP_DOWNLOADS[k]} />}
                nativeButton={false}
              >
                Download for {APPS[k].name}
              </Button>
            </section>
          );
        })}
      </div>
    </>
  );
}
