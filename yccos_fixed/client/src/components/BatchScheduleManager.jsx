import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const Icons = {
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Edit: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>,
  Users: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>,
  Clock: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Loader: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  ChevronDown: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>,
  ChevronUp: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>,
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const BatchScheduleManager = () => {
  const [batches, setBatches] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState(null)
  const [activeTab, setActiveTab] = useState('batches') // 'batches' | 'students'

  // Batch form
  const [newBatchName, setNewBatchName] = useState('')
  const [selectedDays, setSelectedDays] = useState([])
  const [classTime, setClassTime] = useState('17:00')
  const [duration, setDuration] = useState(60)

  // Student assignment
  const [selectedBatch, setSelectedBatch] = useState(null)
  const [selectedStudents, setSelectedStudents] = useState([])

  // Editing
  const [editingBatch, setEditingBatch] = useState(null)
  const [editName, setEditName] = useState('')

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    
    // Load batches with their schedules
    const { data: batchData, error: batchError } = await supabase
      .from('batches')
      .select('*, class_schedule(*)')
      .order('batch_name')

    if (batchError) {
      console.error('Error loading batches:', batchError)
      showMessage('Failed to load batches', 'error')
    }

    // Load all unassigned students
    const { data: studentData, error: studentError } = await supabase
      .from('students')
      .select('*')
      .order('name')

    if (studentError) {
      console.error('Error loading students:', studentError)
    }

    setBatches(batchData || [])
    setStudents(studentData || [])
    setLoading(false)
  }

  // Create new batch with schedule
  const createBatch = async () => {
    if (!newBatchName.trim()) {
      showMessage('Enter batch name', 'error')
      return
    }
    if (selectedDays.length === 0) {
      showMessage('Select at least one class day', 'error')
      return
    }

    // 1. Create batch
    const { data: newBatch, error: batchError } = await supabase
      .from('batches')
      .insert([{ batch_name: newBatchName.trim() }])
      .select()
      .single()

    if (batchError) {
      showMessage('Failed to create batch', 'error')
      return
    }

    // 2. Create schedule for each selected day
    const scheduleInserts = selectedDays.map(day => ({
      batch_id: newBatch.id,
      day_of_week: day,
      start_time: classTime,
      duration_minutes: parseInt(duration),
    }))

    const { error: scheduleError } = await supabase
      .from('class_schedule')
      .insert(scheduleInserts)

    if (scheduleError) {
      showMessage('Batch created but schedule failed', 'error')
      console.error(scheduleError)
    } else {
      showMessage(`Created "${newBatchName}" with ${selectedDays.length} class days!`)
    }

    setNewBatchName('')
    setSelectedDays([])
    setClassTime('17:00')
    setDuration(60)
    loadData()
  }

  // Delete batch
  const deleteBatch = async (id) => {
    const confirm = window.confirm('Delete this batch? All students will become unassigned.')
    if (!confirm) return

    // Students will have batch_id set to null automatically (ON DELETE SET NULL if configured, or we do it manually)
    const { error } = await supabase
      .from('batches')
      .delete()
      .eq('id', id)

    if (error) {
      showMessage('Failed to delete batch', 'error')
      return
    }

    showMessage('Batch deleted')
    loadData()
  }

  // Rename batch
  const renameBatch = async (id) => {
    if (!editName.trim()) return

    const { error } = await supabase
      .from('batches')
      .update({ batch_name: editName.trim() })
      .eq('id', id)

    if (error) {
      showMessage('Failed to rename', 'error')
      return
    }

    setEditingBatch(null)
    setEditName('')
    showMessage('Batch renamed')
    loadData()
  }

  // Toggle day selection
  const toggleDay = (day) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    )
  }

  // Assign students to batch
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
      showMessage('Failed to assign students', 'error')
      return
    }

    showMessage(`Assigned ${selectedStudents.length} students to ${selectedBatch.batch_name}`)
    setSelectedStudents([])
    loadData()
  }

  // Remove student from batch
  const removeFromBatch = async (studentId) => {
    const { error } = await supabase
      .from('students')
      .update({ batch_id: null })
      .eq('id', studentId)

    if (error) {
      showMessage('Failed to remove student', 'error')
      return
    }

    showMessage('Student removed from batch')
    loadData()
  }

  // Toggle student selection
  const toggleStudent = (id) => {
    setSelectedStudents(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    )
  }

  // Select all unassigned students
  const selectAllUnassigned = () => {
    const unassigned = students.filter(s => !s.batch_id).map(s => s.id)
    setSelectedStudents(prev => 
      prev.length === unassigned.length ? [] : unassigned
    )
  }

  const unassignedStudents = students.filter(s => !s.batch_id)
  const batchStudents = selectedBatch 
    ? students.filter(s => s.batch_id === selectedBatch.id)
    : []

  if (loading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 flex items-center justify-center">
        <div className="text-slate-500 flex items-center gap-2">
          <Icons.Loader />
          Loading...
        </div>
      </div>
    )
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="text-indigo-400"><Icons.Calendar /></div>
          <h2 className="text-2xl font-black text-white">Batch & Schedule Manager</h2>
        </div>
      </div>

      {message && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2
          ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
          {message.type === 'success' ? <Icons.Check /> : <Icons.X />}
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-slate-800/50 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('batches')}
          className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all
            ${activeTab === 'batches' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <Icons.Calendar />
            Batches & Schedule
          </div>
        </button>
        <button
          onClick={() => setActiveTab('students')}
          className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all
            ${activeTab === 'students' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          <div className="flex items-center justify-center gap-2">
            <Icons.Users />
            Assign Students
          </div>
        </button>
      </div>

      {/* === BATCHES TAB === */}
      {activeTab === 'batches' && (
        <div className="space-y-6">
          {/* Create New Batch */}
          <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
            <h3 className="text-lg font-bold text-white mb-4">Create New Batch</h3>
            
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Batch Name (e.g., Tirumala)"
                value={newBatchName}
                onChange={(e) => setNewBatchName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white"
              />

              <div>
                <label className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-2 block">
                  Class Days
                </label>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map(day => (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border
                        ${selectedDays.includes(day)
                          ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                        }`}
                    >
                      {selectedDays.includes(day) && <span className="mr-1">✓</span>}
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Class Time</label>
                  <input
                    type="time"
                    value={classTime}
                    onChange={(e) => setClassTime(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Duration (min)</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    min="15"
                    max="300"
                    step="15"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white"
                  />
                </div>
              </div>

              <button
                onClick={createBatch}
                className="bg-indigo-500 hover:bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
              >
                <Icons.Plus />
                Create Batch
              </button>
            </div>
          </div>

          {/* Existing Batches */}
          <div>
            <h3 className="text-lg font-bold text-white mb-4">Existing Batches ({batches.length})</h3>
            <div className="space-y-3">
              {batches.map(batch => (
                <div key={batch.id} className="bg-slate-800/50 rounded-xl p-4 border border-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      {editingBatch === batch.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && renameBatch(batch.id)}
                            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-indigo-500"
                            autoFocus
                          />
                          <button onClick={() => renameBatch(batch.id)} className="text-green-400 hover:text-green-300 p-1">
                            <Icons.Check />
                          </button>
                          <button onClick={() => { setEditingBatch(null); setEditName('') }} className="text-red-400 hover:text-red-300 p-1">
                            <Icons.X />
                          </button>
                        </div>
                      ) : (
                        <h4 className="text-white font-bold text-lg">{batch.batch_name}</h4>
                      )}
                      
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1 text-slate-400 text-sm">
                          <Icons.Calendar />
                          {batch.class_schedule?.map(s => s.day_of_week).join(', ') || 'No days set'}
                        </div>
                        <div className="flex items-center gap-1 text-slate-400 text-sm">
                          <Icons.Clock />
                          {batch.class_schedule?.[0]?.start_time || '--:--'} ({batch.class_schedule?.[0]?.duration_minutes || 60} min)
                        </div>
                        <div className="flex items-center gap-1 text-slate-400 text-sm">
                          <Icons.Users />
                          {students.filter(s => s.batch_id === batch.id).length} students
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { setEditingBatch(batch.id); setEditName(batch.batch_name) }}
                        className="bg-slate-700 hover:bg-slate-600 text-slate-300 p-2 rounded-lg transition-colors"
                      >
                        <Icons.Edit />
                      </button>
                      <button
                        onClick={() => deleteBatch(batch.id)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-lg transition-colors"
                      >
                        <Icons.Trash />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              
              {batches.length === 0 && (
                <p className="text-slate-500 text-center py-8">No batches yet. Create your first one above!</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* === STUDENTS TAB === */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          {/* Select Batch */}
          <div>
            <label className="text-slate-500 text-sm uppercase tracking-wider font-semibold mb-2 block">Select Batch</label>
            <div className="flex flex-wrap gap-2">
              {batches.map(batch => (
                <button
                  key={batch.id}
                  onClick={() => setSelectedBatch(batch)}
                  className={`px-5 py-2.5 rounded-xl font-semibold transition-all
                    ${selectedBatch?.id === batch.id
                      ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                >
                  {batch.batch_name}
                  <span className="ml-2 text-xs opacity-70">
                    ({students.filter(s => s.batch_id === batch.id).length})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {selectedBatch && (
            <>
              {/* Current Students in Batch */}
              <div>
                <h3 className="text-lg font-bold text-white mb-3">
                  Students in {selectedBatch.batch_name}
                </h3>
                {batchStudents.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {batchStudents.map(student => (
                      <div key={student.id} className="flex items-center gap-2 bg-green-500/10 text-green-400 px-3 py-2 rounded-lg border border-green-500/20">
                        <span className="font-medium text-sm">{student.name}</span>
                        <button
                          onClick={() => removeFromBatch(student.id)}
                          className="hover:text-red-400 transition-colors"
                        >
                          <Icons.X />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 text-sm">No students assigned yet</p>
                )}
              </div>

              {/* Add Students */}
              <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">Add Students</h3>
                  <button
                    onClick={selectAllUnassigned}
                    className="text-indigo-400 text-sm font-semibold hover:text-indigo-300"
                  >
                    {selectedStudents.length === unassignedStudents.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>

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
                              : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                            }`}
                        >
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all
                            ${selectedStudents.includes(student.id)
                              ? 'bg-indigo-500 border-indigo-500'
                              : 'border-slate-600'
                            }`}>
                            {selectedStudents.includes(student.id) && <Icons.Check />}
                          </div>
                          <div>
                            <p className="font-semibold text-sm">{student.name}</p>
                            <p className="text-xs opacity-70">{student.lichess_username || 'No username'}</p>
                          </div>
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={assignStudents}
                      disabled={selectedStudents.length === 0}
                      className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/50 disabled:cursor-not-allowed 
                                 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
                    >
                      <Icons.Plus />
                      Assign {selectedStudents.length} Student{selectedStudents.length !== 1 ? 's' : ''}
                    </button>
                  </>
                ) : (
                  <p className="text-slate-500 text-center py-8">All students are already assigned to batches!</p>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default BatchScheduleManager