/*
  Home's activity grid (03 §B1): the last 12 weeks (8 on a phone), one square
  a day in four steps of ink on --surface-2. Drawn by react-activity-calendar
  (MIT, github.com/grubersjoe/react-activity-calendar); each square names its
  day for a pointer, and the same facts are in a table for screen readers.
*/
import { cloneElement } from "react";
import { ActivityCalendar } from "react-activity-calendar";
import { useViewport } from "@/components/shell/useViewport";
import { gridDays } from "./homeData";

const INK = [
  "var(--surface-2)",
  "color-mix(in oklab, var(--area-solid) 30%, var(--surface-2))",
  "color-mix(in oklab, var(--area-solid) 55%, var(--surface-2))",
  "color-mix(in oklab, var(--area-solid) 80%, var(--surface-2))",
  "var(--area-solid)",
];

function dayName(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function what(count: number): string {
  return count === 0
    ? "nothing"
    : `${count} ${count === 1 ? "thing" : "things"} done`;
}

export function WeekGrid({
  counts,
  now,
}: {
  counts: Map<string, number>;
  now: Date;
}) {
  const phone = useViewport() === "phone";
  const days = gridDays(counts, phone ? 8 : 12, now);
  return (
    <div className="home-grid">
      <div aria-hidden="true">
        <ActivityCalendar
          data={days}
          theme={{ light: INK, dark: INK }}
          blockSize={phone ? 14 : 13}
          blockMargin={4}
          blockRadius={2}
          fontSize={12}
          weekStart={1}
          showTotalCount={false}
          showColorLegend={false}
          showWeekdayLabels={false}
          labels={{
            months: [
              "Jan",
              "Feb",
              "Mar",
              "Apr",
              "May",
              "Jun",
              "Jul",
              "Aug",
              "Sep",
              "Oct",
              "Nov",
              "Dec",
            ],
          }}
          renderBlock={(block, a) =>
            cloneElement(
              block,
              {},
              <title>{`${dayName(a.date)}: ${what(a.count)}`}</title>,
            )
          }
        />
      </div>
      {/* A table ignores the 1px size of .sr-only and pushed phones sideways, so a box holds it. */}
      <div className="sr-only">
        <table>
          <caption>Activity, last {phone ? 8 : 12} weeks</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Problems solved and pages read</th>
            </tr>
          </thead>
          <tbody>
            {days
              .filter((d) => d.count > 0)
              .map((d) => (
                <tr key={d.date}>
                  <th scope="row">{dayName(d.date)}</th>
                  <td>{d.count}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
