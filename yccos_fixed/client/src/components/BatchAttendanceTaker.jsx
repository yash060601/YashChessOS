import { useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'

const Icons = {
  Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Users: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Save: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/></svg>,
  Loader: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  ChevronLeft: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>,
  ChevronRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>,
  FileText: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>,
}

// Get all dates for a given day of week in a month
const getClassDatesInMonth = (year, month, dayNames) => {
  const daysMap = {
    'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3,
    'Thursday': 4, 'Friday': 5, 'Saturday': 6
  }
  const targetDays = dayNames.map(d => daysMap[d]).filter(d => d !== undefined)
  const dates = []
  const date = new Date(year, month, 1)
  while (date.getMonth() === month) {
    if (targetDays.includes(date.getDay())) {
      dates.push(new Date(date))
    }
    date.setDate(date.getDate() + 1)
  }
  return dates
}

const BatchAttendanceTaker = () => {
  const [batches, setBatches] = useState([])
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [batchStudents, setBatchStudents] = useState([])
  const [attendance, setAttendance] = useState({}) // { studentId: { date: status } }
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [classTopic, setClassTopic] = useState('')
  const [selectAllChecked, setSelectAllChecked] = useState(false)

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  // Load batches
  useEffect(() => {
    loadBatches()
  }, [])

  const loadBatches = async () => {
    const { data, error } = await supabase
      .from('batches')
      .select('*, class_schedule(day_of_week)')
    
    if (error) {
      console.error('Error loading batches:', error)
      return
    }
    setBatches(data || [])
    setLoading(false)
  }

  // Load students when batch selected
  useEffect(() => {
    if (!selectedBatch) {
      setBatchStudents([])
      setAttendance({})
      return
    }
    loadBatchStudents()
  }, [selectedBatch, currentDate])

  const loadBatchStudents = async () => {
    setLoading(true)
    
    // Get students in this batch
    const { data: students, error } = await supabase
      .from('students')
      .select('*')
      .eq('batch_id', selectedBatch.id)
      .order('name')

    if (error) {
      console.error('Error loading students:', error)
      setLoading(false)
      return
    }

    setBatchStudents(students || [])

    // Get existing attendance for this month
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const startOfMonth = new Date(year, month, 1).toISOString().split('T')[0]
    const endOfMonth = new Date(year, month + 1, 0).toISOString().split('T')[0]

    const { data: existingAttendance } = await supabase
      .from('attendance')
      .select('*')
      .in('student_id', students?.map(s => s.id) || [])
      .gte('class_date', startOfMonth)
      .lte('class_date', endOfMonth)

    // Format: { studentId: { '2024-01-15': 'present', '2024-01-16': 'absent' } }
    const attMap = {}
    existingAttendance?.forEach(record => {
      if (!attMap[record.student_id]) attMap[record.student_id] = {}
      attMap[record.student_id][record.class_date] = record.status
    })
    setAttendance(attMap)
    setLoading(false)
  }

  // Get class dates for this month based on batch schedule
  const classDates = useMemo(() => {
    if (!selectedBatch?.class_schedule) return []
    const dayNames = selectedBatch.class_schedule.map(s => s.day_of_week)
    return getClassDatesInMonth(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      dayNames
    )
  }, [selectedBatch, currentDate])

  // Toggle attendance for a student on a date
  const toggleAttendance = (studentId, dateStr) => {
    setAttendance(prev => {
      const studentAtt = { ...prev[studentId] }
      const current = studentAtt[dateStr]
      
      // Cycle: undefined → present → absent → undefined
      let nextStatus
      if (!current) nextStatus = 'present'
      else if (current === 'present') nextStatus = 'absent'
      else nextStatus = undefined

      if (nextStatus) {
        studentAtt[dateStr] = nextStatus
      } else {
        delete studentAtt[dateStr]
      }

      return { ...prev, [studentId]: studentAtt }
    })
  }

  // Select all present for a date
  const selectAllForDate = (dateStr) => {
    const newAttendance = { ...attendance }
    const allPresent = batchStudents.every(s => 
      attendance[s.id]?.[dateStr] === 'present'
    )

    batchStudents.forEach(student => {
      if (!newAttendance[student.id]) newAttendance[student.id] = {}
      if (allPresent) {
        delete newAttendance[student.id][dateStr]
      } else {
        newAttendance[student.id][dateStr] = 'present'
      }
    })

    setAttendance(newAttendance)
    setSelectAllChecked(!allPresent)
  }

  // Save all attendance
  const saveAttendance = async () => {
    setSaving(true)
    const records = []

    Object.entries(attendance).forEach(([studentId, dates]) => {
      Object.entries(dates).forEach(([dateStr, status]) => {
        records.push({
          student_id: parseInt(studentId),
          batch_id: selectedBatch.id,
          class_date: dateStr,
          status,
          topic: classTopic || null,
        })
      })
    })

    // Upsert: insert or update
    const { error } = await supabase
      .from('attendance')
      .upsert(records, {
        onConflict: 'student_id,class_date',
        ignoreDuplicates: false,
      })

    if (error) {
      showMessage('Failed to save attendance', 'error')
      console.error(error)
    } else {
      showMessage(`Saved attendance for ${records.length} records!`)
      setClassTopic('')
    }
    setSaving(false)
  }

  // Get status color
  const getStatusStyle = (status) => {
    if (status === 'present') return 'bg-green-500 text-white border-green-600'
    if (status === 'absent') return 'bg-red-500 text-white border-red-600'
    return 'bg-slate-800 text-slate-600 border-slate-700 hover:bg-slate-700'
  }

  const getStatusIcon = (status) => {
    if (status === 'present') return <Icons.Check />
    if (status === 'absent') return <Icons.X />
    return null
  }

  // Format date for display
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
  }
  const formatDay = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short' })
  }

  const monthYear = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  if (loading && !selectedBatch) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <div className="mr-2"><Icons.Loader /></div>
        Loading batches...
      </div>
    )
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="text-indigo-400"><Icons.Calendar /></div>
          <h2 className="text-2xl font-black text-white">Batch Attendance</h2>
        </div>
      </div>

      {message && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2
          ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
          {message.type === 'success' ? <Icons.Check /> : <Icons.X />}
          {message.text}
        </div>
      )}

      {/* Batch Selector */}
      <div className="mb-6">
        <label className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-2 block">Select Batch</label>
        <div className="flex flex-wrap gap-2">
          {batches.map(batch => (
            <button
              key={batch.id}
              onClick={() => setSelectedBatch(batch)}
              className={`px-5 py-2.5 rounded-xl font-semibold transition-all
                ${selectedBatch?.id === batch.id 
                  ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' 
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                }`}
            >
              <div className="flex items-center gap-2">
                <Icons.Users />
                {batch.batch_name}
              </div>
              {batch.class_schedule && (
                <span className="text-xs opacity-70 block mt-0.5">
                  {batch.class_schedule.map(s => s.day_of_week).join(', ')}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {selectedBatch && (
        <>
          {/* Month Navigation */}
          <div className="flex items-center justify-between mb-6 bg-slate-800/50 rounded-xl p-3">
            <button 
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
            >
              <Icons.ChevronLeft />
            </button>
            <span className="text-lg font-bold text-white">{monthYear}</span>
            <button 
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
              className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-white"
            >
              <Icons.ChevronRight />
            </button>
          </div>

          {/* Class Topic Input */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Class Topic (optional) - e.g., 'Opening Principles'"
              value={classTopic}
              onChange={(e) => setClassTopic(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white"
            />
          </div>

          {/* Attendance Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left py-3 px-4 text-slate-500 text-sm font-semibold uppercase tracking-wider sticky left-0 bg-slate-900 z-10">
                    Student
                  </th>
                  {classDates.map(date => (
                    <th key={date.toISOString()} className="py-3 px-2 text-center min-w-[80px]">
                      <div className="text-xs text-slate-500 uppercase">{formatDay(date)}</div>
                      <div className="text-sm font-bold text-white mt-1">{formatDate(date)}</div>
                      <button
                        onClick={() => selectAllForDate(date.toISOString().split('T')[0])}
                        className="text-xs text-indigo-400 hover:text-indigo-300 mt-1 underline"
                      >
                        All
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {batchStudents.map((student, idx) => (
                  <tr key={student.id} className={`border-b border-slate-800/50 ${idx % 2 === 0 ? 'bg-slate-900' : 'bg-slate-900/50'}`}>
                    <td className="py-3 px-4 sticky left-0 bg-inherit z-10">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-xs font-bold">
                          {student.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">{student.name}</p>
                          <p className="text-slate-500 text-xs">{student.lichess_username}</p>
                        </div>
                      </div>
                    </td>
                    {classDates.map(date => {
                      const dateStr = date.toISOString().split('T')[0]
                      const status = attendance[student.id]?.[dateStr]
                      return (
                        <td key={dateStr} className="py-2 px-2 text-center">
                          <button
                            onClick={() => toggleAttendance(student.id, dateStr)}
                            className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-all duration-200 mx-auto
                              ${getStatusStyle(status)}`}
                            title={status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Click to mark present'}
                          >
                            {getStatusIcon(status)}
                          </button>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {batchStudents.length === 0 && (
            <div className="text-center py-12 bg-slate-800/30 rounded-xl border border-slate-800 border-dashed mt-4">
              <p className="text-slate-500">No students in this batch yet.</p>
              <p className="text-slate-600 text-sm mt-1">Add students to batch first</p>
            </div>
          )}

          {/* Summary & Save */}
          <div className="mt-6 flex items-center justify-between bg-slate-800/50 rounded-xl p-4">
            <div className="text-sm text-slate-400">
              <span className="text-white font-semibold">
                {Object.values(attendance).flatMap(d => Object.values(d)).filter(s => s === 'present').length}
              </span> present, {' '}
              <span className="text-white font-semibold">
                {Object.values(attendance).flatMap(d => Object.values(d)).filter(s => s === 'absent').length}
              </span> absent
            </div>
            <button
              onClick={saveAttendance}
              disabled={saving}
              className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/50 disabled:cursor-not-allowed 
                         text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
            >
              {saving ? (
                <>
                  <Icons.Loader />
                  Saving...
                </>
              ) : (
                <>
                  <Icons.Save />
                  Save Attendance
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default BatchAttendanceTaker