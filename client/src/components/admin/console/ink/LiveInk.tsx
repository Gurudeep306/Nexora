/*
  Admin → Live under Nexora Ink (docs/redesign/06 §F11), in five tabs kept in
  the address (?tab=): Overview (what new rooms use and why, the three
  services side by side, month by month), Connections (Cloudflare and
  LiveKit keys, checked before saving and never shown again), Rules (which
  services, the monthly limits that keep Live free, parts of Live on or off),
  Rooms (every room open now; End for everyone after a confirm) and Test (a
  test picture and tone through a service and back, in this browser).
  Everything calls the existing /api/admin/live endpoints. Errors stay where
  they happened; nothing here is a toast. The plan's drag-to-order is a
  choice of four: the server keeps one setting (automatic, or one service).
*/
import { useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Check,
  ExternalLink,
  LoaderCircle,
  Play,
  RefreshCw,
  X,
} from "@/components/icon/lucide";
import { Icon } from "@/components/icon/Icon";
import { Button } from "@/components/sc/button";
import { ConfirmDialog } from "@/components/sc/confirm-dialog";
import { Input } from "@/components/sc/input";
import { SwitchField } from "@/components/sc/switch";
import { TabCount, TabsNav, TabsNavLink } from "@/components/sc/tabs";
import { useApi } from "@/hooks/useApi";
import { api, ApiError } from "@/lib/api";
import { runSelfTest, type Step, type Which } from "@/live/selftest";
import { ago } from "../../format";
import {
  KIND_NAME,
  TABS,
  TAB_NAME,
  gb,
  monthName,
  monthRows,
  nowLine,
  num,
  parseLimit,
  placeOf,
  roomPeople,
  share,
  statusOf,
  tabFrom,
  type Kind,
  type LiveState,
  type Provider,
  type Test,
} from "./live";
import "./lvk-ink.css";

type Res = { ok: true } & LiveState;
type Run = (id: string, fn: () => Promise<Res>) => Promise<boolean>;
const errText = (e: unknown) =>
  e instanceof ApiError || e instanceof Error
    ? e.message
    : "Something went wrong. Try again.";

function Status({
  tone,
  label,
}: {
  tone: "ok" | "err" | "off";
  label: string;
}) {
  return (
    <span className="lvk-status" data-tone={tone}>
      <span className="lvk-dot" aria-hidden="true" />
      {label}
    </span>
  );
}

