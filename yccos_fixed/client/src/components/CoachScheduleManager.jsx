import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const Icons = {
  Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>,
  Clock: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Edit: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Users: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Sun: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>,
  Loader: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  Alert: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>,
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const TIME_SLOTS = [
  '06:30', '07:30', '08:30', '09:30', '10:30', '11:30',
  '12:30', '13:30', '14:30', '15:30', '16:30', '17:30',
  '18:30', '19:30', '20:30', '21:30', '22:30'
]

const CoachScheduleManager = ({ batches, students, fetchData }) => {
  const [activeTab, setActiveTab] = useState('schedule')
  const [message, setMessage] = useState(null)
  const [coachSchedule, setCoachSchedule] = useState({})
  const [loading, setLoading] = useState(false)

  // Batch editing
  const [editingBatch, setEditingBatch] = useState(null)
  const [editBatchName, setEditBatchName] = useState('')
  const [editBatchDays, setEditBatchDays] = useState([])
  const [editBatchTime, setEditBatchTime] = useState('')
  const [editBatchDuration, setEditBatchDuration] = useState(60)

  // Student assignment
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [selectedStudents, setSelectedStudents] = useState([])

  // Coach availability
  const [availableSlots, setAvailableSlots] = useState({})
  const [blockedSlots, setBlockedSlots] = useState({})

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  useEffect(() => {
    loadCoachSchedule()
  }, [batches])

  const loadCoachSchedule = () => {
    // Build schedule from batches
    const schedule = {}
    const blocked = {}

    batches.forEach(batch => {
      const days = batch.class_days || []
      const time = batch.class_time || '17:00'

      days.forEach(day => {
        if (!schedule[day]) schedule[day] = []
        schedule[day].push({
          time,
          duration: batch.class_duration || 60,
          batchName: batch.batch_name,
          batchId: batch.id,
          type: 'batch'
        })
      })
    })

    // Mark blocked slots (within 30 min before/after)
    Object.entries(schedule).forEach(([day, slots]) => {
      slots.forEach(slot => {
        const slotHour = parseInt(slot.time.split(':')[0])
        const slotMin = parseInt(slot.time.split(':')[1])
        const slotMinutes = slotHour * 60 + slotMin

        // Block 30 min before and after
        for (let i = -30; i <= slot.duration + 30; i += 30) {
          const blockTime = slotMinutes + i
          const blockHour = Math.floor(blockTime / 60)
          const blockMin = blockTime % 60
          if (blockHour >= 6 && blockHour <= 22) {
            const timeKey = `${String(blockHour).padStart(2, '0')}:${String(blockMin).padStart(2, '0')}`
            if (!blocked[day]) blocked[day] = new Set()
            blocked[day].add(timeKey)
          }
        }
      })
    })

    setCoachSchedule(schedule)
    setBlockedSlots(blocked)
  }

  const toggleEditDay = (day) => {
    setEditBatchDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day])
  }

  const startEditBatch = (batch) => {
    setEditingBatch(batch)
    setEditBatchName(batch.batch_name)
    setEditBatchDays(batch.class_days || [])
    setEditBatchTime(batch.class_time || '17:00')
    setEditBatchDuration(batch.class_duration || 60)
    setActiveTab('edit')
  }

  const saveBatchEdit = async () => {
    if (!editBatchName.trim()) {
      showMessage('Enter batch name', 'error')
      return
    }
    if (editBatchDays.length === 0) {
      showMessage('Select at least one day', 'error')
      return
    }

    setLoading(true)
    const { error } = await supabase
      .from('batches')
      .update({
        batch_name: editBatchName.trim(),
        class_days: editBatchDays,
        class_time: editBatchTime,
        class_duration: parseInt(editBatchDuration),
      })
      .eq('id', editingBatch.id)

    if (error) {
      showMessage('Failed to update batch', 'error')
      setLoading(false)
      return
    }

    showMessage('Batch updated successfully!')
    setEditingBatch(null)
    setActiveTab('schedule')
    fetchData()
    setLoading(false)
  }

  const deleteBatch = async (id) => {
    if (!window.confirm('Delete this batch? All students will be unassigned.')) return

    await supabase.from('students').update({ batch_id: null }).eq('batch_id', id)
    const { error } = await supabase.from('batches').delete().eq('id', id)

    if (error) {
      showMessage('Failed to delete', 'error')
      return
    }

    showMessage('Batch deleted')
    fetchData()
  }

  const assignStudents = async () => {
    if (!selectedBatch || selectedStudents.length === 0) {
      showMessage('Select batch and students', 'error')
      return
    }

    const { error } = await supabase
      .from('students')
      .update({ batch_id: selectedBatch.id })
      .in('id', selectedStudents)

    if (error) {
      showMessage('Failed to assign', 'error')
      return
    }

    showMessage(`Assigned ${selectedStudents.length} students!`)
    setSelectedStudents([])
    fetchData()
  }

  const removeFromBatch = async (studentId) => {
    const { error } = await supabase.from('students').update({ batch_id: null }).eq('id', studentId)
    if (error) {
      showMessage('Failed to remove', 'error')
      return
    }
    showMessage('Student removed')
    fetchData()
  }

  const toggleStudent = (id) => {
    setSelectedStudents(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id])
  }

  const getSlotStatus = (day, time) => {
    const slots = coachSchedule[day] || []
    const blocked = blockedSlots[day] || new Set()

    const occupied = slots.find(s => {
      const sHour = parseInt(s.time.split(':')[0])
      const sMin = parseInt(s.time.split(':')[1])
      const tHour = parseInt(time.split(':')[0])
      const tMin = parseInt(time.split(':')[1])

      const sMinutes = sHour * 60 + sMin
      const tMinutes = tHour * 60 + tMin

      return tMinutes >= sMinutes && tMinutes < sMinutes + s.duration
    })

    if (occupied) return { status: 'occupied', ...occupied }
    if (blocked.has(time)) return { status: 'blocked' }
    return { status: 'available' }
  }

  const unassignedStudents = students.filter(s => !s.batch_id)
  const batchStudents = selectedBatch ? students.filter(s => s.batch_id === selectedBatch.id) : []

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="text-indigo-400"><Icons.Calendar /></div>
          <h2 className="text-2xl font-black text-white">Coach Schedule & Batch Manager</h2>
        </div>
      </div>

      {message && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 border
          ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-green-500/20 text-green-400 border-green-500/30'}`}>
          {message.type === 'success' ? <Icons.Check /> : <Icons.X />}
          {message.text}
        </div>
      )}

      <div className="flex gap-2 mb-6 bg-slate-800/50 p-1 rounded-xl">
        <button onClick={() => setActiveTab('schedule')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'schedule' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}>
          <div className="flex items-center justify-center gap-2"><Icons.Calendar /> Weekly Schedule</div>
        </button>
        <button onClick={() => setActiveTab('batches')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'batches' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}>
          <div className="flex items-center justify-center gap-2"><Icons.Users /> Manage Batches</div>
        </button>
        <button onClick={() => setActiveTab('students')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'students' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}>
          <div className="flex items-center justify-center gap-2"><Icons.Users /> Assign Students</div>
        </button>
      </div>

      {/* WEEKLY SCHEDULE VIEW */}
      {activeTab === 'schedule' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Icons.Sun /> Your Weekly Schedule
            </h3>
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-indigo-500"></span> Batch Class</span>
              <span className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-slate-700"></span> Blocked</span>
              <span className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-green-500/20 border border-green-500/30"></span> Available</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header row */}
              <div className="grid grid-cols-8 gap-1 mb-1">
                <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider p-2">Time</div>
                {DAYS.map(day => (
                  <div key={day} className="text-slate-400 text-sm font-semibold text-center p-2">
                    {day.slice(0, 3)}
                  </div>
                ))}
              </div>

              {/* Time slots */}
              {TIME_SLOTS.map(time => (
                <div key={time} className="grid grid-cols-8 gap-1 mb-1">
                  <div className="text-slate-500 text-xs p-2 flex items-center">{time}</div>
                  {DAYS.map(day => {
                    const slot = getSlotStatus(day, time)
                    return (
                      <div
                        key={`${day}-${time}`}
                        className={`rounded-lg p-2 min-h-[48px] flex items-center justify-center text-xs font-medium transition-all
                          ${slot.status === 'occupied' 
                            ? 'bg-indigo-500 text-white cursor-pointer hover:bg-indigo-600' 
                            : slot.status === 'blocked'
                              ? 'bg-slate-800/50 text-slate-600'
                              : 'bg-green-500/5 text-green-400/50 border border-green-500/10 hover:bg-green-500/10 hover:text-green-400 cursor-pointer'
                          }`}
                        title={slot.status === 'occupied' ? `${slot.batchName} (${slot.time} - ${parseInt(slot.time.split(':')[0]) + Math.floor(slot.duration/60)}:${String(parseInt(slot.time.split(':')[1]) + slot.duration%60).padStart(2,'0')})` : slot.status === 'available' ? 'Click to schedule' : 'Blocked'}
                        onClick={() => {
                          if (slot.status === 'occupied') {
                            const batch = batches.find(b => b.id === slot.batchId)
                            if (batch) startEditBatch(batch)
                          }
                        }}
                      >
                        {slot.status === 'occupied' && (
                          <div className="text-center">
                            <div className="font-bold truncate max-w-[80px]">{slot.batchName}</div>
                            <div className="text-indigo-200 text-[10px]">{slot.duration}min</div>
                          </div>
                        )}
                        {slot.status === 'available' && <span className="text-lg">+</span>}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Batch Summary Cards */}
          <div className="mt-6">
            <h4 className="text-white font-bold mb-3">Your Batches ({batches.length})</h4>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {batches.map(batch => {
                const batchStudentCount = students.filter(s => s.batch_id === batch.id).length
                return (
                  <div key={batch.id} className="bg-slate-800/50 rounded-xl p-4 border border-slate-800 hover:border-indigo-500/30 transition-all cursor-pointer" onClick={() => startEditBatch(batch)}>
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="text-white font-bold">{batch.batch_name}</h5>
                      <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-1 rounded-full">{batchStudentCount} students</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                      <Icons.Calendar />
                      <span>{batch.class_days?.join(', ')}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400 mt-1">
                      <Icons.Clock />
                      <span>{batch.class_time || '--:--'} ({batch.class_duration || 60}min)</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* MANAGE BATCHES */}
      {activeTab === 'batches' && (
        <div className="space-y-6">
          {batches.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No batches yet. Create one from the schedule view or add below.</p>
          ) : (
            batches.map(batch => {
              const batchStudentCount = students.filter(s => s.batch_id === batch.id).length
              return (
                <div key={batch.id} className="bg-slate-800/50 rounded-xl p-5 border border-slate-800">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-white font-bold text-lg">{batch.batch_name}</h4>
                      <div className="flex items-center gap-3 mt-1 text-sm text-slate-400">
                        <span className="flex items-center gap-1"><Icons.Calendar />{batch.class_days?.join(', ')}</span>
                        <span className="flex items-center gap-1"><Icons.Clock />{batch.class_time || '--:--'}</span>
                        <span className="flex items-center gap-1"><Icons.Users />{batchStudentCount} students</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => startEditBatch(batch)} className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 px-3 py-2 rounded-lg transition-all border border-indigo-500/20">
                        <Icons.Edit />
                      </button>
                      <button onClick={() => deleteBatch(batch.id)} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-2 rounded-lg transition-all border border-red-500/20">
                        <Icons.Trash />
                      </button>
                    </div>
                  </div>

                  {/* Students in batch */}
                  {batchStudentCount > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {students.filter(s => s.batch_id === batch.id).map(student => (
                        <div key={student.id} className="flex items-center gap-2 bg-green-500/10 text-green-400 px-3 py-2 rounded-lg border border-green-500/20 text-sm">
                          <span>{student.name}</span>
                          <button onClick={() => removeFromBatch(student.id)} className="hover:text-red-400 transition-colors"><Icons.X /></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      )}

      {/* EDIT BATCH */}
      {activeTab === 'edit' && editingBatch && (
        <div className="space-y-6">
          <div className="bg-indigo-500/10 rounded-xl p-4 border border-indigo-500/20">
            <h3 className="text-white font-bold text-lg">Editing: {editingBatch.batch_name}</h3>
            <p className="text-slate-400 text-sm">Modify schedule, time, or name</p>
          </div>

          <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800 space-y-4">
            <div>
              <label className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-2 block">Batch Name</label>
              <input
                type="text"
                value={editBatchName}
                onChange={(e) => setEditBatchName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white"
              />
            </div>

            <div>
              <label className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-2 block">Class Days</label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map(day => (
                  <button
                    key={day}
                    onClick={() => toggleEditDay(day)}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border
                      ${editBatchDays.includes(day)
                        ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                  >
                    {editBatchDays.includes(day) && <span className="mr-1">✓</span>}{day}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Class Time</label>
                <input
                  type="time"
                  value={editBatchTime}
                  onChange={(e) => setEditBatchTime(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white"
                />
              </div>
              <div>
                <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Duration (min)</label>
                <select
                  value={editBatchDuration}
                  onChange={(e) => setEditBatchDuration(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white"
                >
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                  <option value={90}>90 min</option>
                  <option value={120}>120 min</option>
                </select>
              </div>
            </div>

            {/* Conflict Warning */}
            {editBatchDays.some(day => {
              const existing = coachSchedule[day]?.filter(s => s.batchId !== editingBatch.id)
              if (!existing) return false
              const newStart = parseInt(editBatchTime.split(':')[0]) * 60 + parseInt(editBatchTime.split(':')[1])
              const newEnd = newStart + parseInt(editBatchDuration)
              return existing.some(s => {
                const sStart = parseInt(s.time.split(':')[0]) * 60 + parseInt(s.time.split(':')[1])
                const sEnd = sStart + s.duration
                return (newStart >= sStart && newStart < sEnd) || (newEnd > sStart && newEnd <= sEnd) || (newStart <= sStart && newEnd >= sEnd)
              })
            }) && (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-center gap-3">
                <Icons.Alert className="text-yellow-400" />
                <p className="text-yellow-400 text-sm">Warning: This time conflicts with another batch. Please choose a different time.</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={saveBatchEdit}
                disabled={loading}
                className="flex-1 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/50 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Icons.Loader /> : <Icons.Check />}
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                onClick={() => { setEditingBatch(null); setActiveTab('schedule') }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-400 px-6 py-3 rounded-xl font-bold transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN STUDENTS */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div>
            <label className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-2 block">Select Batch</label>
            <div className="flex flex-wrap gap-2">
              {batches.map(batch => (
                <button
                  key={batch.id}
                  onClick={() => { setSelectedBatch(batch); setSelectedStudents([]) }}
                  className={`px-5 py-2.5 rounded-xl font-semibold transition-all
                    ${selectedBatch?.id === batch.id
                      ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                >
                  <div className="flex items-center gap-2">
                    <Icons.Users />
                    {batch.batch_name}
                  </div>
                  <span className="text-xs opacity-70 block">
                    {batch.class_days?.join(', ')} at {batch.class_time}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {selectedBatch && (
            <>
              {/* Current Students */}
              <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
                <h4 className="text-white font-bold mb-3">Students in {selectedBatch.batch_name}</h4>
                {batchStudents.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {batchStudents.map(student => (
                      <div key={student.id} className="flex items-center gap-2 bg-green-500/10 text-green-400 px-3 py-2 rounded-lg border border-green-500/20">
                        <span className="font-medium text-sm">{student.name}</span>
                        <button onClick={() => removeFromBatch(student.id)} className="hover:text-red-400 transition-colors"><Icons.X /></button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 text-sm">No students assigned yet</p>
                )}
              </div>

              {/* Add Students */}
              <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
                <h4 className="text-white font-bold mb-4">Add Students to {selectedBatch.batch_name}</h4>
                {unassignedStudents.length > 0 ? (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-4">
                      {unassignedStudents.map(student => (
                        <button
                          key={student.id}
                          onClick={() => toggleStudent(student.id)}
                          className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left
                            ${selectedStudents.includes(student.id)
                              ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                              : 'bg-slate-800 border-slate-700 text-slate-400'
                            }`}
                        >
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center
                            ${selectedStudents.includes(student.id)
                              ? 'bg-indigo-500 border-indigo-500'
                              : 'border-slate-600'
                            }`}
                          >
                            {selectedStudents.includes(student.id) && <Icons.Check />}
                          </div>
                          <div>
                            <span className="font-semibold text-sm">{student.name}</span>
                            <p className="text-xs opacity-70">{student.lichess_username || 'No username'}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={assignStudents}
                      disabled={selectedStudents.length === 0}
                      className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/50 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
                    >
                      <Icons.Plus />
                      Assign {selectedStudents.length} Student{selectedStudents.length !== 1 ? 's' : ''}
                    </button>
                  </>
                ) : (
                  <p className="text-slate-500 text-center py-8">All students are assigned to batches!</p>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default CoachScheduleManager