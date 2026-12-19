/*
  Nexora Ink chart frame (docs/redesign/01 §11.38, §13): a title, the value,
  the delta in words, the chart, and "Show as table", which draws the same
  numbers as a Table (the accessible alternative; research/10 §8.2). The chart
  itself is the page's (Recharts in greys, lib/chartTheme.ts in phase 2e).
*/
import { useId, useState, type ReactNode } from "react"
import { Button } from "@/components/sc/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/sc/table"
import { deltaText } from "@/components/sc/data-rules"
import { cn } from "@/lib/utils"

type ChartRow = Record<string, string | number>

function ChartFrame({
  title,
  value,
  delta,
  deltaUnit = "",
  goodWhen = "up",
  summary,
  table,
  children,
  as: Heading = "h3",
  className,
}: {
  title: string
  value?: ReactNode
  /** A change since the last period; shown as words ("Up 12"). */
  delta?: number
  deltaUnit?: string
  /** Which way is good, so the state colour means something; "none" keeps it grey. */
  goodWhen?: "up" | "down" | "none"
  /** One line for screen readers that says what the chart shows. */
  summary: string
  /** The same data for "Show as table": column keys in order, then rows. */
  table: { columns: { key: string; label: string; numeric?: boolean }[]; rows: ChartRow[] }
  children: ReactNode
  /** The title's heading level, to fit the page's outline. */
  as?: "h2" | "h3" | "h4"
  className?: string
}) {
  const [asTable, setAsTable] = useState(false)
  const id = useId()
  const d = delta == null ? null : deltaText(delta, deltaUnit)
  const tone = !d || goodWhen === "none" || d.trend === "flat" ? undefined : d.trend === goodWhen ? "ok" : "err"
  return (
    <section data-slot="chart-frame" aria-labelledby={id} className={cn(className)}>
      <header data-slot="chart-frame-head">
        <Heading id={id} data-slot="chart-frame-title">
          {title}
        </Heading>
        {value != null && <p data-slot="chart-frame-value">{value}</p>}
        {d && (
          <p data-slot="chart-frame-delta" data-tone={tone}>
            {d.text}
          </p>
        )}
        <Button variant="ghost" size="sm" aria-pressed={asTable} onClick={() => setAsTable((v) => !v)}>
          {asTable ? "Show as chart" : "Show as table"}
        </Button>
      </header>
      <p className="sr-only">{summary}</p>
      {asTable ? (
        <Table aria-label={title}>
          <TableHeader>
            <TableRow>
              {table.columns.map((c) => (
                <TableHead key={c.key} scope="col" numeric={c.numeric}>
                  {c.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {table.rows.map((r, i) => (
              <TableRow key={i}>
                {table.columns.map((c) => (
                  <TableCell key={c.key} numeric={c.numeric}>
                    {typeof r[c.key] === "number" ? (r[c.key] as number).toLocaleString("en-IN") : r[c.key]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        // inert: hidden from screen readers and out of the tab order (the table carries the numbers)
        <div data-slot="chart-frame-chart" inert>
          {children}
        </div>
      )}
    </section>
  )
}

export { ChartFrame }
export type { ChartRow }
