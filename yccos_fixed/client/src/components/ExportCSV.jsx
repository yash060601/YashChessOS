import { supabase } from '../lib/supabase'
import { useState } from 'react'

const downloadCSV = (rows, filename) => {
  if (!rows.length) return
  const headers = Object.keys(rows[0])
  const csv = [headers.join(','), ...rows.map(r => headers.map(h => JSON.stringify(r[h] ?? '')).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
}

const ExportCSV = ({ students, batches }) => {
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)

  const exportStudents = () => {
    const rows = students.map(s => ({
      Name: s.name,
      Lichess: s.lichess_username || '',
      Rating: s.rating || 0,
      Status: s.status || '',
      Batch: s.batch_name || '',
    }))
    downloadCSV(rows, `students_${new Date().toISOString().slice(0,10)}.csv`)
    setOpen(false)
  }

  const exportAttendance = async () => {
    setLoading(true)
    const { data } = await supabase.from('attendance').select('*, students(name)').order('date', { ascending: false })
    const rows = (data || []).map(a => ({
      Student: a.students?.name || a.student_id,
      Date: a.date || a.class_date || '',
      Present: a.present ? 'Yes' : 'No',
      Batch: a.batch_id || '',
    }))
    downloadCSV(rows, `attendance_${new Date().toISOString().slice(0,10)}.csv`)
    setLoading(false)
    setOpen(false)
  }

  const exportFees = async () => {
    setLoading(true)
    const { data } = await supabase.from('fees').select('*, students(name)').order('month', { ascending: false })
    const rows = (data || []).map(f => ({
      Student: f.students?.name || f.student_id,
      Month: f.month || '',
      Amount: f.amount || 0,
      Paid: f.paid ? 'Yes' : 'No',
      Note: f.note || '',
    }))
    downloadCSV(rows, `fees_${new Date().toISOString().slice(0,10)}.csv`)
    setLoading(false)
    setOpen(false)
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl px-4 py-2 text-slate-400 hover:text-white transition-all text-sm">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
        Export
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-20 w-48 overflow-hidden">
          <button onClick={exportStudents} className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 transition-colors hover:text-white">
            📋 Students CSV
          </button>
          <button onClick={exportAttendance} disabled={loading} className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 transition-colors hover:text-white disabled:opacity-50">
            ✅ Attendance CSV
          </button>
          <button onClick={exportFees} disabled={loading} className="w-full text-left px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 transition-colors hover:text-white disabled:opacity-50">
            💰 Fees CSV
          </button>
        </div>
      )}
      {open && <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />}
    </div>
  )
}

export default ExportCSV
