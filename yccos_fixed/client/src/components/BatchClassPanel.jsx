// import { useState } from 'react'

// function BatchClassPanel() {

//   const [topic, setTopic] =
//     useState('')

//   return (

//     <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mb-8">

//       <h2 className="text-3xl font-black text-white mb-6">
//         Batch Attendance
//       </h2>

//       <select
//         className="w-full bg-slate-800 p-4 rounded-2xl text-white mb-4"
//       >
//         <option>
//           Select Batch
//         </option>
//       </select>

//       <input
//         value={topic}
//         onChange={(e) =>
//           setTopic(e.target.value)
//         }
//         placeholder="Topic Covered"
//         className="w-full bg-slate-800 p-4 rounded-2xl text-white mb-4"
//       />

//       <button
//         className="bg-green-500 px-6 py-3 rounded-2xl text-white font-bold"
//       >
//         Load Students
//       </button>

//     </div>

//   )
// }

// export default BatchClassPanel



import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function BatchClassPanel() {

  const [batches, setBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState('')
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  })
  const [sessions, setSessions] = useState([])   // grouped by date
  const [studentSummary, setStudentSummary] = useState([])
  const [loading, setLoading] = useState(false)
  const [view, setView] = useState('sessions')   // 'sessions' | 'report'

  useEffect(() => {
    loadBatches()
  }, [])

  const loadBatches = async () => {
    const { data } = await supabase
      .from('batches')
      .select('*')
      .order('batch_name')
    setBatches(data || [])
  }

  useEffect(() => {
    if (selectedBatch) loadHistory()
  }, [selectedBatch, month])

  const loadHistory = async () => {

    setLoading(true)

    const startDate = `${month}-01`
    // last day of month: trick — first of next month minus 1 day
    const [y, m] = month.split('-').map(Number)
    const endDate = new Date(y, m, 0).toISOString().split('T')[0]

    const { data, error } = await supabase
      .from('attendance')
      .select('*, students(id, name, lichess_username)')
      .eq('batch_id', selectedBatch)
      .gte('class_date', startDate)
      .lte('class_date', endDate)
      .order('class_date', { ascending: false })

    setLoading(false)

    if (error) {
      alert(error.message)
      return
    }

    // ── Group by date → sessions view ──────────────────────
    const grouped = {}
    data.forEach((rec) => {
      if (!grouped[rec.class_date]) {
        grouped[rec.class_date] = {
          date:    rec.class_date,
          topic:   rec.topic || '',
          records: [],
        }
      }
      grouped[rec.class_date].records.push(rec)
    })

    setSessions(
      Object.values(grouped).sort((a, b) =>
        b.date.localeCompare(a.date)
      )
    )

    // ── Per-student summary → report view ──────────────────
    const studentMap = {}
    data.forEach((rec) => {
      const sid = rec.students?.id || rec.student_id
      if (!studentMap[sid]) {
        studentMap[sid] = {
          id:       sid,
          name:     rec.students?.name || 'Unknown',
          lichess:  rec.students?.lichess_username || '',
          present:  0,
          absent:   0,
          late:     0,
          total:    0,
        }
      }
      studentMap[sid][rec.status]++
      studentMap[sid].total++
    })

    const summary = Object.values(studentMap).sort((a, b) =>
      b.present - a.present
    )
    setStudentSummary(summary)
  }

  // ── Helpers ──────────────────────────────────────────────

  const formatDate = (dateStr) =>
    new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    })

  const statusDot = (status) => {
    if (status === 'present') return 'text-green-400'
    if (status === 'absent')  return 'text-red-400'
    if (status === 'late')    return 'text-yellow-400'
    return 'text-slate-400'
  }

  const pct = (p, total) =>
    total === 0 ? 0 : Math.round((p / total) * 100)

  const pctColor = (p) => {
    if (p >= 80) return 'text-green-400'
    if (p >= 60) return 'text-yellow-400'
    return 'text-red-400'
  }

  // total stats for the month
  const totalClasses = sessions.length
  const allRecords   = sessions.flatMap((s) => s.records)
  const totalPresent = allRecords.filter((r) => r.status === 'present').length
  const totalAbsent  = allRecords.filter((r) => r.status === 'absent').length
  const totalLate    = allRecords.filter((r) => r.status === 'late').length

  const batchName =
    batches.find((b) => b.id === selectedBatch)?.batch_name || ''

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mb-8">

      <h2 className="text-3xl font-black text-white mb-2">
        Attendance History
      </h2>

      <p className="text-slate-400 text-sm mb-6">
        View class-by-class records or generate a monthly attendance report per student.
      </p>

      {/* Filters */}
      <div className="grid md:grid-cols-2 gap-4 mb-6">

        <select
          value={selectedBatch}
          onChange={(e) => setSelectedBatch(e.target.value)}
          className="bg-slate-800 border border-slate-700 p-4 rounded-2xl text-white"
        >
          <option value="">Select Batch</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.batch_name}
            </option>
          ))}
        </select>

        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="bg-slate-800 border border-slate-700 p-4 rounded-2xl text-white"
        />

      </div>

      {/* No batch selected */}
      {!selectedBatch && (
        <p className="text-slate-500 text-center py-10">
          Select a batch to view history.
        </p>
      )}

      {/* Loading */}
      {loading && selectedBatch && (
        <p className="text-slate-400 text-center py-10">Loading…</p>
      )}

      {/* Empty */}
      {!loading && selectedBatch && sessions.length === 0 && (
        <p className="text-slate-500 text-center py-10">
          No attendance recorded for{' '}
          <span className="text-white font-bold">{batchName}</span>{' '}
          in {month}. Mark attendance above first.
        </p>
      )}

      {!loading && selectedBatch && sessions.length > 0 && (
        <>

          {/* Monthly stats strip */}
          <div className="grid grid-cols-4 gap-3 mb-6">

            <div className="bg-slate-800 rounded-2xl p-4 text-center">
              <p className="text-white   text-2xl font-black">{totalClasses}</p>
              <p className="text-slate-400 text-sm">Classes</p>
            </div>

            <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4 text-center">
              <p className="text-green-400 text-2xl font-black">{totalPresent}</p>
              <p className="text-green-300 text-sm">Present</p>
            </div>

            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-center">
              <p className="text-red-400   text-2xl font-black">{totalAbsent}</p>
              <p className="text-red-300   text-sm">Absent</p>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 text-center">
              <p className="text-yellow-400 text-2xl font-black">{totalLate}</p>
              <p className="text-yellow-300 text-sm">Late</p>
            </div>

          </div>

          {/* Tab switcher */}
          <div className="flex gap-2 mb-6">

            <button
              onClick={() => setView('sessions')}
              className={`px-5 py-2 rounded-xl font-bold text-sm transition-colors ${
                view === 'sessions'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Class Log
            </button>

            <button
              onClick={() => setView('report')}
              className={`px-5 py-2 rounded-xl font-bold text-sm transition-colors ${
                view === 'report'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Monthly Report
            </button>

          </div>

          {/* ── CLASS LOG ─────────────────────────────────── */}
          {view === 'sessions' && (
            <div className="space-y-4">
              {sessions.map((session) => {

                const p = session.records.filter((r) => r.status === 'present').length
                const a = session.records.filter((r) => r.status === 'absent').length
                const l = session.records.filter((r) => r.status === 'late').length

                return (
                  <div
                    key={session.date}
                    className="bg-slate-800 border border-slate-700 rounded-2xl p-5"
                  >

                    <div className="flex items-center justify-between mb-3">

                      <div>
                        <p className="text-white font-bold">
                          {formatDate(session.date)}
                        </p>
                        {session.topic && (
                          <p className="text-slate-400 text-sm">
                            📚 {session.topic}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-3 text-sm font-bold">
                        <span className="text-green-400">{p}P</span>
                        <span className="text-red-400">{a}A</span>
                        <span className="text-yellow-400">{l}L</span>
                      </div>

                    </div>

                    <div className="flex flex-wrap gap-2">
                      {session.records.map((r) => (
                        <span
                          key={r.id}
                          className={`text-xs px-3 py-1 bg-slate-700 rounded-lg font-medium ${statusDot(r.status)}`}
                        >
                          {r.students?.name}
                        </span>
                      ))}
                    </div>

                  </div>
                )
              })}
            </div>
          )}

          {/* ── MONTHLY REPORT ────────────────────────────── */}
          {view === 'report' && (
            <div>

              <p className="text-slate-400 text-sm mb-4">
                {batchName} · {month} · {totalClasses} classes held
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">

                  <thead>
                    <tr className="text-slate-400 border-b border-slate-700">
                      <th className="text-left py-3 pr-4">Student</th>
                      <th className="text-center py-3 px-3">Present</th>
                      <th className="text-center py-3 px-3">Absent</th>
                      <th className="text-center py-3 px-3">Late</th>
                      <th className="text-center py-3 px-3">Total</th>
                      <th className="text-center py-3 px-3">Attendance %</th>
                    </tr>
                  </thead>

                  <tbody>
                    {studentSummary.map((s) => {
                      const attendance = pct(s.present + s.late, s.total)
                      return (
                        <tr
                          key={s.id}
                          className="border-b border-slate-800 hover:bg-slate-800/50"
                        >
                          <td className="py-3 pr-4">
                            <p className="text-white font-bold">{s.name}</p>
                            {s.lichess && (
                              <p className="text-slate-500 text-xs">{s.lichess}</p>
                            )}
                          </td>
                          <td className="text-center py-3 px-3 text-green-400 font-bold">{s.present}</td>
                          <td className="text-center py-3 px-3 text-red-400   font-bold">{s.absent}</td>
                          <td className="text-center py-3 px-3 text-yellow-400 font-bold">{s.late}</td>
                          <td className="text-center py-3 px-3 text-slate-300">{s.total}</td>
                          <td className="text-center py-3 px-3">
                            <span className={`font-black text-base ${pctColor(attendance)}`}>
                              {attendance}%
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>

                </table>
              </div>

              <p className="text-slate-600 text-xs mt-4">
                % = (Present + Late) ÷ Total classes marked
              </p>

            </div>
          )}

        </>
      )}

    </div>
  )
}

export default BatchClassPanel
