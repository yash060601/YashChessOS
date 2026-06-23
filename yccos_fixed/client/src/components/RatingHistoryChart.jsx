import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

const RatingHistoryChart = ({ student }) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [manualRating, setManualRating] = useState('')
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0])

  const showMsg = (text, type='success') => { setMsg({text, type}); setTimeout(() => setMsg(null), 3000) }

  useEffect(() => { load() }, [student.id])

  const load = async () => {
    setLoading(true)
    const { data: rows } = await supabase
      .from('rating_history')
      .select('*')
      .eq('student_id', student.id)
      .order('recorded_at', { ascending: true })
    setData(rows?.map(r => ({
      date: r.recorded_at?.slice(0,10),
      rating: r.rating,
      id: r.id,
    })) || [])
    setLoading(false)
  }

  const syncFromLichess = async () => {
    if (!student.lichess_username) { showMsg('No Lichess username set', 'error'); return }
    setSaving(true)
    try {
      const res = await fetch(`https://lichess.org/api/user/${student.lichess_username}`)
      if (!res.ok) throw new Error('Lichess API failed')
      const d = await res.json()
      const rating = d?.perfs?.rapid?.rating || d?.perfs?.blitz?.rating || d?.perfs?.bullet?.rating || 0
      if (!rating) { showMsg('No rating found on Lichess', 'error'); setSaving(false); return }
      await supabase.from('rating_history').insert([{ student_id: student.id, rating, recorded_at: new Date().toISOString().split('T')[0] }])
      await supabase.from('students').update({ rating }).eq('id', student.id)
      showMsg(`Synced! Rating: ${rating}`)
      load()
    } catch (e) {
      showMsg('Failed to sync from Lichess', 'error')
    }
    setSaving(false)
  }

  const addManual = async () => {
    if (!manualRating) { showMsg('Enter rating', 'error'); return }
    setSaving(true)
    const { error } = await supabase.from('rating_history').insert([{
      student_id: student.id, rating: parseInt(manualRating), recorded_at: manualDate
    }])
    if (error) showMsg('Failed to save', 'error')
    else { showMsg('Rating snapshot saved ✓'); setManualRating(''); load() }
    setSaving(false)
  }

  const deleteEntry = async (id) => {
    await supabase.from('rating_history').delete().eq('id', id)
    load()
  }

  const ratingChange = data.length >= 2 ? data[data.length-1].rating - data[0].rating : 0

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black flex items-center gap-2">📈 Rating History</h2>
        {ratingChange !== 0 && (
          <span className={`text-sm font-bold px-3 py-1.5 rounded-full border ${ratingChange > 0 ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
            {ratingChange > 0 ? '▲' : '▼'} {Math.abs(ratingChange)} overall
          </span>
        )}
      </div>

      {msg && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium ${msg.type === 'error' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
          {msg.text}
        </div>
      )}

      {/* Chart */}
      {!loading && data.length >= 2 ? (
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#fff' }}
                labelStyle={{ color: '#94a3b8', fontSize: '11px' }}
              />
              <Line type="monotone" dataKey="rating" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6, fill: '#818cf8' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        !loading && <p className="text-center text-slate-600 text-sm py-6">Add at least 2 snapshots to see the chart.</p>
      )}

      {/* Sync + Manual Add */}
      <div className="flex gap-3 flex-wrap">
        <button onClick={syncFromLichess} disabled={saving}
          className="flex-1 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-500/30 transition-colors disabled:opacity-50">
          {saving ? 'Syncing...' : '⚡ Sync from Lichess'}
        </button>
      </div>

      <div className="flex gap-3">
        <input type="number" placeholder="Rating" value={manualRating} onChange={e => setManualRating(e.target.value)}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl p-3 text-white text-sm outline-none focus:border-indigo-500" />
        <input type="date" value={manualDate} onChange={e => setManualDate(e.target.value)}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl p-3 text-white text-sm outline-none focus:border-indigo-500" />
        <button onClick={addManual} disabled={saving}
          className="bg-slate-700 hover:bg-slate-600 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50">
          Add
        </button>
      </div>

      {/* History list */}
      {data.length > 0 && (
        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {[...data].reverse().map(d => (
            <div key={d.id} className="flex items-center justify-between text-sm px-3 py-2 rounded-lg bg-slate-800">
              <span className="text-slate-400">{d.date}</span>
              <span className="font-bold text-yellow-400">{d.rating}</span>
              <button onClick={() => deleteEntry(d.id)} className="text-slate-600 hover:text-red-400 text-xs transition-colors">✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default RatingHistoryChart
