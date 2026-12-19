// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { useEffect, useRef, type ReactNode } from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cn } from "@/lib/utils"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-ui-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-ui-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-ui-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-ui-foreground focus-visible:border-ui-ring focus-visible:ring-[3px] focus-visible:ring-ui-ring/50 focus-visible:outline-1 focus-visible:outline-ui-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-ui-muted-foreground dark:hover:text-ui-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-ui-background data-active:text-ui-foreground dark:data-active:border-ui-input dark:data-active:bg-ui-input/30 dark:data-active:text-ui-foreground",
        "after:absolute after:bg-ui-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

/** A count after a tab's label: "Questions 128" (01 §11.16). */
function TabCount({ children }: { children: ReactNode }) {
  return <span data-slot="tab-count">{children}</span>
}

/*
  Tabs that change the URL (01 §11.16): real links in a <nav>, the current one
  with aria-current="page", so ⌘-click opens a tab and the address holds the
  state. On a phone the row scrolls sideways inside itself and the current tab
  is scrolled into view (the list scrolls, never the page).
*/
function TabsNav({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = list.current
    const cur = el?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!el || !cur) return
    const left = cur.offsetLeft - el.offsetLeft
    if (left < el.scrollLeft || left + cur.offsetWidth > el.scrollLeft + el.clientWidth) el.scrollLeft = left - 16
  })
  return (
    <nav data-slot="tabs-nav" aria-label={label} className={className}>
      <div ref={list} data-slot="tabs-nav-list">
        {children}
      </div>
    </nav>
  )
}

/** One link tab. Pass your router's link through `render`, e.g. render={<Link to="/x" />}. */
function TabsNavLink({
  current = false,
  render,
  className,
  ...props
}: useRender.ComponentProps<"a"> & { current?: boolean }) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      { className: cn("inline-flex items-center gap-1.5", className), "aria-current": current ? "page" : undefined },
      props
    ),
    state: { slot: "tabs-nav-link", current },
  })
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants, TabCount, TabsNav, TabsNavLink }
