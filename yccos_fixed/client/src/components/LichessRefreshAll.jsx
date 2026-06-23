import { useState } from 'react'
import { supabase } from '../lib/supabase'

const LichessRefreshAll = ({ students, onDone }) => {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(null)

  const refreshAll = async () => {
    const withLichess = students.filter(s => s.lichess_username)
    if (!withLichess.length) { setProgress({ done: 0, total: 0, msg: 'No students with Lichess usernames.' }); return }
    setLoading(true)
    let done = 0
    for (const student of withLichess) {
      setProgress({ done, total: withLichess.length, msg: `Fetching ${student.name}...` })
      try {
        const res = await fetch(`https://lichess.org/api/user/${student.lichess_username}`)
        if (res.ok) {
          const d = await res.json()
          const rating = d?.perfs?.rapid?.rating || d?.perfs?.blitz?.rating || d?.perfs?.bullet?.rating || 0
          if (rating > 0) {
            await supabase.from('students').update({ rating }).eq('id', student.id)
            // Also snapshot it
            await supabase.from('rating_history').insert([{
              student_id: student.id, rating, recorded_at: new Date().toISOString().split('T')[0]
            }]).then(() => {}) // ignore duplicate errors
          }
        }
      } catch (_) {}
      done++
      // Rate-limit: Lichess allows ~15 req/s, we stay safe
      await new Promise(r => setTimeout(r, 200))
    }
    setProgress({ done, total: withLichess.length, msg: `Done! Updated ${done} students.` })
    setLoading(false)
    onDone && onDone()
    setTimeout(() => setProgress(null), 4000)
  }

  return (
    <div>
      <button onClick={refreshAll} disabled={loading}
        className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-indigo-500/40 hover:text-indigo-400 rounded-xl px-4 py-2 text-slate-400 transition-all text-sm disabled:opacity-60 disabled:cursor-not-allowed">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={loading ? 'animate-spin' : ''}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>
        {loading ? 'Refreshing...' : 'Refresh All Ratings'}
      </button>
      {progress && (
        <div className="mt-2 text-xs text-slate-400">
          <div className="flex items-center justify-between mb-1">
            <span>{progress.msg}</span>
            <span>{progress.done}/{progress.total}</span>
          </div>
          {progress.total > 0 && (
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-1.5 rounded-full transition-all" style={{ width: `${(progress.done / progress.total) * 100}%` }} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default LichessRefreshAll
