/*
  Leaderboard under Nexora Ink (docs/redesign/04-practice-gate.md §3.13): a
  calm ranking by GATE marks, or by the most active days over 90 days. The
  rule (the server's minimum answers) is in the caption and under the
  table; your row is pinned when it is off the list or not yet eligible.
  Data: GET /api/gate/leaderboard?period=&board=&scope= (src/gate/leaderboard.js).
*/
import { PageLoading } from '@/components/page/Loading'
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/sc/button";
import { Segmented } from "@/components/sc/segmented";
import { ErrorRow } from "@/components/page/ErrorRow";
import { useAuth } from "@/context/AuthContext";
import { useApi } from "@/hooks/useApi";
import {
  GATE_ROUTES,
  gateApi,
  type LeaderboardResponse,
  type LeaderboardRow,
} from "@/gate/api";
import { PersonAvatar } from "@/components/sc/avatar";
import { Icon } from "@/components/icon/Icon";
import { Medal, Trophy } from "@/components/icon/lucide";
import { GateFrame } from "@/gate/ink/GateFrame";
import "./leaderboard-ink.css";

type Board = "marks" | "consistent";
type Period = "week" | "month" | "all";
type Scope = "everyone" | "friends" | "college";
const PERIOD_WORDS: Record<Period, string> = {
  week: "this week",
  month: "this month",
  all: "so far",
};
const score = (n: number) =>
  (Math.round(n * 100) / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

function Who({
  row,
  me,
}: {
  row: Pick<LeaderboardRow, "username" | "displayName" | "avatar">;
  me?: boolean;
}) {
  const name = row.displayName || row.username;
  return (
    <span className="lbi-who">
      <PersonAvatar
        name={name}
        src={row.avatar}
        id={row.username}
        size="sm"
        decorative
      />
      {me ? (
        <span>You</span>
      ) : (
        <Link
          to={`/u/${encodeURIComponent(row.username)}`}
          className="lbi-name"
        >
          {name}
        </Link>
      )}
    </span>
  );
}

const PLACE = ["First", "Second", "Third"];

/** The top three as cards, first in the middle on wide screens. */
function Podium({
  rows,
  board,
  me,
}: {
  rows: LeaderboardRow[];
  board: Board;
  me?: string;
}) {
  return (
    <ol className="lbi-podium" aria-label="Top three">
      {rows.map((r, i) => {
        const name = r.displayName || r.username;
        const mine = r.username === me;
        return (
          <li
            key={r.username}
            className="lbi-step"
            data-place={i + 1}
            aria-current={mine ? "true" : undefined}
          >
            <span className="lbi-place">
              <Icon icon={i === 0 ? Trophy : Medal} size={16} />
              {PLACE[i]}
            </span>
            <PersonAvatar
              name={name}
              src={r.avatar}
              id={r.username}
              size={i === 0 ? "xl" : "lg"}
              decorative
            />
            {mine ? (
              <span className="lbi-step-name">You</span>
            ) : (
              <Link
                to={`/u/${encodeURIComponent(r.username)}`}
                className="lbi-name lbi-step-name"
              >
                {name}
              </Link>
            )}
            <span className="lbi-step-score">
              {board === "consistent"
                ? `${r.activeDays ?? 0} active days`
                : `${score(r.score)} marks`}
            </span>
            <span className="lbi-step-meta">
              {r.attempted} answered · {Math.round(r.accuracy)}% right
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Where you stand on this board, above everything else. */
function Standing({
  you,
  board,
  total,
}: {
  you: NonNullable<LeaderboardResponse["you"]>;
  board: Board;
  total: number;
}) {
  const main =
    board === "consistent" ? `${you.activeDays ?? 0}` : score(you.score);
  return (
    <section className="lbi-standing" aria-label="Your standing">
      <div className="lbi-standing-rank">
        <span className="lbi-standing-label">Your rank</span>
        <span className="lbi-standing-value">
          {you.rank != null ? `#${you.rank.toLocaleString("en-IN")}` : "–"}
        </span>
        {you.rank != null && total > 0 && (
          <span className="lbi-standing-note">
            of {total.toLocaleString("en-IN")}
          </span>
        )}
      </div>
      <dl className="lbi-standing-facts">
        <div>
          <dt>{board === "consistent" ? "Active days" : "Marks"}</dt>
          <dd>{main}</dd>
        </div>
        <div>
          <dt>Answered</dt>
          <dd>{you.attempted}</dd>
        </div>
        <div>
          <dt>Right</dt>
          <dd>{you.attempted ? `${Math.round(you.accuracy)}%` : "–"}</dd>
        </div>
      </dl>
      {!you.eligible && you.needed != null && (
        <p className="lbi-standing-need">
          {you.needed} more graded {you.needed === 1 ? "answer" : "answers"} and
          you appear on this board.
        </p>
      )}
    </section>
  );
}

export default function GateLeaderboardInk() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const board: Board =
    params.get("board") === "consistent" ? "consistent" : "marks";
  const p = params.get("period");
  const period: Period = p === "month" || p === "all" ? p : "week";
  const s = params.get("scope");
  const scope: Scope = s === "friends" || s === "college" ? s : "everyone";
  const res = useApi(
    () => gateApi.leaderboard(period, { board, scope }),
    [period, board, scope],
    { cacheKey: `gate:lb:${board}:${period}:${scope}` },
  );
  const d = res.data;
  const set = (k: string, v: string, def: string) =>
    setParams(
      (prev) => {
        const n = new URLSearchParams(prev);
        if (v === def) n.delete(k);
        else n.set(k, v);
        return n;
      },
      { replace: true },
    );

  const min = d?.rule.minAnswers ?? 20;
  const rule =
    board === "consistent"
      ? `Ranked by days with a graded answer over the last ${d?.rule.days ?? 90} days. Members appear with at least ${min} graded answers in that time.`
      : `Ranked by GATE marks (negative marking included) ${PERIOD_WORDS[period]}. Members appear with at least ${min} graded answers ${period === "all" ? "in all" : PERIOD_WORDS[period]}.`;
  const rows = d?.rows ?? [];
  const you = d?.you;
  const youListed = !!you && rows.some((r) => r.username === user?.username);
  const podium = rows.length >= 3 ? rows.slice(0, 3) : [];
  const rest = podium.length ? rows.slice(3) : rows;

  return (
    <GateFrame
      title="Leaderboard"
      fact={
        d
          ? `${d.eligible.toLocaleString("en-IN")} ${d.eligible === 1 ? "member" : "members"} on this board.`
          : undefined
      }
    >
      <div className="lbi">
        <div className="lbi-tools">
          <Segmented
            label="Board"
            value={board}
            onValueChange={(v) => set("board", v, "marks")}
            options={[
              { value: "marks", label: "Marks" },
              { value: "consistent", label: "Most consistent (90 days)" },
            ]}
            size="sm"
          />
          {board === "marks" && (
            <Segmented
              label="Period"
              value={period}
              onValueChange={(v) => set("period", v, "week")}
              options={[
                { value: "week", label: "This week" },
                { value: "month", label: "This month" },
                { value: "all", label: "All time" },
              ]}
              size="sm"
            />
          )}
          <Segmented
            label="Who"
            value={scope}
            onValueChange={(v) => set("scope", v, "everyone")}
            options={[
              { value: "everyone", label: "Everyone" },
              { value: "friends", label: "Friends" },
              { value: "college", label: "My college" },
            ]}
            size="sm"
          />
        </div>
        {scope === "college" && d && d.collegeSet === false && (
          <p className="lbi-quiet">
            College boards start once profiles carry a college. Until then this
            board is empty.
          </p>
        )}
        {res.error && !d ? (
          <ErrorRow
            message="The leaderboard couldn't load."
            onRetry={res.refetch}
          />
        ) : !d ? (
          <PageLoading label="Loading the board" />
        ) : rows.length === 0 ? (
          <div className="lbi-empty">
            <p>
              No one has {min} graded answers{" "}
              {board === "consistent"
                ? "in the last 90 days"
                : PERIOD_WORDS[period]}{" "}
              yet.
              {board === "marks" && period === "week"
                ? " Answers from Monday count."
                : ""}
            </p>
            <Button variant="outline" render={<Link to={GATE_ROUTES.pyqs} />}>
              Practise
            </Button>
          </div>
        ) : (
          <>
            {you && <Standing you={you} board={board} total={d.eligible} />}
            {podium.length > 0 && (
              <Podium rows={podium} board={board} me={user?.username} />
            )}
            {(rest.length > 0 || (you && !youListed)) && (
              <div className="lbi-card">
                <table className="lbi-table">
                  <caption className="sr-only">{rule}</caption>
                  <thead>
                    <tr>
                      <th scope="col" className="lbi-num">
                        Rank
                      </th>
                      <th scope="col">Name</th>
                      <th scope="col" className="lbi-num">
                        {board === "consistent" ? "Active days" : "Marks"}
                      </th>
                      <th scope="col" className="lbi-num lbi-wide">
                        Answered
                      </th>
                      <th scope="col" className="lbi-num lbi-wide">
                        Right
                      </th>
                      {board === "marks" && (
                        <th scope="col" className="lbi-num lbi-wide">
                          Active days
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {rest.map((r) => {
                      const mine = r.username === user?.username;
                      return (
                        <tr
                          key={r.username}
                          aria-current={mine ? "true" : undefined}
                          className={mine ? "lbi-me" : undefined}
                        >
                          <td className="lbi-num">{r.rank}</td>
                          <td>
                            <Who row={r} me={mine} />
                          </td>
                          <td className="lbi-num lbi-main">
                            {board === "consistent"
                              ? (r.activeDays ?? 0)
                              : score(r.score)}
                          </td>
                          <td className="lbi-num lbi-wide">{r.attempted}</td>
                          <td className="lbi-num lbi-wide">
                            {Math.round(r.accuracy)}%
                          </td>
                          {board === "marks" && (
                            <td className="lbi-num lbi-wide">
                              {r.activeDays ?? "–"}
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                  {you && !youListed && (
                    <tfoot>
                      <tr className="lbi-me">
                        <td className="lbi-num">{you.rank ?? "–"}</td>
                        <td>
                          <Who
                            row={{
                              username: user?.username ?? "",
                              displayName: user?.username,
                            }}
                            me
                          />
                        </td>
                        <td className="lbi-num lbi-main">
                          {board === "consistent"
                            ? (you.activeDays ?? 0)
                            : score(you.score)}
                        </td>
                        <td className="lbi-num lbi-wide">{you.attempted}</td>
                        <td className="lbi-num lbi-wide">
                          {you.attempted ? `${Math.round(you.accuracy)}%` : "–"}
                        </td>
                        {board === "marks" && (
                          <td className="lbi-num lbi-wide">
                            {you.activeDays ?? "–"}
                          </td>
                        )}
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            )}
          </>
        )}
        <p className="lbi-quiet lbi-rule">{rule}</p>
      </div>
    </GateFrame>
  );
}