function Part({
  title,
  line,
  action,
  children,
}: {
  title: string;
  line?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  const id = `lvk-${title.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <section className="lvk-part" aria-labelledby={id}>
      <div className="lvk-part-head">
        <div>
          <h2 id={id}>{title}</h2>
          {line && <p>{line}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Meter({ value, label }: { value: number; label: string }) {
  return (
    <span
      className="lvk-meter"
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      data-high={value >= 90 || undefined}
    >
      <span style={{ inlineSize: `${value}%` }} />
    </span>
  );
}

/* ── Overview ── */
function Overview({ d, onRefresh }: { d: LiveState; onRefresh: () => void }) {
  const now = nowLine(d);
  const devices = d.live.reduce((n, r) => n + r.devices, 0);
  const cfFree = d.limits.cloudflare.freeGb;
  const cols: {
    k: Kind;
    status: { tone: "ok" | "err" | "off"; label: string };
  }[] = [
    { k: "cf", status: statusOf(d.cloudflare) },
    { k: "sfu", status: statusOf(d.livekit) },
    { k: "mesh", status: { tone: "ok", label: "Always on" } },
  ];
  const months = monthRows(d);
  const maxGb = Math.max(d.monthlyGb || cfFree, ...months.map((m) => m.gb), 1);
  const line = (d.monthlyGb || cfFree) / maxGb;
  // The comparison's rows: one per fact, a cell per service (Cloudflare, LiveKit, Direct).
  const facts: { label: string; cells: ReactNode[] }[] = [
    { label: "Status", cells: cols.map((c) => <Status key={c.k} {...c.status} />) },
    {
      label: "Free amount",
      cells: [`${num(cfFree)} GB a month`, `About ${num(d.limits.livekit.freeMinutes)} minutes a month`, "Always free"],
    },
    {
      label: "Your limit",
      cells: [
        d.monthlyGb ? `${num(d.monthlyGb)} GB, then the next` : "None",
        d.livekitMinutes ? `${num(d.livekitMinutes)} minutes, then Direct` : "None",
        "—",
      ],
    },
    {
      label: "Used this month",
      cells: [
        <span key="cf">
          <span className="tnum">{gb(d.usage.bytes)} GB</span>
          <Meter value={share(d.usage.bytes, cfFree * 1e9)} label="Cloudflare free traffic used" />
        </span>,
        <span key="sfu">
          <span className="tnum">{num(d.minutes.sfu)} minutes</span>
          <Meter value={share(d.minutes.sfu, d.limits.livekit.freeMinutes)} label="LiveKit free minutes used" />
        </span>,
        <span key="mesh" className="tnum">
          {num(d.minutes.mesh)} minutes
        </span>,
      ],
    },
    { label: "Beyond free", cells: [`$${d.limits.cloudflare.pricePerGb} per GB`, "Paid plans only", "Free"] },
    { label: "People at once", cells: [`${num(d.maxPeople)} a room`, `${num(d.limits.livekit.concurrent)} in all`, `${num(d.limits.direct.devices)} a room`] },
  ]

  return (
    <div className="lvk-ink">
      <div className="lvk-note" role="note">
        <p>{now.text}</p>
        {now.setUp && (
          <Button
            variant="secondary"
            size="sm"
            render={<Link to="?tab=connections" />}
            nativeButton={false}
          >
            Set up Cloudflare
          </Button>
        )}
      </div>
      <div className="lvk-statrow aci-card aci-strip">
        <dl className="lvk-stats">
          <div>
            <dt>Rooms open</dt>
            <dd className="tnum">{num(d.live.length)}</dd>
          </div>
          <div>
            <dt>Devices in them</dt>
            <dd className="tnum">{num(devices)}</dd>
          </div>
          <div>
            <dt>Room size limit</dt>
            <dd className="tnum">
              {num(d.active === "mesh" ? d.limits.direct.devices : d.maxPeople)}{" "}
              devices
            </dd>
          </div>
        </dl>
        <Button
          variant="ghost"
          size="sm"
          className="lvk-refresh"
          onClick={onRefresh}
        >
          <Icon icon={RefreshCw} size={16} />
          Refresh
        </Button>
      </div>

      <Part
        title="The three services"
        line="New rooms try them in this order; past a limit they move to the next one."
      >
        {/* Wide screens: one table, the services side by side. Phones: one card per
            service (Supabase's and Shopify's pattern; docs/redesign/polish/research/admin.md). */}
        <div
          className="lvk-tablewrap lvk-wide"
          tabIndex={0}
          role="region"
          aria-label="The three services, side by side"
        >
          <table className="lvk-table lvk-compare">
            <thead>
              <tr>
                <td />
                {cols.map((c) => (
                  <th key={c.k} scope="col">
                    {KIND_NAME[c.k]}
                    <span className="lvk-sub">{placeOf(d.provider, c.k)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {facts.map((f) => (
                <tr key={f.label}>
                  <th scope="row">{f.label}</th>
                  {f.cells.map((cell, i) => (
                    <td key={i}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="lvk-cards">
          {cols.map((c, i) => (
            <li key={c.k} className="lvk-card">
              <h3 className="lvk-card-h">
                {KIND_NAME[c.k]} <span className="lvk-sub">{placeOf(d.provider, c.k)}</span>
              </h3>
              <dl className="lvk-card-dl">
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label}</dt>
                    <dd>{f.cells[i]}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
        <p className="lvk-muted">
          Estimates from what devices report; each service's own dashboard and
          bill are the final word. Plans change: see{" "}
          <a
            href="https://developers.cloudflare.com/realtime/sfu/pricing/"
            target="_blank"
            rel="noreferrer"
          >
            Cloudflare's pricing
          </a>{" "}
          and{" "}
          <a
            href="https://livekit.com/pricing"
            target="_blank"
            rel="noreferrer"
          >
            LiveKit's pricing
          </a>
          .
        </p>
      </Part>

      {months.length > 0 && (
        <Part
          title="Month by month"
          line="Cloudflare traffic each month; the line is your limit (or the free amount)."
        >
          <div
            className="lvk-bars"
            aria-hidden="true"
            style={{ ["--lvk-f" as string]: String(line) }}
          >
            {[...months].reverse().map((m) => (
              <div
                key={m.month}
                className="lvk-bar"
                title={`${monthName(m.month)}: ${gb(m.gb * 1e9)} GB`}
              >
                <span
                  style={{ blockSize: `${Math.max(1, (m.gb / maxGb) * 100)}%` }}
                />
                <em>{m.month.slice(5)}</em>
              </div>
            ))}
          </div>
          <div
            className="lvk-tablewrap"
            tabIndex={0}
            role="region"
            aria-label="Month by month"
          >
            <table className="lvk-table">
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col">Cloudflare GB</th>
                  <th scope="col">Cloudflare minutes</th>
                  <th scope="col">LiveKit minutes</th>
                  <th scope="col">Direct minutes</th>
                </tr>
              </thead>
              <tbody>
                {months.map((m) => (
                  <tr key={m.month}>
                    <th scope="row">{monthName(m.month)}</th>
                    <td className="tnum">{gb(m.gb * 1e9)}</td>
                    <td className="tnum">{num(m.cf)}</td>
                    <td className="tnum">{num(m.sfu)}</td>
                    <td className="tnum">{num(m.mesh)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Part>
      )}
    </div>
  );
}

/* ── Connections ── */
function KeyField({
  id,
  label,
  value,
  onChange,
  secret,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  secret?: boolean;
  hint?: string;
}) {
  return (
    <label className="lvk-field" htmlFor={id}>
      <span>{label}</span>
      <Input
        id={id}
        value={value}
        type={secret ? "password" : "text"}
        autoComplete="off"
        spellCheck={false}
        className="lvk-mono"
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <em>{hint}</em>}
    </label>
  );
}

function Service({
  name,
  line,
  status,
  saved,
  fromEnv,
  steps,
  fields,
  canSave,
  busy,
  error,
  onSave,
  onTest,
  onRemove,
}: {
  name: string;
  line: string;
  status: { tone: "ok" | "err" | "off"; label: string };
  saved: { title: string; sub: string } | null;
  fromEnv?: boolean;
  steps: ReactNode;
  fields: (editing: boolean) => ReactNode;
  canSave: boolean;
  busy: string | null;
  error: string | null;
  onSave: () => Promise<boolean>;
  onTest: () => void;
  onRemove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const key = name.toLowerCase();
  const form = !saved || editing;
  return (
    <Part title={name} line={line} action={<Status {...status} />}>
      {saved && !editing && (
        <div className="lvk-row">
          <div className="lvk-row-main">
            <span className="lvk-row-name lvk-mono">{saved.title}</span>
            <span className="lvk-row-sub lvk-mono">{saved.sub}</span>
          </div>
          {!fromEnv && (
            <span className="lvk-row-acts">
              <Button
                variant="secondary"
                size="sm"
                loading={busy === `test:${key}`}
                onClick={onTest}
              >
                Check keys
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditing(true)}
              >
                Change
              </Button>
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="sm">
                    Remove…
                  </Button>
                }
                title={`Remove ${name}?`}
                description={`New rooms stop using ${name}; rooms open now keep going. The saved keys are deleted.`}
                actionLabel={`Remove ${name}`}
                onConfirm={onRemove}
              />
            </span>
          )}
        </div>
      )}
      {form && !fromEnv && (
        <div className="lvk-form">
          <ol className="lvk-steps">{steps}</ol>
          <div className="lvk-fields">{fields(!!saved)}</div>
          <div className="lvk-form-foot">
            <Button
              size="sm"
              loading={busy === key}
              disabled={!canSave}
              onClick={() =>
                void onSave().then((ok) => ok && setEditing(false))
              }
            >
              Connect and check
            </Button>
            {editing && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditing(false)}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      )}
      {error && (
        <p className="lvk-err" role="alert">
          {error}
        </p>
      )}
    </Part>
  );
}

function testLine(test: Test): string {
  if (!test) return "";
  return ` · checked ${ago(test.at)}${test.ok ? ` · ${(test.ms / 1000).toFixed(1)} s` : ""}${test.error ? ` · ${test.error}` : ""}`;
}

function Connections({
  d,
  busy,
  run,
  errors,
}: {
  d: LiveState;
  busy: string | null;
  run: Run;
  errors: Record<string, string | null>;
}) {
  const [cf, setCf] = useState({
    appId: d.cloudflare?.appId ?? "",
    secret: "",
  });
  const [lk, setLk] = useState({
    url: d.livekit?.url ?? "",
    key: d.livekit?.key ?? "",
    secret: "",
  });
  return (
    <div className="lvk-ink">
      <Service
        name="Cloudflare"
        line="Video through Cloudflare's servers, India included. 1,000 GB a month free."
        status={statusOf(d.cloudflare)}
        saved={
          d.cloudflare
            ? {
                title: `App ${d.cloudflare.appId.slice(0, 8)}…`,
                sub: `token ····${d.cloudflare.last4}${testLine(d.cloudflare.test)}`,
              }
            : null
        }
        steps={
          <>
            <li>
              In the{" "}
              <a
                href="https://dash.cloudflare.com"
                target="_blank"
                rel="noreferrer"
              >
                Cloudflare dashboard <Icon icon={ExternalLink} size={16} />
              </a>
              , open Realtime, then Serverless SFU, and create an app.
            </li>
            <li>
              Copy its App ID and App Token (the token is shown once) and paste
              them here.
            </li>
          </>
        }
        fields={(has) => (
          <>
            <KeyField
              id="lvk-cf-id"
              label="App ID"
              value={cf.appId}
              onChange={(v) => setCf({ ...cf, appId: v })}
            />
            <KeyField
              id="lvk-cf-token"
              label="App Token"
              secret
              value={cf.secret}
              hint={has ? "Empty keeps the saved one." : undefined}
              onChange={(v) => setCf({ ...cf, secret: v })}
            />
          </>
        )}
        canSave={!!cf.appId.trim() && (!!cf.secret.trim() || !!d.cloudflare)}
        busy={busy}
        error={errors.cloudflare ?? null}
        onSave={() =>
          run("cloudflare", () =>
            api.put("/api/admin/live/cloudflare", cf),
          ).then((ok) => (ok && setCf((x) => ({ ...x, secret: "" })), ok))
        }
        onTest={() =>
          void run("test:cloudflare", () =>
            api.post("/api/admin/live/test", { which: "cloudflare" }),
          )
        }
        onRemove={() =>
          void run("rm:cloudflare", () =>
            api.delete("/api/admin/live/cloudflare"),
          )
        }
      />
      <Service
        name="LiveKit"
        line="LiveKit Cloud, or your own LiveKit server."
        status={statusOf(d.livekit)}
        fromEnv={d.livekit?.fromEnv}
        saved={
          d.livekit
            ? {
                title: d.livekit.url,
                sub: d.livekit.fromEnv
                  ? "Set on the server (LIVEKIT_* variables)"
                  : `${d.livekit.key} · secret ····${d.livekit.last4}${testLine(d.livekit.test)}`,
              }
            : null
        }
        steps={
          <>
            <li>
              In{" "}
              <a
                href="https://cloud.livekit.io"
                target="_blank"
                rel="noreferrer"
              >
                LiveKit Cloud <Icon icon={ExternalLink} size={16} />
              </a>
              , open your project's Settings, then API Keys, and create a key.
            </li>
            <li>Paste the URL, the API key and the API secret here.</li>
          </>
        }
        fields={(has) => (
          <>
            <KeyField
              id="lvk-lk-url"
              label="URL"
              value={lk.url}
              onChange={(v) => setLk({ ...lk, url: v })}
            />
            <KeyField
              id="lvk-lk-key"
              label="API key"
              value={lk.key}
              onChange={(v) => setLk({ ...lk, key: v })}
            />
            <KeyField
              id="lvk-lk-secret"
              label="API secret"
              secret
              value={lk.secret}
              hint={has ? "Empty keeps the saved one." : undefined}
              onChange={(v) => setLk({ ...lk, secret: v })}
            />
          </>
        )}
        canSave={
          !!lk.url.trim() &&
          !!lk.key.trim() &&
          (!!lk.secret.trim() || !!d.livekit)
        }
        busy={busy}
        error={errors.livekit ?? null}
        onSave={() =>
          run("livekit", () => api.put("/api/admin/live/livekit", lk)).then(
            (ok) => (ok && setLk((x) => ({ ...x, secret: "" })), ok),
          )
        }
        onTest={() =>
          void run("test:livekit", () =>
            api.post("/api/admin/live/test", { which: "livekit" }),
          )
        }
        onRemove={() =>
          void run("rm:livekit", () => api.delete("/api/admin/live/livekit"))
        }
      />
    </div>
  );
}

/* ── Rules ── */
const CHOICES: [Provider, string, string][] = [
  [
    "auto",
    "Automatic",
    "Cloudflare first. Past its limit or if it fails, LiveKit. Then Direct.",
  ],
  ["cloudflare", "Cloudflare only", "Then Direct when its limit is reached."],
  ["livekit", "LiveKit only", "Then Direct when its limit is reached."],
  [
    "direct",
    "Direct only",
    "Browsers connect to each other. 5 devices a room.",
  ],
];
const PARTS: [
  "calls" | "tablets" | "recording" | "simulcast",
  string,
  string,
][] = [
  ["calls", "Calls from Messages", "Voice and video calls that ring friends."],
  [
    "tablets",
    "Tablets by QR",
    "A tablet joins a room without signing in, for a whiteboard or a camera.",
  ],
  [
    "recording",
    "Recording to the device",
    "People can save a room to their own device; everyone in it is told.",
  ],
  [
    "simulcast",
    "Two sizes of each camera (Cloudflare)",
    "Small tiles get a small copy, which saves data. Turn off if the Test says one size works better.",
  ],
];

function LimitField({
  id,
  label,
  hint,
  value,
  min,
  max,
  onSave,
}: {
  id: string;
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  onSave: (v: number) => Promise<boolean>;
}) {
  const [raw, setRaw] = useState(String(value));
  const [err, setErr] = useState<string | null>(null);
  const commit = () => {
    if (raw.trim() === String(value)) return;
    const r = parseLimit(raw, min, max);
    if ("error" in r) return setErr(r.error);
    setErr(null);
    void onSave(r.value);
  };
  return (
    <label className="lvk-field" htmlFor={id}>
      <span>{label}</span>
      <Input
        id={id}
        inputMode="numeric"
        value={raw}
        aria-invalid={err ? true : undefined}
        onChange={(e) => setRaw(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
      />
      {err ? <b role="alert">{err}</b> : <em>{hint}</em>}
    </label>
  );
}

function Rules({
  d,
  busy,
  put,
  error,
}: {
  d: LiveState;
  busy: string | null;
  put: (p: Partial<LiveState>) => Promise<boolean>;
  error: string | null;
}) {
  return (
    <div className="lvk-ink">
      <Part
        title="Which to use"
        line="New rooms follow this. Rooms open now keep the way they started."
      >
        <div
          className="lvk-choices"
          role="radiogroup"
          aria-label="Which to use"
        >
          {CHOICES.map(([id, title, text]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={d.provider === id}
              className="lvk-choice"
              disabled={busy === "settings"}
              onClick={() => d.provider !== id && void put({ provider: id })}
            >
              <strong>{title}</strong>
              <span>{text}</span>
            </button>
          ))}
        </div>
      </Part>
      <Part
        title="Monthly limits"
        line="Past a limit, new rooms move to the next service instead of costing money. 0 means no limit."
      >
        <div className="lvk-fields">
          <LimitField
            id="lvk-gb"
            label="Cloudflare, GB a month"
            hint="Free: 1,000."
            value={d.monthlyGb}
            min={0}
            max={100000}
            onSave={(v) => put({ monthlyGb: v })}
          />
          <LimitField
            id="lvk-min"
            label="LiveKit, minutes a month"
            hint="Free: about 5,000."
            value={d.livekitMinutes}
            min={0}
            max={10000000}
            onSave={(v) => put({ livekitMinutes: v })}
          />
          <LimitField
            id="lvk-size"
            label="Devices a room on a video service"
            hint="2 to 200."
            value={d.maxPeople}
            min={2}
            max={200}
            onSave={(v) => put({ maxPeople: v })}
          />
        </div>
      </Part>
      <Part title="Parts of Live" line="On or off for everyone.">
        <ul className="lvk-rows">
          {PARTS.map(([id, title, text]) => (
            <li key={id} className="lvk-row lvk-row-switch">
              <SwitchField
                label={title}
                description={text}
                checked={d[id]}
                disabled={busy === "settings"}
                onCheckedChange={(on) => void put({ [id]: on })}
              />
            </li>
          ))}
        </ul>
      </Part>
      <p
        className="lvk-saved"
        aria-live="polite"
        data-err={error ? true : undefined}
      >
        {busy === "settings" ? "Saving…" : error ? error : ""}
      </p>
    </div>
  );
}

/* ── Rooms ── */
function Rooms({
  d,
  busy,
  run,
  onRefresh,
  error,
}: {
  d: LiveState;
  busy: string | null;
  run: Run;
  onRefresh: () => void;
  error: string | null;
}) {
  return (
    <div className="lvk-ink">
      <Part
        title="Open now"
        line="Every room with someone in it."
        action={
          <Button variant="ghost" size="sm" onClick={onRefresh}>
            <Icon icon={RefreshCw} size={16} />
            Refresh
          </Button>
        }
      >
        {d.live.length === 0 ? (
          <p className="lvk-muted">No rooms are open right now.</p>
        ) : (
          <div
            className="lvk-tablewrap"
            tabIndex={0}
            role="region"
            aria-label="Rooms open now"
          >
            <table className="lvk-table">
              <thead>
                <tr>
                  <th scope="col">Room</th>
                  <th scope="col">Kind</th>
                  <th scope="col">Host</th>
                  <th scope="col">People</th>
                  <th scope="col">Service</th>
                  <th scope="col">Open</th>
                  <td />
                </tr>
              </thead>
              <tbody>
                {d.live.map((r) => (
                  <tr key={r.code}>
                    <th scope="row">
                      {r.title}
                      <span className="lvk-sub lvk-mono">{r.code}</span>
                    </th>
                    <td>
                      {r.call
                        ? "Call"
                        : r.mode === "lecture"
                          ? "Lecture"
                          : "Room"}
                    </td>
                    <td>@{r.host}</td>
                    <td className="tnum">{roomPeople(r)}</td>
                    <td>{KIND_NAME[r.transport]}</td>
                    <td>{ago(r.startedAt)}</td>
                    <td className="lvk-c-act">
                      <ConfirmDialog
                        trigger={
                          <Button
                            variant="ghost"
                            size="sm"
                            loading={busy === `end:${r.code}`}
                          >
                            End…
                          </Button>
                        }
                        title={`End “${r.title}” for everyone?`}
                        description={`${roomPeople(r)} leave the room at once.`}
                        actionLabel="End the room"
                        onConfirm={() =>
                          void run(`end:${r.code}`, () =>
                            api.post(
                              `/api/admin/live/rooms/${encodeURIComponent(r.code)}/end`,
                            ),
                          )
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {error && (
          <p className="lvk-err" role="alert">
            {error}
          </p>
        )}
      </Part>
    </div>
  );
}

/* ── Test ── */
function SelfTest({
  d,
  onSimulcastOff,
}: {
  d: LiveState;
  onSimulcastOff: () => void;
}) {
  const [which, setWhich] = useState<Which | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [single, setSingle] = useState(false);
  const start = async (w: Which) => {
    setWhich(w);
    setResult(null);
    setSingle(false);
    setSteps([]);
    let ok = await runSelfTest(w, setSteps);
    // Cloudflare with two camera sizes failed: try one size, to tell which part is at fault.
    if (!ok && w === "cloudflare" && d.simulcast) {
      if (await runSelfTest(w, () => {}, { simulcast: false })) {
        setSingle(true);
        ok = false;
      }
    }
    setResult(ok);
  };
  const running = which !== null && result === null;
  const options: { id: Which; label: string; ready: boolean }[] = [
    { id: "cloudflare", label: "Cloudflare", ready: !!d.cloudflare },
    { id: "livekit", label: "LiveKit", ready: !!d.livekit },
    { id: "direct", label: "Direct", ready: true },
  ];
  const name =
    which === "cloudflare"
      ? "Cloudflare"
      : which === "livekit"
        ? "LiveKit"
        : "Direct";
  return (
    <div className="lvk-ink">
      <Part
        title="Test a connection"
        line="Runs in this browser: a test picture and a tone go through the service and come back on a second connection. No camera or microphone is used."
      >
        <div className="lvk-test-btns">
          {options.map((o) => (
            <Button
              key={o.id}
              variant={which === o.id ? "primary" : "secondary"}
              size="sm"
              disabled={running || !o.ready}
              title={o.ready ? undefined : "Set it up in Connections first"}
              onClick={() => void start(o.id)}
            >
              <Icon
                icon={running && which === o.id ? LoaderCircle : Play}
                size={16}
              />
              Test {o.label}
            </Button>
          ))}
        </div>
        {steps.length > 0 && (
          <ol className="lvk-test" aria-live="polite">
            {steps.map((s) => (
              <li key={s.id} data-state={s.state}>
                <span className="lvk-test-mark" aria-hidden="true">
                  {s.state === "ok" ? (
                    <Icon icon={Check} size={16} />
                  ) : s.state === "bad" ? (
                    <Icon icon={X} size={16} />
                  ) : (
                    <span className="lvk-dot" />
                  )}
                </span>
                <span>
                  {s.label}
                  {s.state === "ok"
                    ? ""
                    : s.state === "bad"
                      ? " (failed)"
                      : s.state === "run"
                        ? " (running)"
                        : ""}
                  {s.detail && <span className="lvk-sub">{s.detail}</span>}
                </span>
              </li>
            ))}
          </ol>
        )}
        {single && (
          <div className="lvk-note" role="status">
            <p>
              With one camera size, Cloudflare works. Turn off “Two sizes of
              each camera” to use it.
            </p>
            <Button
              size="sm"
              onClick={() => (
                onSimulcastOff(),
                setSingle(false),
                setResult(true)
              )}
            >
              Turn it off
            </Button>
          </div>
        )}
        {result !== null && !single && (
          <p className="lvk-result" role="status" data-ok={result || undefined}>
            {result
              ? `${name} works from this network.`
              : "This test did not pass. The failed step says why; send a screenshot to fix it."}
          </p>
        )}
      </Part>
    </div>
  );
}

export function LiveInk() {
  const { data, error, refetch, setData } = useApi(
    () => api.get<Res>("/api/admin/live"),
    [],
    { cacheKey: "admin:live" },
  );
  const [params] = useSearchParams();
  const tab = tabFrom(params.get("tab"));
  const [busy, setBusy] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const run: Run = async (id, fn) => {
    // An error shows in the part it came from: a service, the rooms, or the rules.
    const key = id.startsWith("end:")
      ? "rooms"
      : id.includes("cloudflare")
        ? "cloudflare"
        : id.includes("livekit")
          ? "livekit"
          : id;
    setBusy(id);
    setErrors((e) => ({ ...e, [key]: null }));
    try {
      setData(await fn());
      return true;
    } catch (e) {
      setErrors((x) => ({ ...x, [key]: errText(e) }));
      return false;
    } finally {
      setBusy(null);
    }
  };
  const put = (patch: Partial<LiveState>) =>
    run("settings", () => api.put("/api/admin/live", patch));

  return (
    <div className="lvk">
      <TabsNav label="Live">
        {TABS.map((t) => (
          <TabsNavLink
            key={t}
            current={t === tab}
            render={<Link to={t === "overview" ? "?" : `?tab=${t}`} replace />}
          >
            {TAB_NAME[t]}
            {t === "rooms" && data && data.live.length > 0 && (
              <TabCount>{data.live.length}</TabCount>
            )}
          </TabsNavLink>
        ))}
      </TabsNav>
      {error ? (
        <div className="lvk-note" role="alert">
          <p>Couldn't load Live: {error}</p>
          <Button variant="secondary" size="sm" onClick={refetch}>
            Try again
          </Button>
        </div>
      ) : !data ? (
        <div className="lvk-skel" aria-busy="true" aria-label="Loading" />
      ) : tab === "overview" ? (
        <Overview d={data} onRefresh={refetch} />
      ) : tab === "connections" ? (
        <Connections d={data} busy={busy} run={run} errors={errors} />
      ) : tab === "rules" ? (
        <Rules d={data} busy={busy} put={put} error={errors.settings ?? null} />
      ) : tab === "rooms" ? (
        <Rooms
          d={data}
          busy={busy}
          run={run}
          onRefresh={refetch}
          error={errors.rooms ?? null}
        />
      ) : (
        <SelfTest
          d={data}
          onSimulcastOff={() => void put({ simulcast: false })}
        />
      )}
    </div>
  );
}
