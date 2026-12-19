// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import * as React from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import { cn } from "@/lib/utils"
import { personPicture } from "@/lib/avatar"
import { initials, monogramTone } from "@/components/sc/monogram"

function Avatar({
  className,
  size = "default",
  ...props
}: AvatarPrimitive.Root.Props & {
  /** Ink sizes: xs 20, sm 24, default 32, lg 40, xl 64, 2xl 96 (01 §11.30). */
  size?: "xs" | "default" | "sm" | "lg" | "xl" | "2xl"
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-ui-border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        className
      )}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-ui-muted text-sm text-ui-muted-foreground group-data-[size=sm]/avatar:text-xs",
        className
      )}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-ui-primary text-ui-primary-foreground bg-blend-color ring-2 ring-ui-background select-none",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-ui-background",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-ui-muted text-sm text-ui-muted-foreground ring-2 ring-ui-background group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3",
        className
      )}
      {...props}
    />
  )
}

/**
 * A person (01 §11.30, D22): their photo, or a monogram (initials on one of
 * three neutral steps chosen by their id). A photo that fails falls back to
 * the monogram. Next to a visible name, pass `decorative`.
 */
function PersonAvatar({
  name,
  src,
  id,
  size = "default",
  decorative = false,
  className,
}: {
  name: string
  src?: string | null
  id?: string | number | null
  size?: "xs" | "default" | "sm" | "lg" | "xl" | "2xl"
  decorative?: boolean
  className?: string
}) {
  // A stored "set:<id>" becomes its picture here, so no list can send it to the browser raw.
  const pic = src ? personPicture({ avatar: src }) : null
  const a11y = decorative ? { "aria-hidden": true as const } : { role: "img", "aria-label": name.trim() || "No name" }
  return (
    <Avatar size={size} className={className} data-tone={monogramTone(id ?? name)} {...a11y}>
      {pic && <AvatarImage src={pic} alt="" loading="lazy" decoding="async" />}
      <AvatarFallback data-slot="avatar-monogram">{initials(name)}</AvatarFallback>
    </Avatar>
  )
}

export {
  PersonAvatar,
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}
