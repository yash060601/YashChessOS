import { useState } from 'react'
import { supabase } from '../lib/supabase'

const LichessRefreshPanel = ({ students, onRefreshDone }) => {
  const [refreshing, setRefreshing] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0, log: [] })
  const [done, setDone] = useState(false)

  const refreshAll = async () => {
    const toRefresh = students.filter(s => s.lichess_username)
    if (toRefresh.length === 0) return
    setRefreshing(true)
    setDone(false)
    setProgress({ done: 0, total: toRefresh.length, log: [] })

    const log = []
    for (let i = 0; i < toRefresh.length; i++) {
      const s = toRefresh[i]
      try {
        const r = await fetch(`https://lichess.org/api/user/${s.lichess_username}`)
        if (r.ok) {
          const d = await r.json()
          const newRating = d?.perfs?.rapid?.rating || d?.perfs?.blitz?.rating || d?.perfs?.bullet?.rating || d?.perfs?.classical?.rating || 0
          if (newRating > 0) {
            await supabase.from('students').update({ rating: newRating }).eq('id', s.id)
            const delta = newRating - (s.rating || 0)
            log.push({ name: s.name, old: s.rating || 0, new: newRating, delta, ok: true })
          } else {
            log.push({ name: s.name, old: s.rating || 0, new: s.rating || 0, delta: 0, ok: false, reason: 'No rating found' })
          }
        } else {
          log.push({ name: s.name, old: s.rating || 0, new: s.rating || 0, delta: 0, ok: false, reason: 'Lichess API error' })
        }
      } catch {
        log.push({ name: s.name, old: s.rating || 0, new: s.rating || 0, delta: 0, ok: false, reason: 'Network error' })
      }
      setProgress({ done: i+1, total: toRefresh.length, log: [...log] })
      // Small delay to be respectful to Lichess API
      await new Promise(res => setTimeout(res, 300))
    }

    setRefreshing(false)
    setDone(true)
    onRefreshDone && onRefreshDone()
  }

  const pct = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">🔄 Lichess Rating Refresh</h2>
          <p className="text-slate-500 text-xs mt-1">{students.filter(s=>s.lichess_username).length} students with Lichess accounts</p>
        </div>
        <button
          onClick={refreshAll}
          disabled={refreshing || students.filter(s=>s.lichess_username).length === 0}
          className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center gap-2"
        >
          {refreshing ? '⏳ Refreshing...' : '🔄 Refresh All Ratings'}
        </button>
      </div>

      {refreshing && (
        <div className="mb-4">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Fetching from Lichess...</span>
            <span>{progress.done}/{progress.total}</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-indigo-500 h-2 rounded-full transition-all duration-300" style={{width:`${pct}%`}}></div>
          </div>
        </div>
      )}

      {progress.log.length > 0 && (
        <div className="space-y-1.5 max-h-60 overflow-y-auto">
          {progress.log.map((entry, i) => (
            <div key={i} className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${entry.ok ? 'bg-slate-800' : 'bg-red-500/10'}`}>
              <span className="font-medium text-white">{entry.name}</span>
              {entry.ok ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">{entry.old} →</span>
                  <span className="font-bold text-yellow-400">{entry.new}</span>
                  <span className={`font-bold ${entry.delta > 0 ? 'text-green-400' : entry.delta < 0 ? 'text-red-400' : 'text-slate-500'}`}>
                    {entry.delta > 0 ? `+${entry.delta}` : entry.delta === 0 ? '—' : entry.delta}
                  </span>
                </div>
              ) : (
                <span className="text-red-400 text-xs">{entry.reason}</span>
              )}
            </div>
          ))}
        </div>
      )}

      {done && progress.log.length > 0 && (
        <div className="mt-4 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3">
          <p className="text-green-400 text-sm font-semibold">
            ✓ Refresh complete — {progress.log.filter(l=>l.ok).length} updated, {progress.log.filter(l=>!l.ok).length} failed
          </p>
        </div>
      )}
    </div>
  )
}

export default LichessRefreshPanel
