/*
  Nexora Ink data table (docs/redesign/01 §11.27). Written from the shadcn/ui
  "Data Table" guide (MIT, https://ui.shadcn.com/docs/components/data-table)
  moved to TanStack Table 9.3.1's API (MIT: useTable, tableFeatures, the
  feature registry and FlexRender) and TanStack Virtual 3.14.26 (MIT) for long
  lists. Markup is the kit's semantic Table (sc/table.tsx); the look is in
  styles/ink-kit.css under :root[data-ui='ink'].

  What it does: sort (aria-sort, a 16px arrow after the label), a filter the
  page owns (put it in the URL), column visibility and density remembered per
  table (localStorage['nexora:table:<id>']), column resize, row selection with
  Shift-click ranges, select the page then "Select all n", a bulk bar
  (role=toolbar, Esc clears), a "⋯" menu per row, client pages or, above 100
  rows, only the rows in view, and the states: loading (8 skeleton rows after
  200ms), empty, no results, error with Retry, slow (old rows at half strength
  under an indeterminate rule). Keys while the table has focus: j/k (or ↓/↑)
  move the row cursor, Enter opens, x selects, ⌘C copies the row, Esc clears.
  Where the column is too narrow (a phone, a docked panel) it is a list of rows: the title column, two meta columns, "⋯".
*/
import * as React from "react"
import {
  columnFilteringFeature,
  columnResizingFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnSizingState,
  type ColumnVisibilityState,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import { ArrowDown, ArrowUp, MoreHorizontal } from "@/components/icon/lucide"
import { Icon } from "@/components/icon/Icon"
import { Button } from "@/components/sc/button"
import { Checkbox } from "@/components/sc/checkbox"
import { Delayed } from "@/components/sc/delayed"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/sc/dropdown-menu"
import { EmptyState } from "@/components/sc/empty-state"
import { PagePager } from "@/components/sc/pagination"
import { Skeleton } from "@/components/sc/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/sc/table"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/sc/tooltip"
import { ProgressRule } from "@/components/ink/ProgressRule"
import { PHONE_STEP, VIRTUAL_FROM, rangeText, readTablePrefs, tablePrefsKey, type TablePrefs } from "@/components/sc/data-rules"
import { cn } from "@/lib/utils"

/** The features every kit table registers (stable, module scope). */
export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  columnFilteringFeature,
  globalFilteringFeature,
  rowSelectionFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  columnResizingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
  filterFns: { includesString: filterFn_includesString },
})
export type DataTableFeatures = typeof dataTableFeatures
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataColumn<T extends RowData> = ColumnDef<DataTableFeatures, T, any>
/** createColumnHelper bound to the kit's features: `const col = dataColumns<User>()`. */
export function dataColumns<T extends RowData>() {
  return createColumnHelper<DataTableFeatures, T>()
}

/** A table needs at least this much room; below it the rows become a list. */
const LIST_BELOW = 640
/**
 * True when the table's own column is too narrow for it. The window's width is
 * not enough: a docked panel (Inbox, Ask) or a tablet's sidebar leaves a narrow
 * column in a wide window, and the last columns were cut off out of reach.
 * `resized`: the person set column widths, so a wider table is their choice.
 */
