/*
  Nexora Ink surfaces and rows (docs/redesign/01 §11.40, D12).

  Surface: --surface-1, the soft shadow in light and none in dark, radius 8,
  padding 24 (16 on phones), a transparent border for High Contrast. At most
  one level: a surface never holds another (the banned check flags it).
  RowList: rows 48 / 40 tall, a hairline only between rows, hover --hover,
  trailing meta in --text-3. Lists are rows, not card grids.
*/
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

function Surface({ well = false, className, ...props }: ComponentProps<"div"> & { /** A well (--surface-2): input groups, code. */ well?: boolean }) {
  return <div data-slot="surface" data-well={well || undefined} className={cn(className)} {...props} />
}

function RowList({
  density = "comfortable",
  label,
  className,
  ...props
}: ComponentProps<"ul"> & { density?: "comfortable" | "compact"; label?: string }) {
  return <ul data-slot="row-list" data-density={density} aria-label={label} className={cn(className)} {...props} />
}

function RowItem({
  leading,
  meta,
  children,
  className,
  ...props
}: Omit<ComponentProps<"li">, "children"> & {
  /** A 20px icon or a 32px avatar. */
  leading?: ReactNode
  /** Trailing meta (a count, a time). */
  meta?: ReactNode
  children: ReactNode
}) {
  return (
    <li data-slot="row-item" className={cn(className)} {...props}>
      {leading && <span data-slot="row-leading">{leading}</span>}
      <span data-slot="row-main">{children}</span>
      {meta != null && <span data-slot="row-meta">{meta}</span>}
    </li>
  )
}

export { Surface, RowList, RowItem }
