import { useEffect, useState } from 'react'
import { SCHOOLS, type SchoolId, type Standing } from '../schools'

export function SchoolPicker({ value, onPick }: { value: SchoolId | null; onPick: (id: SchoolId) => void }) {
  return (
    <fieldset className="schools">
      <legend>Your school</legend>
      {SCHOOLS.map((s) => (
        <label key={s.id} className={value === s.id ? 'on' : ''}>
          <input type="radio" name="school" checked={value === s.id} onChange={() => onPick(s.id)} />
          {s.name}
        </label>
      ))}
      {!value && <p>Pick one so your run counts in the Campus Battle.</p>}
    </fieldset>
  )
}

export function Leaderboard({ mine }: { mine: SchoolId | null }) {
  const [rows, setRows] = useState<Standing[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let live = true
    const load = () => fetch('/api/leaderboard')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { schools: Standing[] }) => {
        if (!Array.isArray(d.schools)) throw new Error('bad response')
        if (live) { setRows(d.schools); setFailed(false) }
      })
      .catch(() => { if (live) setFailed(true) })
    void load()
    const id = window.setInterval(load, 60_000)
    return () => { live = false; window.clearInterval(id) }
  }, [])

  return (
    <section className="board" aria-labelledby="board-title">
      <h2 id="board-title">Campus Battle</h2>
      {rows ? (
        <table>
          <thead><tr><th scope="col">School</th><th scope="col">Runs</th><th scope="col">Survival rate</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={r.id === mine ? 'mine' : ''}>
                <th scope="row">{r.name}</th>
                <td>{r.runs.toLocaleString('en-CA')}</td>
                <td>{r.rate === null ? '–' : <>{r.rate}% <small>{r.survived} of {r.finished}</small></>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p role="status">{failed ? 'Leaderboard unavailable right now.' : 'Loading…'}</p>
      )}
      <p className="note">Survival rate = finished runs that reached day 60. Schools are self-selected. Not affiliated with any school.</p>
    </section>
  )
}
