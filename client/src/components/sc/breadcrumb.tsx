// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "@/lib/utils"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"
import { useInk } from "@/lib/ink"
import { collapseCrumbs } from "@/components/sc/data-rules"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/sc/dropdown-menu"

function Breadcrumb({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="Breadcrumb"
      data-slot="breadcrumb"
      className={cn(className)}
      {...props}
    />
  )
}

function BreadcrumbList({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-1.5 text-sm wrap-break-word text-ui-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  )
}

function BreadcrumbLink({
  className,
  render,
  ...props
}: useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn("transition-colors hover:text-ui-foreground", className),
      },
      props
    ),
    render,
    state: {
      slot: "breadcrumb-link",
    },
  })
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("font-normal text-ui-foreground", className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  // Nexora Ink (01 §11.29): a "/" glyph, not an icon (D21: fewer icons).
  const ink = useInk()
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? (ink ? "/" : <ChevronRightIcon />)}
    </li>
  )
}

function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn(
        "flex size-5 items-center justify-center [&>svg]:size-4",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon
      />
      <span className="sr-only">More</span>
    </span>
  )
}

type Crumb = { label: string; href?: string }

/**
  Nexora Ink breadcrumb from a list (01 §11.29): shown 2+ levels deep; more
  than 4 levels fold the middle into a "…" menu; the last crumb is the page.
  On phones it becomes one back link to the parent ("‹ Courses").
  `renderLink` lets the page use its router's Link.
*/
function BreadcrumbTrail({
  items,
  renderLink,
  label = "Breadcrumb",
  className,
}: {
  items: Crumb[]
  renderLink?: (crumb: Crumb, children: React.ReactNode) => React.ReactElement
  /** The landmark's name; a page has one trail, so only galleries change it. */
  label?: string
  className?: string
}) {
  if (items.length < 2) return null
  const parent = items[items.length - 2]
  const { head, hidden, tail } = collapseCrumbs(items)
  const shown = hidden.length ? [...head, null, ...tail] : head
  const link = (c: Crumb, children: React.ReactNode) =>
    renderLink ? renderLink(c, children) : <a href={c.href}>{children}</a>
  return (
    <>
      <Breadcrumb className={className} aria-label={label} data-trail="">
        <BreadcrumbList>
          {shown.map((c, i) => {
            const isLast = i === shown.length - 1
            return (
              <React.Fragment key={c ? `${c.label}-${i}` : "more"}>
                {i > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {c == null ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger data-slot="breadcrumb-more" aria-label={`${hidden.length} more levels`}>
                        …
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {hidden.map((h) => (
                          <DropdownMenuItem key={h.label} render={link(h, h.label)} />
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : isLast ? (
                    <BreadcrumbPage>{c.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink render={link(c, c.label)} />
                  )}
                </BreadcrumbItem>
              </React.Fragment>
            )
          })}
        </BreadcrumbList>
      </Breadcrumb>
      <span data-slot="breadcrumb-back">
        {link(parent, (
          <>
            <ChevronLeftIcon aria-hidden="true" />
            {parent.label}
          </>
        ))}
      </span>
    </>
  )
}

export {
  BreadcrumbTrail,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
