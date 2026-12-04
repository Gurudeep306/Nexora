import { useEffect, useState, type CSSProperties } from "react";

export interface ChartColors {
  primary: string;
  bright: string;
  cyan: string;
  accent: string;
  success: string;
  /** The site's error colour (state-error): wrong answers, failures. */
  error: string;
  warning: string;
  info: string;
  gold: string;
  streak: string;
  border: string;
  dim: string;
  faint: string;
  surface: string;
  background: string;
}

const FALLBACK_DARK: ChartColors = {
  primary: "#6366f1",
  bright: "#818cf8",
  cyan: "#38bdf8",
  accent: "#f43f5e",
  success: "#22c55e",
  error: "#ef4444",
  warning: "#f59e0b",
  info: "#38bdf8",
  gold: "#eab308",
  streak: "#fb923c",
  border: "#27272a",
  dim: "#a1a1aa",
  faint: "#71717a",
  surface: "#111113",
  background: "#09090b",
};

const FALLBACK_LIGHT: ChartColors = {
  primary: "#4f46e5",
  bright: "#6366f1",
  cyan: "#0284c7",
  accent: "#e11d48",
  success: "#16a34a",
  error: "#dc2626",
  warning: "#d97706",
  info: "#0284c7",
  gold: "#ca8a04",
  streak: "#ea580c",
  border: "#e4e4e7",
  dim: "#52525b",
  faint: "#71717a",
  surface: "#ffffff",
  background: "#fafafa",
};

function currentFallback(): ChartColors {
  if (typeof document !== "undefined" && document.documentElement.getAttribute("data-mode") === "light") {
    return FALLBACK_LIGHT;
  }
  return FALLBACK_DARK;
}

/** Resolve design-token colors at runtime so charts adapt cleanly to Light & Dark themes. */
export function useChartColors(): ChartColors {
  const [colors, setColors] = useState<ChartColors>(currentFallback);
  useEffect(() => {
    // Re-read whenever the look changes (theme, mode, accent), so
    // charts recolour live instead of keeping the colours they mounted with.
    const read = () => {
      const fb = currentFallback();
      const s = getComputedStyle(document.documentElement);
      const get = (names: string[], fallback: string) => {
        for (const name of names) {
          const v = s.getPropertyValue(name).trim();
          if (v) return v;
        }
        return fallback;
      };
      setColors({
        primary: get(["--chart-1", "--color-accent-brand", "--color-primary"], fb.primary),
        bright: get(["--color-primary-bright", "--color-accent-brand"], fb.bright),
        cyan: get(["--chart-2", "--color-state-info", "--color-cyan"], fb.cyan),
        accent: get(["--chart-5", "--color-accent"], fb.accent),
        success: get(["--chart-3", "--color-state-success", "--color-success"], fb.success),
        error: get(["--color-state-error", "--color-error"], fb.error),
        warning: get(["--chart-4", "--color-state-warning", "--color-warning"], fb.warning),
        info: get(["--color-state-info", "--color-info"], fb.info),
        gold: get(["--color-state-gold", "--color-gold"], fb.gold),
        streak: get(["--color-streak", "--color-state-warning"], fb.streak),
        border: get(["--hairline", "--color-border"], fb.border),
        dim: get(["--color-text-secondary", "--color-foreground-dim"], fb.dim),
        faint: get(["--color-text-muted", "--color-foreground-faint"], fb.faint),
        surface: get(["--color-bg-surface", "--color-surface"], fb.surface),
        background: get(["--color-bg-app", "--color-background"], fb.background),
      });
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [
        "class",
        "data-palette",
        "data-mode",
        "data-accent",
        "style",
      ],
    });
    return () => mo.disconnect();
  }, []);
  return colors;
}

/** Shared hairline gridline defaults for Recharts CartesianGrid. */
export function chartGridProps(c: ChartColors) {
  return {
    stroke: c.border,
    strokeWidth: 1,
    strokeDasharray: "2 3",
    vertical: false as const,
  };
}

/** Crisp Light & Dark tooltip style tokens for Recharts Tooltip contentStyle. */
export function chartTooltipStyle(c: ChartColors): CSSProperties {
  return {
    backgroundColor: c.surface,
    border: `1px solid ${c.border}`,
    borderRadius: 8,
    padding: "8px 10px",
    fontSize: 12,
    boxShadow: "0 1px 3px oklch(0 0 0 / 0.08)",
    fontVariantNumeric: "tabular-nums",
  };
}

/** Categorical series palette for donuts/bars, derived from active theme tokens. */
export function seriesPalette(c: ChartColors): string[] {
  return [
    c.primary,
    c.cyan,
    c.success,
    c.warning,
    c.accent,
    c.info,
    c.bright,
    c.gold,
    c.streak,
  ];
}