function useNarrow(resized: boolean): [boolean, (el: HTMLElement | null) => void] {
  const [el, setEl] = React.useState<HTMLElement | null>(null)
  const [narrow, setNarrow] = React.useState(() => typeof window !== "undefined" && window.innerWidth < LIST_BELOW)
  const need = React.useRef(LIST_BELOW)
  React.useLayoutEffect(() => {
    if (!el) return
    const measure = () => {
      const room = el.clientWidth
      if (!room) return
      const table = el.querySelector<HTMLElement>("[data-slot='data-table-scroller'] table")
      if (table && !resized && table.offsetWidth > room + 1) need.current = Math.max(LIST_BELOW, table.offsetWidth)
      setNarrow(room < need.current)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const table = el.querySelector("[data-slot='data-table-scroller'] table")
    if (table) ro.observe(table)
    return () => ro.disconnect()
  }, [el, narrow, resized])
  return [narrow, setEl]
}

function usePrefs(id: string): [TablePrefs, (next: Partial<TablePrefs>) => void] {
  const [prefs, setPrefs] = React.useState<TablePrefs>(() => {
    try {
      return readTablePrefs(localStorage.getItem(tablePrefsKey(id)))
    } catch {
      return readTablePrefs(null)
    }
  })
  const update = React.useCallback(
    (next: Partial<TablePrefs>) =>
      setPrefs((old) => {
        const merged = { ...old, ...next }
        try {
          localStorage.setItem(tablePrefsKey(id), JSON.stringify(merged))
        } catch {
          /* storage off: the choice holds for this visit */
        }
        return merged
      }),
    [id]
  )
  return [prefs, update]
}

export interface DataTableProps<T extends RowData> {
  /** Remembers column visibility and density under nexora:table:<id>. */
  id: string
  /** Accessible name of the table ("Members"). */
  label: string
  columns: DataColumn<T>[]
  data: readonly T[]
  getRowId: (row: T) => string
  /** The column whose value names a row (checkbox labels, the phone title). Default: the first column. */
  titleColumn?: string
  /** Two columns shown as the meta line on phones. */
  phoneMeta?: string[]
  /** A column drawn before the title on phones (a status glyph). */
  phoneLead?: string
  /** Right-aligned, tabular columns. */
  numeric?: string[]
  /** Columns cut with "…" and a tooltip carrying the full text. */
  truncate?: string[]
  /** The filter text; the page keeps it (in the URL). */
  filter?: string
  onFilterChange?: (value: string) => void
  selectable?: boolean
  /** Rows per page; leave out to show every row (virtualised above 100). */
  pageSize?: number
  pageSizes?: number[]
  /** Menu items for a row's "⋯" menu. */
  rowActions?: (row: T) => React.ReactNode
  /** Enter on the cursor row, or a click on its title. */
  onOpen?: (row: T) => void
  /** Buttons in the bulk bar; gets the selected ids. */
  bulkActions?: (ids: string[], clear: () => void) => React.ReactNode
  onExport?: (ids: string[] | null) => void
  loading?: boolean
  /** New data is on its way: old rows stay at half strength. */
  stale?: boolean
  error?: string | null
  onRetry?: () => void
  /** What lives here on first use (an EmptyState). */
  empty?: React.ReactNode
  /** Replaces "n rows" in the table's own bar (a page that loads in pages names its real total). */
  count?: React.ReactNode
  /** The page's own controls in the table's bar, before View (e.g. Sort). */
  tools?: React.ReactNode
  /** Height of the scroller when virtualised. Default 560px. */
  height?: number
  className?: string
}

export function DataTable<T extends RowData>({
  id,
  label,
  columns: userColumns,
  data,
  getRowId,
  titleColumn,
  phoneMeta = [],
  numeric = [],
  truncate = [],
  filter = "",
  onFilterChange,
  selectable = false,
  pageSize,
  pageSizes = [25, 50, 100],
  rowActions,
  onOpen,
  bulkActions,
  onExport,
  loading = false,
  stale = false,
  error = null,
  onRetry,
  empty,
  height = 560,
  className, count, tools, phoneLead,
}: DataTableProps<T>) {
  // Phones draw no virtual rows: a long list grows by PHONE_STEP with "Show more" instead.
  const [phoneShown, setPhoneShown] = React.useState(PHONE_STEP)
  const [prefs, setPrefs] = usePrefs(id)
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})
  const [columnSizing, setColumnSizing] = React.useState<ColumnSizingState>({})
  const [narrow, rootRef] = useNarrow(Object.keys(columnSizing).length > 0)
  const [pagination, setPagination] = React.useState<PaginationState>({ pageIndex: 0, pageSize: pageSize ?? 0 })
  const [cursor, setCursor] = React.useState(-1)
  const [copied, setCopied] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  const columnVisibility = React.useMemo<ColumnVisibilityState>(
    () => Object.fromEntries(prefs.hidden.map((c) => [c, false])),
    [prefs.hidden]
  )
  const titleId = titleColumn ?? userColumns[0]?.id ?? (userColumns[0] as { accessorKey?: string })?.accessorKey ?? ""

  const columns = React.useMemo<DataColumn<T>[]>(() => {
    const out: DataColumn<T>[] = []
    if (selectable) {
      out.push({
        id: "_select",
        size: 44,
        enableSorting: false,
        enableHiding: false,
        enableResizing: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all rows on this page"
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${String(row.getValue(titleId) ?? row.id)}`}
            checked={row.getIsSelected()}
            onClick={(e) => {
              // The handler reads Shift from the click for ranges; it toggles the row itself.
              e.preventDefault()
              row.getToggleSelectedHandler()(e)
            }}
          />
        ),
      })
    }
    out.push(...userColumns)
    if (rowActions) {
      out.push({
        id: "_actions",
        size: 52,
        enableSorting: false,
        enableHiding: false,
        enableResizing: false,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${String(row.getValue(titleId) ?? row.id)}`} />}
            >
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">{rowActions(row.original)}</DropdownMenuContent>
          </DropdownMenu>
        ),
      })
    }
    return out
  }, [userColumns, selectable, rowActions, titleId])

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: data as T[],
    getRowId: (row: T) => getRowId(row),
    state: {
      sorting,
      rowSelection,
      columnVisibility,
      columnSizing,
      globalFilter: filter,
      ...(pageSize ? { pagination } : {}),
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    onColumnSizingChange: setColumnSizing,
    onColumnVisibilityChange: (updater) => {
      const next = typeof updater === "function" ? updater(columnVisibility) : updater
      setPrefs({ hidden: Object.entries(next).filter(([, v]) => v === false).map(([k]) => k) })
    },
    onGlobalFilterChange: (v) => onFilterChange?.(String(typeof v === "function" ? v(filter) : v ?? "")),
    onPaginationChange: setPagination,
    manualPagination: !pageSize,
    globalFilterFn: "includesString",
    columnResizeMode: "onChange",
    enableRowRangeSelection: true,
  })

  const rows = table.getRowModel().rows
  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k])
  const total = table.getFilteredRowModel().rows.length
  const virtual = !pageSize && rows.length > VIRTUAL_FROM && !narrow
  const compact = prefs.density === "compact"
  const rowH = compact ? 36 : 44

  const virtualizer = useVirtualizer({
    count: virtual ? rows.length : 0,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowH,
    getItemKey: (i) => rows[i]?.id ?? i,
    overscan: 8,
  })

  const clear = React.useCallback(() => setRowSelection({}), [])
  const visibleLeaf = table.getVisibleLeafColumns()

  const rowText = (row: Row<DataTableFeatures, T>) =>
    row
      .getVisibleCells()
      .filter((c) => !c.column.id.startsWith("_"))
      .map((c) => String(c.getValue() ?? ""))
      .join("\t")

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) {
      if (e.key === "Escape" && selectedIds.length) clear()
      return
    }
    const max = rows.length - 1
    const move = (to: number) => {
      const next = Math.max(0, Math.min(max, to))
      setCursor(next)
      if (virtual) virtualizer.scrollToIndex(next)
      else scrollRef.current?.querySelector<HTMLElement>(`[data-row-index="${next}"]`)?.scrollIntoView({ block: "nearest" })
    }
    if (e.key === "j" || e.key === "ArrowDown") move(cursor + 1)
    else if (e.key === "k" || e.key === "ArrowUp") move(cursor - 1)
    else if (e.key === "Home") move(0)
    else if (e.key === "End") move(max)
    else if (e.key === "Enter" && cursor >= 0 && onOpen) onOpen(rows[cursor].original)
    else if (e.key === "x" && cursor >= 0 && selectable) rows[cursor].toggleSelected()
    else if (e.key === "Escape" && selectedIds.length) clear()
    else if ((e.key === "c" || e.key === "C") && (e.metaKey || e.ctrlKey) && cursor >= 0 && !window.getSelection()?.toString()) {
      void navigator.clipboard?.writeText(rowText(rows[cursor])).then(() => setCopied(true))
    } else return
    e.preventDefault()
  }

  React.useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(t)
  }, [copied])

  const cellNumeric = (colId: string) => numeric.includes(colId)

  const renderCellBody = (colId: string, node: React.ReactNode, value: unknown) =>
    truncate.includes(colId) && value != null && String(value).length > 0 ? (
      <Tooltip>
        <TooltipTrigger render={<span data-slot="data-table-truncate" tabIndex={-1} />}>{node}</TooltipTrigger>
        <TooltipContent>{String(value)}</TooltipContent>
      </Tooltip>
    ) : (
      node
    )

  const renderRow = (row: Row<DataTableFeatures, T>, index: number, style?: React.CSSProperties, measure?: (el: Element | null) => void) => (
    <TableRow
      key={row.id}
      ref={measure}
      data-index={index}
      data-row-index={index}
      data-state={row.getIsSelected() ? "selected" : undefined}
      data-cursor={index === cursor || undefined}
      style={style}
      onPointerDown={() => setCursor(index)}
    >
      {row.getVisibleCells().map((cell) => {
        const colId = cell.column.id
        const node = <table.FlexRender cell={cell} />
        const isTitle = colId === titleId
        return (
          <TableCell
            key={cell.id}
            numeric={cellNumeric(colId)}
            data-col={colId}
            data-title={isTitle || undefined}
            style={{ width: cell.column.getSize() }}
          >
            {isTitle && onOpen ? (
              <button type="button" data-slot="data-table-open" onClick={() => onOpen(row.original)}>
                {renderCellBody(colId, node, cell.getValue())}
              </button>
            ) : (
              renderCellBody(colId, node, cell.getValue())
            )}
          </TableCell>
        )
      })}
    </TableRow>
  )

  const colCount = visibleLeaf.length
  const bodyState = error ? (
    <TableRow data-slot="data-table-state">
      <TableCell colSpan={colCount}>
        <span data-slot="data-table-error" role="alert">
          {error}
          {onRetry && (
            <Button variant="link" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
        </span>
      </TableCell>
    </TableRow>
  ) : null

  const firstUse = !loading && !error && data.length === 0
  const noResults = !loading && !error && data.length > 0 && total === 0

  const toolbar = (
    <div data-slot="data-table-toolbar">
      <span data-slot="data-table-count" className="t-num">
        {count ?? (filter ? `${total.toLocaleString("en-IN")} of ${data.length.toLocaleString("en-IN")}` : `${data.length.toLocaleString("en-IN")} rows`)}
      </span>
      {tools}
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>View</DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Columns</DropdownMenuLabel>
            {table
              .getAllLeafColumns()
              .filter((c) => c.getCanHide())
              .map((c) => (
                <DropdownMenuCheckboxItem key={c.id} checked={c.getIsVisible()} onCheckedChange={(v) => c.toggleVisibility(!!v)}>
                  {typeof c.columnDef.header === "string" ? c.columnDef.header : c.id}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Density</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={prefs.density} onValueChange={(v) => setPrefs({ density: v === "compact" ? "compact" : "comfortable" })}>
              <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {onExport && (
        <Button variant="ghost" size="sm" onClick={() => onExport(selectedIds.length ? selectedIds : null)}>
          Export CSV
        </Button>
      )}
    </div>
  )

  const bulk =
    selectable && selectedIds.length > 0 ? (
      <div data-slot="data-table-bulk" role="toolbar" aria-label="Bulk actions">
        <span className="t-num">{selectedIds.length.toLocaleString("en-IN")} selected</span>
        {table.getIsAllPageRowsSelected() && !table.getIsAllRowsSelected() && total > rows.length && (
          <Button variant="link" size="sm" onClick={() => table.toggleAllRowsSelected(true)}>
            Select all {total.toLocaleString("en-IN")}
          </Button>
        )}
        {bulkActions?.(selectedIds, clear)}
        <Button variant="ghost" size="sm" onClick={clear}>
          Clear
        </Button>
      </div>
    ) : null

  const pager = pageSize ? (
    <PagePager
      pageIndex={pagination.pageIndex}
      pageSize={pagination.pageSize}
      total={total}
      pageSizes={pageSizes}
      onPageChange={(i) => table.setPageIndex(i)}
      onPageSizeChange={(s) => table.setPageSize(s)}
    />
  ) : null

  if (narrow) {
    return (
      <div ref={rootRef} data-slot="data-table" data-phone="" className={cn("flex flex-col", className)}>
        {toolbar}
        {loading && !data.length ? (
          <Delayed loading fallback={<SkeletonRows count={8} cols={1} />} />
        ) : firstUse ? (
          empty ?? <EmptyState title="Nothing here yet" as="h3" />
        ) : noResults ? (
          <EmptyState kind="no-results" query={filter} onClear={() => onFilterChange?.("")} as="h3" />
        ) : (
          <ul data-slot="data-table-list" aria-label={label} data-stale={stale || undefined}>
            {error && <li data-slot="data-table-error" role="alert">{error}</li>}
            {(pageSize ? rows : rows.slice(0, phoneShown)).map((row) => {
              const cells = Object.fromEntries(row.getAllCells().map((c) => [c.column.id, c]))
              const title = cells[titleId]
              return (
                <li key={row.id} data-slot="data-table-list-row" data-state={row.getIsSelected() ? "selected" : undefined}>
                  {selectable && cells._select && <table.FlexRender cell={cells._select} />}
                  {phoneLead && cells[phoneLead] && (
                    <span data-slot="data-table-list-lead">
                      <table.FlexRender cell={cells[phoneLead]} />
                    </span>
                  )}
                  <div data-slot="data-table-list-text">
                    <span data-slot="data-table-list-title">
                      {title && (onOpen ? (
                        <button type="button" data-slot="data-table-open" onClick={() => onOpen(row.original)}>
                          <table.FlexRender cell={title} />
                        </button>
                      ) : (
                        <table.FlexRender cell={title} />
                      ))}
                    </span>
                    {phoneMeta.length > 0 && (
                      <span data-slot="data-table-list-meta">
                        {phoneMeta.filter((m) => cells[m]).map((m, i) => (
                          <React.Fragment key={m}>
                            {i > 0 && " · "}
                            <table.FlexRender cell={cells[m]} />
                          </React.Fragment>
                        ))}
                      </span>
                    )}
                  </div>
                  {cells._actions && <table.FlexRender cell={cells._actions} />}
                </li>
              )
            })}
          </ul>
        )}
        {!pageSize && rows.length > phoneShown && (
          <div data-slot="data-table-more">
            <span>{rangeText(0, phoneShown, rows.length)}</span>
            <Button variant="secondary" onClick={() => setPhoneShown((n) => n + PHONE_STEP)}>
              Show more
            </Button>
          </div>
        )}
        {bulk}
        {pager}
      </div>
    )
  }

  const items = virtual ? virtualizer.getVirtualItems() : []
  const padTop = virtual && items.length ? items[0].start : 0
  const padBottom = virtual && items.length ? virtualizer.getTotalSize() - items[items.length - 1].end : 0

  return (
    <div ref={rootRef} data-slot="data-table" data-density={prefs.density} className={cn("flex flex-col", className)}>
      {toolbar}
      <div
        ref={scrollRef}
        data-slot="data-table-scroller"
        data-virtual={virtual || undefined}
        data-scroll="panel"
        tabIndex={0}
        aria-label={`${label}. j and k move, Enter opens${selectable ? ", x selects" : ""}.`}
        style={virtual ? { maxBlockSize: height } : undefined}
        onKeyDown={onKeyDown}
      >
        <Table aria-label={label} aria-rowcount={virtual ? rows.length + 1 : undefined} density={prefs.density}>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const col = header.column
                  const sorted = col.getIsSorted()
                  const canSort = col.getCanSort()
                  const content = header.isPlaceholder ? null : <table.FlexRender header={header} />
                  return (
                    <TableHead
                      key={header.id}
                      scope="col"
                      numeric={cellNumeric(col.id)}
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : canSort ? "none" : undefined}
                      style={{ width: header.getSize() }}
                    >
                      {canSort ? (
                        <button type="button" data-slot="data-table-sort" onClick={col.getToggleSortingHandler()}>
                          {content}
                          {sorted && <Icon icon={sorted === "asc" ? ArrowUp : ArrowDown} size={16} aria-hidden="true" />}
                        </button>
                      ) : (
                        content
                      )}
                      {col.getCanResize() && (
                        <span
                          data-slot="data-table-resize"
                          data-resizing={col.getIsResizing() || undefined}
                          aria-hidden="true"
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                          onDoubleClick={() => col.resetSize()}
                        />
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
            {stale && (
              <tr data-slot="data-table-stale-rule" aria-hidden="true">
                <th colSpan={colCount}>
                  <ProgressRule indeterminate label="Updating" />
                </th>
              </tr>
            )}
          </TableHeader>
          <TableBody data-stale={stale || undefined}>
            {bodyState}
            {loading && !data.length ? (
              <Delayed
                loading
                fallback={Array.from({ length: 8 }, (_, i) => (
                  <TableRow key={i} data-slot="data-table-skeleton-row">
                    {visibleLeaf.map((c) => (
                      <TableCell key={c.id}>
                        <Skeleton className="kit-skel-line" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              />
            ) : firstUse ? (
              <TableRow data-slot="data-table-state">
                <TableCell colSpan={colCount}>{empty ?? <EmptyState title="Nothing here yet" as="h3" />}</TableCell>
              </TableRow>
            ) : noResults ? (
              <TableRow data-slot="data-table-state">
                <TableCell colSpan={colCount}>
                  <EmptyState kind="no-results" query={filter} onClear={() => onFilterChange?.("")} as="h3" />
                </TableCell>
              </TableRow>
            ) : virtual ? (
              <>
                {padTop > 0 && (
                  <tr aria-hidden="true" data-slot="data-table-pad">
                    <td colSpan={colCount} style={{ height: padTop }} />
                  </tr>
                )}
                {items.map((vi) => renderRow(rows[vi.index], vi.index, undefined, virtualizer.measureElement))}
                {padBottom > 0 && (
                  <tr aria-hidden="true" data-slot="data-table-pad">
                    <td colSpan={colCount} style={{ height: padBottom }} />
                  </tr>
                )}
              </>
            ) : (
              rows.map((row, i) => renderRow(row, i))
            )}
          </TableBody>
        </Table>
      </div>
      {bulk}
      {pager}
      <span className="sr-only" aria-live="polite">
        {selectable && selectedIds.length ? `${selectedIds.length} selected` : ""}
        {copied ? " Row copied" : ""}
      </span>
    </div>
  )
}

function SkeletonRows({ count, cols }: { count: number; cols: number }) {
  return (
    <div data-slot="data-table-skeleton" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} data-slot="data-table-skeleton-line">
          {Array.from({ length: cols }, (_, j) => (
            <Skeleton key={j} className="kit-skel-line" />
          ))}
        </div>
      ))}
    </div>
  )
}
