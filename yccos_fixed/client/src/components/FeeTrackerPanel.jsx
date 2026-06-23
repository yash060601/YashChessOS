import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const FeeTrackerPanel = ({ student }) => {
  const [remaining, setRemaining] = useState(student?.carry_forward_classes || 0)
  const [feeRecords, setFeeRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ amount: '', month: new Date().toISOString().slice(0,7), note: '', paid: true })
  const [msg, setMsg] = useState(null)

  const showMsg = (text, type='success') => { setMsg({text, type}); setTimeout(() => setMsg(null), 3000) }

  useEffect(() => { loadFees() }, [student.id])

  const loadFees = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('fees')
      .select('*')
      .eq('student_id', student.id)
      .order('month', { ascending: false })
    setFeeRecords(data || [])
    setLoading(false)
  }

  const addFee = async () => {
    if (!form.amount || !form.month) { showMsg('Amount and month required', 'error'); return }
    setAdding(true)
    const { error } = await supabase.from('fees').insert([{
      student_id: student.id,
      amount: parseFloat(form.amount),
      month: form.month,
      note: form.note.trim() || null,
      paid: form.paid,
    }])
    if (error) { showMsg('Failed to save fee record', 'error') }
    else { showMsg('Fee record added ✓'); setForm({ amount: '', month: new Date().toISOString().slice(0,7), note: '', paid: true }); loadFees() }
    setAdding(false)
  }

  const togglePaid = async (id, current) => {
    await supabase.from('fees').update({ paid: !current }).eq('id', id)
    loadFees()
  }

  const deleteFee = async (id) => {
    if (!confirm('Delete this fee record?')) return
    await supabase.from('fees').delete().eq('id', id)
    loadFees()
  }

  const markClassUsed = async () => {
    const newVal = Math.max(remaining - 1, 0)
    await supabase.from('students').update({ carry_forward_classes: newVal }).eq('id', student.id)
    setRemaining(newVal)
  }

  const addClasses = async (n) => {
    const newVal = remaining + n
    await supabase.from('students').update({ carry_forward_classes: newVal }).eq('id', student.id)
    setRemaining(newVal)
  }

  const totalPaid = feeRecords.filter(f => f.paid).reduce((sum, f) => sum + (f.amount || 0), 0)
  const totalUnpaid = feeRecords.filter(f => !f.paid).reduce((sum, f) => sum + (f.amount || 0), 0)

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
      <h2 className="text-xl font-black flex items-center gap-2">💰 Fee Tracker</h2>

      {msg && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium ${msg.type === 'error' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
          {msg.text}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 text-center">
          <p className="text-xs text-green-400 font-semibold uppercase tracking-wider mb-1">Paid</p>
          <p className="text-2xl font-black text-green-400">₹{totalPaid.toLocaleString()}</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-center">
          <p className="text-xs text-red-400 font-semibold uppercase tracking-wider mb-1">Pending</p>
          <p className="text-2xl font-black text-red-400">₹{totalUnpaid.toLocaleString()}</p>
        </div>
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 text-center">
          <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-1">Classes Left</p>
          <p className="text-2xl font-black text-indigo-400">{remaining}</p>
        </div>
      </div>

      {/* Carry Forward Controls */}
      <div className="bg-slate-800 rounded-xl p-4">
        <p className="text-sm text-slate-400 mb-3 font-semibold">Carry Forward Classes</p>
        <div className="flex items-center gap-3">
          <button onClick={markClassUsed} disabled={remaining === 0}
            className="bg-red-500/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            − Use 1
          </button>
          <span className="text-3xl font-black text-white flex-1 text-center">{remaining}</span>
          <button onClick={() => addClasses(1)}
            className="bg-green-500/20 text-green-400 border border-green-500/30 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-500/30 transition-colors">
            + Add 1
          </button>
          <button onClick={() => addClasses(4)}
            className="bg-green-500/20 text-green-400 border border-green-500/30 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-500/30 transition-colors">
            + Add 4
          </button>
        </div>
      </div>

      {/* Add Fee Record */}
      <div className="bg-slate-800 rounded-xl p-4">
        <p className="text-sm text-slate-400 mb-3 font-semibold">Add Fee Record</p>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <input type="number" placeholder="Amount (₹)" value={form.amount} onChange={e => setForm(p => ({...p, amount: e.target.value}))}
            className="bg-slate-700 border border-slate-600 rounded-xl p-3 text-white text-sm outline-none focus:border-indigo-500" />
          <input type="month" value={form.month} onChange={e => setForm(p => ({...p, month: e.target.value}))}
            className="bg-slate-700 border border-slate-600 rounded-xl p-3 text-white text-sm outline-none focus:border-indigo-500" />
        </div>
        <input type="text" placeholder="Note (optional)" value={form.note} onChange={e => setForm(p => ({...p, note: e.target.value}))}
          className="w-full bg-slate-700 border border-slate-600 rounded-xl p-3 text-white text-sm outline-none focus:border-indigo-500 mb-3" />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input type="checkbox" checked={form.paid} onChange={e => setForm(p => ({...p, paid: e.target.checked}))}
              className="w-4 h-4 accent-indigo-500" />
            Mark as paid
          </label>
          <button onClick={addFee} disabled={adding}
            className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors">
            {adding ? 'Saving...' : 'Add Record'}
          </button>
        </div>
      </div>

      {/* Fee History */}
      {!loading && feeRecords.length > 0 && (
        <div>
          <p className="text-sm text-slate-400 font-semibold mb-3">Payment History</p>
          <div className="space-y-2">
            {feeRecords.map(f => (
              <div key={f.id} className={`flex items-center justify-between p-3.5 rounded-xl border ${f.paid ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
                <div>
                  <p className="text-sm font-semibold text-white">₹{(f.amount||0).toLocaleString()} — {f.month}</p>
                  {f.note && <p className="text-xs text-slate-500 mt-0.5">{f.note}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => togglePaid(f.id, f.paid)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-semibold border transition-colors ${f.paid ? 'bg-green-500/20 text-green-400 border-green-500/30 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30 hover:bg-green-500/20 hover:text-green-400 hover:border-green-500/30'}`}>
                    {f.paid ? '✓ Paid' : '✗ Unpaid'}
                  </button>
                  <button onClick={() => deleteFee(f.id)} className="text-slate-600 hover:text-red-400 transition-colors text-xs">✕</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {!loading && feeRecords.length === 0 && (
        <p className="text-center text-slate-600 text-sm py-4">No fee records yet.</p>
      )}
    </div>
  )
}

export default FeeTrackerPanel
