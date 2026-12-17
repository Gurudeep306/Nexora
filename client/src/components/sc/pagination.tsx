// Generated from shadcn/ui (MIT, Base UI "nova") by scripts/ui/import-shadcn.mjs.
import * as React from "react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/sc/button"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"
import { NativeSelect, NativeSelectOption } from "@/components/sc/native-select"
import { pageWindow, rangeText } from "@/components/sc/data-rules"

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-0.5", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      variant={isActive ? "outline" : "ghost"}
      size={size}
      className={cn(className)}
      nativeButton={false}
      render={
        <a
          aria-current={isActive ? "page" : undefined}
          data-slot="pagination-link"
          data-active={isActive}
          {...props}
        />
      }
    />
  )
}

function PaginationPrevious({
  className,
  text = "Previous",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("pl-1.5!", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" />
      <span className="hidden sm:block">{text}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text = "Next",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("pr-1.5!", className)}
      {...props}
    >
      <span className="hidden sm:block">{text}</span>
      <ChevronRightIcon data-icon="inline-end" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-8 items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon
      />
      <span className="sr-only">More pages</span>
    </span>
  )
}

/**
  Nexora Ink table pager (01 §11.28): "1–50 of 1,204", ‹ › and a page-size
  choice. Pages count from 0 here, as in TanStack Table.
*/
function PagePager({
  pageIndex,
  pageSize,
  total,
  pageSizes = [25, 50, 100],
  onPageChange,
  onPageSizeChange,
  label = "Pagination",
  className,
}: {
  pageIndex: number
  pageSize: number
  total: number
  pageSizes?: number[]
  onPageChange: (index: number) => void
  onPageSizeChange?: (size: number) => void
  /** The landmark's name; give each pager on one page its own. */
  label?: string
  className?: string
}) {
  const last = Math.max(0, Math.ceil(total / Math.max(1, pageSize)) - 1)
  return (
    <nav aria-label={label} data-slot="page-pager" className={cn("flex items-center gap-2", className)}>
      {onPageSizeChange && (
        <NativeSelect
          aria-label="Rows per page"
          size="sm"
          value={String(pageSize)}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {pageSizes.map((n) => (
            <NativeSelectOption key={n} value={String(n)}>
              {n} per page
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )}
      <span data-slot="page-pager-range" aria-live="polite">
        {rangeText(pageIndex, pageSize, total)}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Previous page"
        disabled={pageIndex <= 0}
        onClick={() => onPageChange(pageIndex - 1)}
      >
        <ChevronLeftIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Next page"
        disabled={pageIndex >= last}
        onClick={() => onPageChange(pageIndex + 1)}
      >
        <ChevronRightIcon />
      </Button>
    </nav>
  )
}

/**
  Numbered pages, only where people jump (GATE papers; 01 §11.28): first,
  last, the current page and its neighbours, gaps as "…". Pages count from 1;
  `href` keeps the page in the address (?page=3).
*/
function PageNumbers({
  page,
  pages,
  href,
  onPage,
  label = "Pagination",
  className,
}: {
  page: number
  pages: number
  href?: (page: number) => string
  onPage?: (page: number) => void
  /** The landmark's name; give each pager on one page its own. */
  label?: string
  className?: string
}) {
  const slots = pageWindow(page, pages)
  return (
    <Pagination className={className} aria-label={label} data-numbers="">
      <PaginationContent>
        {slots.map((slot, i) =>
          slot === "gap" ? (
            <PaginationItem key={`gap-${i}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={slot}>
              <PaginationLink
                href={href ? href(slot) : `?page=${slot}`}
                isActive={slot === page}
                aria-label={`Page ${slot}`}
                onClick={
                  onPage
                    ? (e) => {
                        e.preventDefault()
                        onPage(slot)
                      }
                    : undefined
                }
              >
                {slot}
              </PaginationLink>
            </PaginationItem>
          )
        )}
      </PaginationContent>
    </Pagination>
  )
}

export {
  PagePager,
  PageNumbers,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
