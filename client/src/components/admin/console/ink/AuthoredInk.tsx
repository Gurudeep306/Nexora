/*
  Admin → Authored problems under Nexora Ink (docs/redesign/06 §F7): the
  coding problems we write ourselves. New problem (the page's one primary)
  makes a draft and opens the editor at /admin/problems/<id>. The table:
  title · status (Draft / Checking / Live, with a dot) · tests · "5 of 5
  languages pass" · last edit · author. A problem goes live only when every
  solution passes every test (src/authoring.js); the list only reports it.
  Words in ./authored.ts (tested).
*/
import { PageLoading } from '@/components/page/Loading'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Code } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { countsText, ordered, passText, statusOf, testsText, type Authored, type Tone } from './authored'
import './authored-ink.css'

const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function Dot({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className="aup-status" data-tone={tone}>
      <span className="aup-dot" aria-hidden="true" />
      <span>{children}</span>
    </span>
  )
}

export function AuthoredInk() {
  const navigate = useNavigate()
  const { data, error, refetch } = useApi(() => api.get<{ problems: Authored[] }>('/api/authoring'), [])
  const [making, setMaking] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)

  const make = async () => {
    setMaking(true)
    setFailed(null)
    try {
      const r = await api.post<{ problem: { id: number } }>('/api/authoring', { data: {} })
      navigate(`/admin/problems/${r.problem.id}`)
    } catch (e) {
      setFailed(e instanceof ApiError ? e.message : "Couldn't make the draft. Try again.")
      setMaking(false)
    }
  }
  const newButton = (
    <Button onClick={() => void make()} disabled={making}>
      {making ? 'Making the draft…' : 'New problem'}
    </Button>
  )
  const list = ordered(data?.problems ?? [])

  return (
    <div className="aup">
      <div className="aup-head">
        <p className="aup-sub">{data && list.length ? countsText(list) : 'Statement, tests, a checker, an editorial and solutions in five languages.'}</p>
        {newButton}
      </div>
      {failed && (
        <p className="aup-error" role="alert">
          {failed}
        </p>
      )}
      {error && !data ? (
        <div className="aup-failed" role="alert">
          <p>Authored problems couldn't load.</p>
          <Button variant="outline" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : !data ? (
        <PageLoading label="Loading authored problems" />
      ) : list.length === 0 ? (
        <div className="aup-empty aci-card">
          <Icon icon={Code} size={20} />
          <p>No authored problems yet.</p>
          <p className="aup-quiet">Write a statement, tests and solutions in five languages; it goes live only when every solution passes every test.</p>
        </div>
      ) : (
        <div className="aci-card aci-tablecard">
          <table className="aup-table">
            <thead>
              <tr>
                <th scope="col">Problem</th>
                <th scope="col" className="aup-c-status">
                  Status
                </th>
                <th scope="col" className="aup-c-tests aup-wide">
                  Tests
                </th>
                <th scope="col" className="aup-c-pass">
                  Solutions
                </th>
                <th scope="col" className="aup-c-edit aup-wide">
                  Last edit
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => {
                const st = statusOf(p)
                const pass = passText(p)
                return (
                  <tr key={p.id}>
                    <th scope="row">
                      <button type="button" className="aup-open" onClick={() => navigate(`/admin/problems/${p.id}`)}>
                        {p.title}
                      </button>
                      <span className="aup-meta aup-block">#{p.id}</span>
                    </th>
                    <td className="aup-c-status">
                      <Dot tone={st.tone}>{st.text}</Dot>
                    </td>
                    <td className="aup-c-tests aup-wide tnum">{testsText(p.tests)}</td>
                    <td className="aup-c-pass">
                      <Dot tone={pass.tone}>{pass.text}</Dot>
                    </td>
                    <td className="aup-c-edit aup-wide">
                      {day(p.updatedAt)}
                      <span className="aup-meta aup-block">@{p.updatedBy}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
