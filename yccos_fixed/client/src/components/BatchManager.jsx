import { useState } from 'react'
import { supabase } from '../lib/supabase'
import BatchActivityPanel from './BatchActivityPanel'

const Icons = {
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Edit: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>,
  Users: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  UserPlus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>,
  Clock: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Timer: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Lock: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  Activity: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>,
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const BatchManager = ({ batches, setBatches, students, setStudents, fetchData }) => {
  const [activeTab, setActiveTab] = useState('batches')
  const [newBatchName, setNewBatchName] = useState('')
  const [selectedDays, setSelectedDays] = useState([])
  const [classTime, setClassTime] = useState('17:00')
  const [classDuration, setClassDuration] = useState(60)
  const [message, setMessage] = useState(null)
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [selectedStudents, setSelectedStudents] = useState([])
  const [editingBatch, setEditingBatch] = useState(null)
  const [editName, setEditName] = useState('')
  const [editDays, setEditDays] = useState([])
  const [editTime, setEditTime] = useState('')
  const [editDuration, setEditDuration] = useState(60)
  const [showAddStudents, setShowAddStudents] = useState(false)

  // Add new student inline states
  const [showAddNewStudent, setShowAddNewStudent] = useState(false)
  const [newStudentName, setNewStudentName] = useState('')
  const [newStudentLichess, setNewStudentLichess] = useState('')
  const [newStudentRating, setNewStudentRating] = useState('')
  const [newStudentParent, setNewStudentParent] = useState('')
  const [newStudentType, setNewStudentType] = useState('batch') // 'batch' or 'private'
  const [newStudentPrivateDays, setNewStudentPrivateDays] = useState([])
  const [newStudentPrivateTime, setNewStudentPrivateTime] = useState('17:00')
  const [addingStudent, setAddingStudent] = useState(false)

  // Add student while editing batch
  const [editingBatchAddStudent, setEditingBatchAddStudent] = useState(null)

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  const toggleDay = (day) => {
    setSelectedDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day])
  }

  const toggleEditDay = (day) => {
    setEditDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day])
  }

  const togglePrivateDay = (day) => {
    setNewStudentPrivateDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day])
  }

  const createBatch = async () => {
    if (!newBatchName.trim()) {
      showMessage('Enter batch name', 'error')
      return
    }
    if (selectedDays.length === 0) {
      showMessage('Select at least one class day', 'error')
      return
    }

    const { data, error } = await supabase
      .from('batches')
      .insert([{
        batch_name: newBatchName.trim(),
        class_days: selectedDays,
        class_time: classTime,
        class_duration: parseInt(classDuration) || 60,
      }])
      .select()

    if (error) {
      showMessage('Failed to create batch: ' + error.message, 'error')
      return
    }

    showMessage(`Created "${newBatchName}"!`)
    setNewBatchName('')
    setSelectedDays([])
    setClassTime('17:00')
    setClassDuration(60)
    fetchData()
  }

  const deleteBatch = async (id) => {
    if (!window.confirm('Delete this batch? Students will become unassigned.')) return

    await supabase.from('students').update({ batch_id: null, batch_name: null }).eq('batch_id', id)

    const { error } = await supabase.from('batches').delete().eq('id', id)
    if (error) {
      showMessage('Failed to delete', 'error')
      return
    }

    showMessage('Batch deleted')
    fetchData()
  }

  const startEdit = (batch) => {
    setEditingBatch(batch.id)
    setEditName(batch.batch_name)
    setEditDays(batch.class_days || [])
    setEditTime(batch.class_time || '17:00')
    setEditDuration(batch.class_duration || 60)
    setEditingBatchAddStudent(null)
  }

  const saveEdit = async (id) => {
    if (!editName.trim()) {
      showMessage('Batch name cannot be empty', 'error')
      return
    }
    if (editDays.length === 0) {
      showMessage('Select at least one class day', 'error')
      return
    }

    const { error } = await supabase
      .from('batches')
      .update({
        batch_name: editName.trim(),
        class_days: editDays,
        class_time: editTime,
        class_duration: parseInt(editDuration) || 60,
      })
      .eq('id', id)

    if (error) {
      showMessage('Failed to update: ' + error.message, 'error')
      return
    }

    await supabase.from('students').update({ batch_name: editName.trim() }).eq('batch_id', id)

    setEditingBatch(null)
    showMessage('Batch updated successfully')
    fetchData()
  }

  // Add new student (batch or private)
  const addNewStudent = async (batch) => {
    if (!newStudentName.trim()) {
      showMessage('Enter student name', 'error')
      return
    }

    setAddingStudent(true)

    let fetchedRating = 0
    if (newStudentLichess.trim()) {
      try {
        const r = await fetch(`https://lichess.org/api/user/${newStudentLichess.trim()}`)
        if (r.ok) {
          const d = await r.json()
          fetchedRating = d?.perfs?.rapid?.rating || d?.perfs?.blitz?.rating || d?.perfs?.bullet?.rating || 0
        }
      } catch (_) {}
    }

    const studentData = {
      name: newStudentName.trim(),
      lichess_username: newStudentLichess.trim() || null,
      rating: fetchedRating || parseInt(newStudentRating) || 0,
      status: 'active',
      parent_whatsapp: newStudentParent.trim() || null,
      student_type: newStudentType,
    }

    // If batch type, assign to batch
    if (newStudentType === 'batch' && batch) {
      studentData.batch_id = batch.id
      studentData.batch_name = batch.batch_name
    }

    // If private type, add private schedule
    if (newStudentType === 'private') {
      studentData.private_schedule_days = newStudentPrivateDays.length > 0 ? newStudentPrivateDays : null
      studentData.private_schedule_time = newStudentPrivateTime || null
    }

    const { error } = await supabase.from('students').insert([studentData])

    if (error) {
      showMessage('Failed to add student: ' + error.message, 'error')
      setAddingStudent(false)
      return
    }

    showMessage(`Added ${newStudentName.trim()} as ${newStudentType} student!`)
    setNewStudentName('')
    setNewStudentLichess('')
    setNewStudentRating('')
    setNewStudentParent('')
    setNewStudentType('batch')
    setNewStudentPrivateDays([])
    setNewStudentPrivateTime('17:00')
    setAddingStudent(false)
    setEditingBatchAddStudent(null)
    setShowAddNewStudent(false)
    fetchData()
  }

  const assignStudents = async () => {
    if (!selectedBatch || selectedStudents.length === 0) {
      showMessage('Select batch and students', 'error')
      return
    }

    const { error } = await supabase
      .from('students')
      .update({
        batch_id: selectedBatch.id,
        batch_name: selectedBatch.batch_name,
        student_type: 'batch'
      })
      .in('id', selectedStudents)

    if (error) {
      showMessage('Failed to assign: ' + error.message, 'error')
      return
    }

    showMessage(`Assigned ${selectedStudents.length} students!`)
    setSelectedStudents([])
    setShowAddStudents(false)
    fetchData()
  }

  const removeFromBatch = async (studentId) => {
    const { error } = await supabase
      .from('students')
      .update({ batch_id: null, batch_name: null, student_type: 'private' })
      .eq('id', studentId)

    if (error) {
      showMessage('Failed to remove: ' + error.message, 'error')
      return
    }
    showMessage('Student removed from batch')
    fetchData()
  }

  const toggleStudent = (id) => {
    setSelectedStudents(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id])
  }

  const unassignedStudents = students.filter(s => !s.batch_id && s.student_type !== 'batch')
  const batchStudents = selectedBatch ? students.filter(s => s.batch_id === selectedBatch.id) : []

  const getBatchStats = (batchId) => {
    return students.filter(s => s.batch_id === batchId).length
  }

  const getBatchStudents = (batchId) => {
    return students.filter(s => s.batch_id === batchId)
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="text-indigo-400"><Icons.Calendar /></div>
          <h2 className="text-2xl font-black text-white">Batch Manager</h2>
        </div>

        {message && (
          <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 border
            ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-green-500/20 text-green-400 border-green-500/30'}`}>
            {message.type === 'success' ? <Icons.Check /> : <Icons.X />}
            {message.text}
          </div>
        )}

        <div className="flex gap-2 mb-6 bg-slate-800/50 p-1 rounded-xl">
          <button onClick={() => setActiveTab('batches')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'batches' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}>Batches</button>
          <button onClick={() => setActiveTab('students')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'students' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}>Manage Students</button>
          <button onClick={() => setActiveTab('activity')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'activity' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}><Icons.Activity /> Activity</button>
        </div>

        {/* BATCHES TAB */}
        {activeTab === 'batches' && (
          <div className="space-y-6">
            <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
              <h3 className="text-lg font-bold text-white mb-4">Create New Batch</h3>
              <div className="space-y-4">
                <input type="text" placeholder="Batch Name (e.g., Tirumala Morning)" value={newBatchName} onChange={(e) => setNewBatchName(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white" />
                <div>
                  <label className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-2 block">Class Days *</label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS.map(day => (
                      <button key={day} onClick={() => toggleDay(day)} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${selectedDays.includes(day) ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                        {selectedDays.includes(day) && <span className="mr-1">✓</span>}{day}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Class Time</label>
                    <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3">
                      <Icons.Clock />
                      <input type="time" value={classTime} onChange={(e) => setClassTime(e.target.value)} className="w-full bg-transparent p-3 outline-none text-white" />
                    </div>
                  </div>
                  <div>
                    <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Duration (mins)</label>
                    <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3">
                      <Icons.Timer />
                      <input type="number" value={classDuration} onChange={(e) => setClassDuration(e.target.value)} min="15" max="240" className="w-full bg-transparent p-3 outline-none text-white" />
                    </div>
                  </div>
                </div>
                <button onClick={createBatch} className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2">
                  <Icons.Plus /> Create Batch
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white mb-4">Existing Batches ({batches.length})</h3>
              <div className="space-y-3">
                {batches.map(batch => (
                  <div key={batch.id} className="bg-slate-800/50 rounded-xl p-4 border border-slate-800">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        {editingBatch === batch.id ? (
                          <div className="space-y-3">
                            <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-indigo-500" autoFocus />
                            <div className="flex flex-wrap gap-2">
                              {DAYS.map(day => (
                                <button key={day} onClick={() => toggleEditDay(day)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${editDays.includes(day) ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>
                                  {editDays.includes(day) && <span className="mr-1">✓</span>}{day}
                                </button>
                              ))}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="flex items-center gap-2 bg-slate-700 border border-slate-600 rounded-lg px-2">
                                <Icons.Clock />
                                <input type="time" value={editTime} onChange={(e) => setEditTime(e.target.value)} className="w-full bg-transparent py-2 outline-none text-white text-sm" />
                              </div>
                              <div className="flex items-center gap-2 bg-slate-700 border border-slate-600 rounded-lg px-2">
                                <Icons.Timer />
                                <input type="number" value={editDuration} onChange={(e) => setEditDuration(e.target.value)} className="w-full bg-transparent py-2 outline-none text-white text-sm" />
                              </div>
                            </div>

                            {/* Students in this batch (while editing) */}
                            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-slate-400 text-sm font-semibold">Students ({getBatchStudents(batch.id).length})</span>
                                <button onClick={() => setEditingBatchAddStudent(editingBatchAddStudent === batch.id ? null : batch.id)} className="text-green-400 text-xs font-semibold hover:text-green-300 flex items-center gap-1">
                                  <Icons.Plus /> {editingBatchAddStudent === batch.id ? 'Hide' : 'Add Student'}
                                </button>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {getBatchStudents(batch.id).map(student => (
                                  <div key={student.id} className="flex items-center gap-2 bg-green-500/10 text-green-400 px-2 py-1 rounded text-xs border border-green-500/20">
                                    <span>{student.name}</span>
                                    <button onClick={() => removeFromBatch(student.id)} className="hover:text-red-400"><Icons.X /></button>
                                  </div>
                                ))}
                                {getBatchStudents(batch.id).length === 0 && <span className="text-slate-500 text-xs">No students yet</span>}
                              </div>
                            </div>

                            {/* Inline Add Student Form (while editing batch) */}
                            {editingBatchAddStudent === batch.id && (
                              <div className="bg-green-500/5 rounded-lg p-3 border border-green-500/20 space-y-3">
                                <p className="text-green-400 text-sm font-semibold">Add New Student to {batch.batch_name}</p>

                                {/* Student Type Toggle */}
                                <div className="flex gap-2 mb-2">
                                  <button onClick={() => setNewStudentType('batch')} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${newStudentType === 'batch' ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                                    <Icons.Users /> Batch Student
                                  </button>
                                  <button onClick={() => setNewStudentType('private')} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${newStudentType === 'private' ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-400'}`}>
                                    <Icons.Lock /> Private Student
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <input type="text" placeholder="Name *" value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-green-500" />
                                  <input type="text" placeholder="Lichess (optional)" value={newStudentLichess} onChange={(e) => setNewStudentLichess(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-green-500" />
                                  <input type="number" placeholder="Rating" value={newStudentRating} onChange={(e) => setNewStudentRating(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-green-500" />
                                  <input type="text" placeholder="Parent WhatsApp" value={newStudentParent} onChange={(e) => setNewStudentParent(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-green-500" />
                                </div>

                                {/* Private Schedule (only if private) */}
                                {newStudentType === 'private' && (
                                  <div className="bg-purple-500/5 rounded-lg p-3 border border-purple-500/20">
                                    <p className="text-purple-400 text-xs font-semibold mb-2">Private Schedule</p>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                      {DAYS.map(day => (
                                        <button key={day} onClick={() => togglePrivateDay(day)} className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all border ${newStudentPrivateDays.includes(day) ? 'bg-purple-500/20 text-purple-400 border-purple-500/40' : 'bg-slate-700 text-slate-400 border-slate-600'}`}>
                                          {newStudentPrivateDays.includes(day) && <span className="mr-1">✓</span>}{day}
                                        </button>
                                      ))}
                                    </div>
                                    <div className="flex items-center gap-2 bg-slate-700 border border-slate-600 rounded-lg px-2">
                                      <Icons.Clock />
                                      <input type="time" value={newStudentPrivateTime} onChange={(e) => setNewStudentPrivateTime(e.target.value)} className="w-full bg-transparent py-2 outline-none text-white text-sm" />
                                    </div>
                                  </div>
                                )}

                                <div className="flex gap-2">
                                  <button onClick={() => addNewStudent(batch)} disabled={addingStudent || !newStudentName.trim()} className="bg-green-500 hover:bg-green-600 disabled:bg-green-500/50 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-1">
                                    {addingStudent ? '⏳' : <Icons.Plus />} Add {newStudentType === 'private' ? 'Private' : 'Batch'} Student
                                  </button>
                                  <button onClick={() => { setEditingBatchAddStudent(null); setNewStudentName(''); setNewStudentLichess(''); setNewStudentRating(''); setNewStudentParent(''); setNewStudentType('batch') }} className="text-slate-400 hover:text-white text-sm px-3 py-2">
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}

                            <div className="flex gap-2">
                              <button onClick={() => saveEdit(batch.id)} className="bg-green-500/20 text-green-400 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-500/30 transition-colors flex items-center gap-1"><Icons.Check /> Save</button>
                              <button onClick={() => { setEditingBatch(null); setEditingBatchAddStudent(null); setEditName(''); setEditDays([]) }} className="bg-red-500/20 text-red-400 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-500/30 transition-colors">Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <h4 className="text-white font-bold text-lg">{batch.batch_name}</h4>
                            <div className="flex flex-wrap items-center gap-3 mt-2">
                              <span className="flex items-center gap-1 text-slate-400 text-sm"><Icons.Calendar />{batch.class_days?.join(', ') || 'No days set'}</span>
                              <span className="flex items-center gap-1 text-slate-400 text-sm"><Icons.Clock />{batch.class_time || 'No time set'}</span>
                              <span className="flex items-center gap-1 text-slate-400 text-sm"><Icons.Timer />{batch.class_duration || 60} min</span>
                              <span className="flex items-center gap-1 text-indigo-400 text-sm font-semibold"><Icons.Users />{getBatchStats(batch.id)} students</span>
                            </div>
                          </>
                        )}
                      </div>
                      {editingBatch !== batch.id && (
                        <div className="flex items-center gap-2">
                          <button onClick={() => startEdit(batch)} className="bg-slate-700 hover:bg-slate-600 text-slate-300 p-2 rounded-lg transition-colors"><Icons.Edit /></button>
                          <button onClick={() => deleteBatch(batch.id)} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-lg transition-colors"><Icons.Trash /></button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {batches.length === 0 && <p className="text-slate-500 text-center py-8">No batches yet. Create one above!</p>}
              </div>
            </div>
          </div>
        )}

        {/* MANAGE STUDENTS TAB */}
        {activeTab === 'students' && (
          <div className="space-y-6">
            <div>
              <label className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-2 block">Select Batch</label>
              <div className="flex flex-wrap gap-2">
                {batches.map(batch => (
                  <button key={batch.id} onClick={() => { setSelectedBatch(batch); setShowAddStudents(false); setShowAddNewStudent(false); setSelectedStudents([]) }} className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${selectedBatch?.id === batch.id ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
                    <div className="flex items-center gap-2"><Icons.Users />{batch.batch_name}<span className="bg-white/20 px-2 py-0.5 rounded-full text-xs">{getBatchStats(batch.id)}</span></div>
                  </button>
                ))}
              </div>
            </div>

            {selectedBatch && (
              <>
                <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">Students in {selectedBatch.batch_name}</h3>
                      <p className="text-slate-400 text-sm mt-1">{batchStudents.length} student{batchStudents.length !== 1 ? 's' : ''} assigned</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setShowAddNewStudent(!showAddNewStudent); setShowAddStudents(false) }} className="bg-green-500/10 hover:bg-green-500/20 text-green-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 border border-green-500/20"><Icons.Plus /> New Student</button>
                      <button onClick={() => { setShowAddStudents(!showAddStudents); setShowAddNewStudent(false) }} className="bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 border border-indigo-500/20"><Icons.UserPlus /> {showAddStudents ? 'Hide' : 'Add Existing'}</button>
                    </div>
                  </div>

                  {batchStudents.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {batchStudents.map(student => (
                        <div key={student.id} className="flex items-center gap-2 bg-green-500/10 text-green-400 px-3 py-2 rounded-lg border border-green-500/20">
                          <span className="font-medium text-sm">{student.name}</span>
                          <span className="text-xs text-green-300/70">{student.rating || 'N/A'}</span>
                          <button onClick={() => removeFromBatch(student.id)} className="hover:text-red-400 transition-colors ml-1"><Icons.X /></button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm">No students assigned yet.</p>
                  )}
                </div>

                {/* Add NEW Student Inline Form */}
                {showAddNewStudent && (
                  <div className="bg-green-500/5 rounded-xl p-5 border border-green-500/20">
                    <h3 className="text-lg font-bold text-white mb-4">Add New Student to {selectedBatch.batch_name}</h3>

                    {/* Student Type Toggle */}
                    <div className="flex gap-2 mb-4">
                      <button onClick={() => setNewStudentType('batch')} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${newStudentType === 'batch' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                        <Icons.Users /> Batch Student
                      </button>
                      <button onClick={() => setNewStudentType('private')} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 ${newStudentType === 'private' ? 'bg-purple-500 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                        <Icons.Lock /> Private Student
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Student Name *</label>
                        <input type="text" placeholder="e.g., Arjun Nair" value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !addingStudent && addNewStudent(selectedBatch)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-green-500 transition-colors text-white" />
                      </div>
                      <div>
                        <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Lichess Username</label>
                        <input type="text" placeholder="e.g., MagnusCarlsen" value={newStudentLichess} onChange={(e) => setNewStudentLichess(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-green-500 transition-colors text-white" />
                      </div>
                      <div>
                        <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Rating (optional)</label>
                        <input type="number" placeholder="Auto-fetched from Lichess or enter manually" value={newStudentRating} onChange={(e) => setNewStudentRating(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-green-500 transition-colors text-white" />
                      </div>
                      <div>
                        <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Parent WhatsApp</label>
                        <input type="text" placeholder="+91..." value={newStudentParent} onChange={(e) => setNewStudentParent(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-green-500 transition-colors text-white" />
                      </div>
                    </div>

                    {/* Private Schedule (only if private) */}
                    {newStudentType === 'private' && (
                      <div className="bg-purple-500/5 rounded-xl p-4 border border-purple-500/20 mb-4">
                        <h4 className="text-purple-400 font-bold text-sm mb-3 flex items-center gap-2"><Icons.Lock /> Private Schedule</h4>
                        <div className="mb-3">
                          <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-2 block">Class Days</label>
                          <div className="flex flex-wrap gap-2">
                            {DAYS.map(day => (
                              <button key={day} onClick={() => togglePrivateDay(day)} className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all border ${newStudentPrivateDays.includes(day) ? 'bg-purple-500/20 text-purple-400 border-purple-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                                {newStudentPrivateDays.includes(day) && <span className="mr-1">✓</span>}{day}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Class Time</label>
                          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 w-fit">
                            <Icons.Clock />
                            <input type="time" value={newStudentPrivateTime} onChange={(e) => setNewStudentPrivateTime(e.target.value)} className="bg-transparent py-3 outline-none text-white" />
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button onClick={() => addNewStudent(selectedBatch)} disabled={addingStudent || !newStudentName.trim()} className="bg-green-500 hover:bg-green-600 disabled:bg-green-500/50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2">
                        {addingStudent ? '⏳ Adding...' : <><Icons.Plus /> Add {newStudentType === 'private' ? 'Private' : 'Batch'} Student</>}
                      </button>
                      <button onClick={() => { setShowAddNewStudent(false); setNewStudentName(''); setNewStudentLichess(''); setNewStudentRating(''); setNewStudentParent(''); setNewStudentType('batch'); setNewStudentPrivateDays([]) }} className="text-slate-400 hover:text-white px-4 py-3 rounded-xl font-semibold transition-colors">
                        Cancel
                      </button>
                    </div>
                    <p className="text-slate-500 text-xs mt-3">If Lichess username is provided, rating will be auto-fetched. Otherwise enter manually.</p>
                  </div>
                )}

                {/* Add EXISTING Students Panel */}
                {showAddStudents && (
                  <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
                    <h3 className="text-lg font-bold text-white mb-4">Add Existing Students to {selectedBatch.batch_name}</h3>
                    <p className="text-slate-400 text-sm mb-3">{unassignedStudents.length} unassigned student{unassignedStudents.length !== 1 ? 's' : ''} available</p>
                    {unassignedStudents.length > 0 ? (
                      <>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-4">
                          {unassignedStudents.map(student => (
                            <button key={student.id} onClick={() => toggleStudent(student.id)} className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${selectedStudents.includes(student.id) ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'}`}>
                              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${selectedStudents.includes(student.id) ? 'bg-indigo-500 border-indigo-500' : 'border-slate-600'}`}>
                                {selectedStudents.includes(student.id) && <Icons.Check />}
                              </div>
                              <div className="min-w-0">
                                <span className="font-semibold text-sm block truncate">{student.name}</span>
                                <span className="text-xs opacity-60">{student.rating || 'No rating'}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                        {selectedStudents.length > 0 && (
                          <div className="flex items-center gap-4">
                            <button onClick={assignStudents} className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"><Icons.UserPlus /> Assign {selectedStudents.length} Student{selectedStudents.length !== 1 ? 's' : ''}</button>
                            <button onClick={() => setSelectedStudents([])} className="text-slate-400 hover:text-white text-sm font-semibold">Clear selection</button>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-slate-500">All students are already assigned to batches!</p>
                        <p className="text-slate-600 text-sm mt-1">Use "New Student" button above to create and assign a new student.</p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {!selectedBatch && batches.length > 0 && (
              <p className="text-slate-500 text-center py-8">Select a batch above to manage its students</p>
            )}
          </div>
        )}

        {/* ACTIVITY TAB */}
        {activeTab === 'activity' && (
          <BatchActivityPanel batch={selectedBatch} students={students} />
        )}
      </div>

      {/* Batch Activity Panel (when batch selected but on activity tab) */}
      {activeTab === 'activity' && !selectedBatch && (
        <div className="mt-6">
          <p className="text-slate-500 text-center py-8 bg-slate-900 border border-slate-800 rounded-2xl">Select a batch from the "Manage Students" tab first, then view activity here.</p>
        </div>
      )}
    </div>
  )
}

export default BatchManager