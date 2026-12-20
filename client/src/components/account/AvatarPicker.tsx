import { useRef, useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import {
  AVATAR_GROUPS,
  AVATAR_SET,
  avatarName,
  avatarSetUrl,
  type AvatarId,
} from "@/lib/avatar";
import { cn } from "@/lib/utils";

type GroupId = (typeof AVATAR_GROUPS)[number]["id"];

/** The artists whose openly licensed styles drew a group (CC BY 4.0 asks for credit; docs/brand/avatars/CREDITS.md). */
const CREDIT: Partial<Record<GroupId, string>> = {
  studio: "Notionists by Zoish (CC0)",
  sketch: "Lorelei by Lisa Wischofsky (CC0)",
  warm: "Toon Head by Johan Melin (CC BY 4.0)",
  line: "Notionists by Zoish (CC0)",
  pop: "Personas by Draftbit (CC BY 4.0)",
  abstract: "Shapes by DiceBear (CC0)",
};

/** The groups people can pick from (Studio since 2026-12-20); retired ones only stay valid. */
const OFFERED = AVATAR_GROUPS.filter((g) => !g.retired);

/**
 * The avatar set, one group at a time: group tabs when more than one group is offered
 * (today only Studio, so no tabs), and the group's pictures as one radio group: Tab lands
 * on the selected picture, arrow keys move (and select) across and between rows, Home/End
 * jump to the ends. A saved picture from a retired group shows first, so the current choice
 * is always visible. The selected picture gets an accent ring and a check. Each group names
 * the artist whose style drew it.
 */
export function AvatarPicker({
  value,
  onChange,
  className,
}: {
  value: AvatarId | null;
  onChange: (id: AvatarId) => void;
  className?: string;
}) {
  const current = AVATAR_SET.find((a) => a.id === value);
  const startGroup = (
    OFFERED.some((g) => g.id === current?.group)
      ? current!.group
      : OFFERED[0].id
  ) as GroupId;
  const [group, setGroup] = useState<GroupId>(startGroup);
  const retiredPick =
    current && !OFFERED.some((g) => g.id === current.group) ? [current] : [];
  const items = [
    ...retiredPick,
    ...AVATAR_SET.filter((a) => a.group === group),
  ];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusIndex = Math.max(
    0,
    items.findIndex((a) => a.id === value),
  );

  const columns = () => {
    const top = refs.current[0]?.offsetTop;
    const n = refs.current.findIndex((el) => el && el.offsetTop !== top);
    return n > 0 ? n : items.length;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = items.length - 1;
    const step: Record<string, () => number> = {
      ArrowRight: () => (i === last ? 0 : i + 1),
      ArrowLeft: () => (i === 0 ? last : i - 1),
      ArrowDown: () => Math.min(last, i + columns()),
      ArrowUp: () => Math.max(0, i - columns()),
      Home: () => 0,
      End: () => last,
    };
    const next = step[e.key]?.();
    if (next === undefined) return;
    e.preventDefault();
    refs.current[next]?.focus();
    onChange(items[next].id);
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = OFFERED.length;
    const j =
      e.key === "ArrowRight"
        ? (i + 1) % n
        : e.key === "ArrowLeft"
          ? (i - 1 + n) % n
          : null;
    if (j === null) return;
    e.preventDefault();
    setGroup(OFFERED[j].id);
    tabRefs.current[j]?.focus();
  };

  const credit = CREDIT[group];
  return (
    <div className={cn("space-y-3", className)}>
      {OFFERED.length > 1 && (
        <div
          role="tablist"
          aria-label="Picture styles"
          className="flex max-w-2xl flex-wrap gap-2"
        >
          {OFFERED.map((g, i) => (
            <button
              key={g.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`avatar-tab-${g.id}`}
              aria-selected={g.id === group}
              aria-controls="avatar-panel"
              tabIndex={g.id === group ? 0 : -1}
              onClick={() => setGroup(g.id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full bg-bg-surface py-1 pr-3.5 pl-1 text-sm font-medium text-text-secondary ring-1 ring-border transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-brand aria-selected:bg-text-primary aria-selected:text-bg-app aria-selected:ring-text-primary" /* ink-allow radius: avatars are round, and the style tabs are round chips holding one */
            >
              <img
                src={avatarSetUrl(AVATAR_SET.find((a) => a.group === g.id)!.id)}
                alt=""
                className="size-7 rounded-full"
                draggable={
                  false
                } /* ink-allow radius: avatars are round, and the style tabs are round chips holding one */
              />
              {g.name}
            </button>
          ))}
        </div>
      )}
      <div
        id="avatar-panel"
        {...(OFFERED.length > 1
          ? { role: "tabpanel", "aria-labelledby": `avatar-tab-${group}` }
          : {})}
      >
        <div
          role="radiogroup"
          aria-label={
            OFFERED.length > 1
              ? `${AVATAR_GROUPS.find((g) => g.id === group)!.name} pictures`
              : "Pictures"
          }
          className="grid max-w-2xl grid-cols-4 gap-3 sm:grid-cols-8"
        >
          {items.map((a, i) => {
            const selected = a.id === value;
            return (
              <button
                key={a.id}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={
                  a.group !== group
                    ? `${avatarName(a.id)} (your current picture)`
                    : avatarName(a.id)
                }
                tabIndex={i === focusIndex ? 0 : -1}
                onClick={() => onChange(a.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn(
                  "group relative aspect-square cursor-pointer rounded-full outline-none", // ink-allow radius: avatars are round, and the style tabs are round chips holding one
                  "transition-transform duration-200 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95",
                  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-brand",
                )}
              >
                <img
                  src={avatarSetUrl(a.id)}
                  alt=""
                  draggable={false}
                  loading="lazy"
                  className={cn(
                    "size-full rounded-full ring-offset-2 ring-offset-bg-surface transition-[box-shadow] duration-200", // ink-allow radius: avatars are round, and the style tabs are round chips holding one
                    selected
                      ? "ring-2 ring-accent-brand"
                      : "ring-1 ring-border group-hover:ring-border-strong",
                  )}
                />
                {selected && (
                  <span
                    className="absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full bg-accent-brand text-on-accent-brand ring-2 ring-bg-surface" /* ink-allow radius: avatars are round, and the style tabs are round chips holding one */
                  >
                    <Check
                      className="size-3"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {credit && (
          <p className="mt-3 text-xs text-text-muted">
            Style: {credit}. Drawn with DiceBear.
          </p>
        )}
      </div>
    </div>
  );
}
