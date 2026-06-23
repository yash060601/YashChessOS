import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const STATUS_COLORS = {
  paid:    'bg-green-500/20 text-green-400 border-green-500/30',
  partial: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  unpaid:  'bg-red-500/20 text-red-400 border-red-500/30',
}

const FeeManagerPanel = ({ students }) => {
  const [feeData, setFeeData] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [editAmount, setEditAmount] = useState('')
  const [editStatus, setEditStatus] = useState('unpaid')
  const [editDueDate, setEditDueDate] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [msg, setMsg] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [month, setMonth] = useState(new Date().toISOString().slice(0,7))

  const showMsg = (text, type='success') => { setMsg({text,type}); setTimeout(()=>setMsg(null),3000) }

  const loadFees = async () => {
    setLoading(true)
    const { data } = await supabase.from('fees').select('*').ilike('month', `${month}%`)
    setFeeData(data || [])
    setLoading(false)
  }

  useEffect(() => { loadFees() }, [month])

  const getStudentFee = (studentId) => feeData.find(f => f.student_id === studentId)

  const startEdit = (student) => {
    const fee = getStudentFee(student.id)
    setEditingId(student.id)
    setEditAmount(fee?.amount || '')
    setEditStatus(fee?.status || 'unpaid')
    setEditDueDate(fee?.due_date || '')
    setEditNotes(fee?.notes || '')
  }

  const saveFee = async (studentId) => {
    const existing = getStudentFee(studentId)
    const payload = {
      student_id: studentId,
      month: `${month}-01`,
      amount: parseFloat(editAmount) || 0,
      status: editStatus,
      due_date: editDueDate || null,
      notes: editNotes,
    }
    if (existing) {
      await supabase.from('fees').update(payload).eq('id', existing.id)
    } else {
      await supabase.from('fees').insert([payload])
    }
    setEditingId(null)
    showMsg('Fee saved ✓')
    loadFees()
  }

  const markPaid = async (studentId) => {
    const existing = getStudentFee(studentId)
    if (existing) {
      await supabase.from('fees').update({ status: 'paid' }).eq('id', existing.id)
    } else {
      await supabase.from('fees').insert([{ student_id: studentId, month: `${month}-01`, status: 'paid', amount: 0 }])
    }
    showMsg('Marked as paid ✓')
    loadFees()
  }

  const copyWhatsApp = () => {
    const unpaid = students.filter(s => {
      const fee = getStudentFee(s.id)
      return !fee || fee.status !== 'paid'
    })
    const lines = unpaid.map(s => {
      const fee = getStudentFee(s.id)
      return `• ${s.name} — ${fee ? `₹${fee.amount} (${fee.status})` : 'Not recorded'}`
    })
    const text = `💰 *Fee Reminder — ${month}*\n\nDear Parents,\n\nThe following students have pending fees:\n\n${lines.join('\n')}\n\nPlease clear dues at the earliest.\n\n_Yash Chess Club_`
    navigator.clipboard.writeText(text)
    showMsg('WhatsApp message copied! ✓')
  }

  const filtered = students.filter(s => {
    const q = search.toLowerCase()
    if (q && !s.name?.toLowerCase().includes(q)) return false
    if (filter === 'all') return true
    const fee = getStudentFee(s.id)
    if (filter === 'paid') return fee?.status === 'paid'
    if (filter === 'unpaid') return !fee || fee.status === 'unpaid'
    if (filter === 'partial') return fee?.status === 'partial'
    return true
  })

  const totalCollected = feeData.filter(f=>f.status==='paid').reduce((sum,f)=>sum+(f.amount||0),0)
  const totalPending = feeData.filter(f=>f.status!=='paid').reduce((sum,f)=>sum+(f.amount||0),0)
  const paidCount = feeData.filter(f=>f.status==='paid').length

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-black flex items-center gap-2">💰 Fee Tracker</h2>
        <div className="flex items-center gap-3">
          <input type="month" value={month} onChange={e=>setMonth(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
          <button onClick={copyWhatsApp} className="bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
            📲 WhatsApp Reminder
          </button>
        </div>
      </div>

      {msg && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium ${msg.type==='error'?'bg-red-500/20 text-red-400 border border-red-500/30':'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
          {msg.text}
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <p className="text-xs text-slate-500 uppercase tracking-wider">Collected</p>
          <p className="text-2xl font-black text-green-400 mt-1">₹{totalCollected.toLocaleString()}</p>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <p className="text-xs text-slate-500 uppercase tracking-wider">Pending</p>
          <p className="text-2xl font-black text-red-400 mt-1">₹{totalPending.toLocaleString()}</p>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 text-center">
          <p className="text-xs text-slate-500 uppercase tracking-wider">Paid</p>
          <p className="text-2xl font-black text-indigo-400 mt-1">{paidCount}/{students.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input placeholder="Search student..." value={search} onChange={e=>setSearch(e.target.value)}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500" />
        <div className="flex gap-2">
          {['all','paid','partial','unpaid'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${filter===f?'bg-indigo-500 text-white':'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
              {f.charAt(0).toUpperCase()+f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500 text-center py-8 text-sm">Loading fees...</p>
      ) : (
        <div className="space-y-3">
          {filtered.map(student => {
            const fee = getStudentFee(student.id)
            const isEditing = editingId === student.id
            const statusColor = STATUS_COLORS[fee?.status] || STATUS_COLORS.unpaid
            return (
              <div key={student.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4">
                {isEditing ? (
                  <div className="space-y-3">
                    <p className="font-bold text-white">{student.name}</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div>
                        <label className="text-xs text-slate-400 mb-1 block">Amount (₹)</label>
                        <input type="number" value={editAmount} onChange={e=>setEditAmount(e.target.value)}
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 mb-1 block">Status</label>
                        <select value={editStatus} onChange={e=>setEditStatus(e.target.value)}
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500">
                          <option value="paid">Paid</option>
                          <option value="partial">Partial</option>
                          <option value="unpaid">Unpaid</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 mb-1 block">Due Date</label>
                        <input type="date" value={editDueDate} onChange={e=>setEditDueDate(e.target.value)}
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                      </div>
                      <div>
                        <label className="text-xs text-slate-400 mb-1 block">Notes</label>
                        <input value={editNotes} onChange={e=>setEditNotes(e.target.value)} placeholder="e.g. paid half"
                          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={()=>saveFee(student.id)} className="bg-indigo-500 hover:bg-indigo-600 px-5 py-2 rounded-lg text-sm font-semibold transition-colors">Save</button>
                      <button onClick={()=>setEditingId(null)} className="bg-slate-700 hover:bg-slate-600 px-5 py-2 rounded-lg text-sm transition-colors">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-semibold text-white">{student.name}</span>
                        <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${statusColor}`}>
                          {fee?.status || 'unpaid'}
                        </span>
                        {fee?.amount > 0 && <span className="text-sm font-bold text-slate-300">₹{fee.amount}</span>}
                        {fee?.due_date && <span className="text-xs text-slate-500">Due: {fee.due_date}</span>}
                        {fee?.notes && <span className="text-xs text-slate-500 italic">"{fee.notes}"</span>}
                      </div>
                      {student.batch_name && <p className="text-xs text-indigo-400 mt-1">{student.batch_name}</p>}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {(!fee || fee.status !== 'paid') && (
                        <button onClick={()=>markPaid(student.id)} className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 px-3 py-1.5 rounded-lg transition-colors">✓ Paid</button>
                      )}
                      <button onClick={()=>startEdit(student)} className="text-xs bg-slate-700 text-slate-400 hover:bg-slate-600 px-3 py-1.5 rounded-lg transition-colors">Edit</button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
          {filtered.length === 0 && <p className="text-slate-500 text-center py-8 text-sm">No students match filters.</p>}
        </div>
      )}
    </div>
  )
}

export default FeeManagerPanel
