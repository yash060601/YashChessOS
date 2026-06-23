import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const BatchAttendancePanel = () => {
  const [batches, setBatches] = useState([])
  const [students, setStudents] = useState([])
  const [selectedBatch, setSelectedBatch] = useState('')
  const [presentIds, setPresentIds] = useState([])
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState(null)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => { loadBatches() }, [])

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type })
    setTimeout(() => setMsg(null), 3000)
  }

  const loadBatches = async () => {
    const { data } = await supabase.from('batches').select('*').order('batch_name')
    setBatches(data || [])
  }

  const loadStudents = async (batchId) => {
    setSelectedBatch(batchId)
    setPresentIds([])
    if (!batchId) { setStudents([]); return }
    const { data } = await supabase.from('students').select('*').eq('batch_id', batchId).order('name')
    setStudents(data || [])
  }

  const toggle = (id) => {
    setPresentIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const markAll = () => setPresentIds(students.map(s => s.id))
  const clearAll = () => setPresentIds([])

  const saveAttendance = async () => {
    if (!selectedBatch) { showMsg('Select a batch first', 'error'); return }
    if (!date) { showMsg('Select a date', 'error'); return }
    setSaving(true)
    try {
      const records = students.map(s => ({
        student_id: s.id,
        batch_id: selectedBatch,
        date,
        present: presentIds.includes(s.id),
      }))
      const { error } = await supabase.from('attendance').upsert(records, { onConflict: 'student_id,date' })
      if (error) throw error
      showMsg(`Attendance saved for ${presentIds.length}/${students.length} students ✓`)
    } catch (err) {
      showMsg('Failed to save attendance', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <h2 className="text-xl font-black mb-4 flex items-center gap-2">
        <span>✅</span> Batch Attendance
      </h2>

      {msg && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium ${msg.type === 'error' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="text-slate-400 text-sm mb-1 block">Select Batch</label>
          <select
            value={selectedBatch}
            onChange={e => loadStudents(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white outline-none focus:border-indigo-500"
          >
            <option value="">— Choose Batch —</option>
            {batches.map(b => <option key={b.id} value={b.id}>{b.batch_name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-slate-400 text-sm mb-1 block">Class Date</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-white outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {students.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-slate-400 text-sm">{presentIds.length}/{students.length} present</p>
            <div className="flex gap-2">
              <button onClick={markAll} className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-3 py-1.5 rounded-lg hover:bg-green-500/30 transition-colors">Mark All Present</button>
              <button onClick={clearAll} className="text-xs bg-slate-700 text-slate-400 px-3 py-1.5 rounded-lg hover:bg-slate-600 transition-colors">Clear All</button>
            </div>
          </div>

          <div className="grid gap-2 mb-6">
            {students.map(s => {
              const isPresent = presentIds.includes(s.id)
              return (
                <button
                  key={s.id}
                  onClick={() => toggle(s.id)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all text-left
                    ${isPresent ? 'bg-green-500/15 border-green-500/30 text-green-300' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}
                >
                  <div>
                    <span className="font-semibold text-sm">{s.name}</span>
                    {s.lichess_username && <span className="text-xs ml-2 opacity-60">@{s.lichess_username}</span>}
                  </div>
                  <span className={`text-lg ${isPresent ? 'text-green-400' : 'text-slate-600'}`}>
                    {isPresent ? '✓' : '○'}
                  </span>
                </button>
              )
            })}
          </div>

          <button
            onClick={saveAttendance}
            disabled={saving}
            className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed py-3.5 rounded-xl font-bold transition-colors"
          >
            {saving ? 'Saving...' : `Save Attendance (${presentIds.length} present)`}
          </button>
        </>
      )}

      {selectedBatch && students.length === 0 && (
        <p className="text-center text-slate-500 py-8">No students in this batch yet.</p>
      )}
      {!selectedBatch && (
        <p className="text-center text-slate-600 py-8">Select a batch above to take attendance.</p>
      )}
    </div>
  )
}

export default BatchAttendancePanel
