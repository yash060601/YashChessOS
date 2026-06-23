import { useState } from 'react'
import { supabase } from '../lib/supabase'

const Icons = {
  User: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>,
  Clock: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  DollarSign: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Loader: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const PrivateStudentManager = ({ students, setStudents, fetchData }) => {
  const [activeTab, setActiveTab] = useState('list')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [message, setMessage] = useState(null)

  // Session form
  const [sessionDate, setSessionDate] = useState('')
  const [sessionTime, setSessionTime] = useState('17:00')
  const [sessionDuration, setSessionDuration] = useState(60)
  const [sessionTopic, setSessionTopic] = useState('')
  const [sessionFee, setSessionFee] = useState('')
  const [sessionStatus, setSessionStatus] = useState('scheduled')

  // Student schedule form
  const [scheduleDays, setScheduleDays] = useState([])
  const [scheduleTime, setScheduleTime] = useState('17:00')

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  const privateStudents = students.filter(s => s.student_type === 'private' || !s.batch_id)

  const toggleDay = (day) => {
    setScheduleDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day])
  }

  const saveSchedule = async () => {
    if (!selectedStudent) return
    if (scheduleDays.length === 0) {
      showMessage('Select at least one day', 'error')
      return
    }

    const { error } = await supabase
      .from('students')
      .update({
        private_schedule_days: scheduleDays,
        private_schedule_time: scheduleTime,
      })
      .eq('id', selectedStudent.id)

    if (error) {
      showMessage('Failed to save schedule', 'error')
      return
    }

    showMessage('Schedule saved!')
    fetchData()
  }

  const logSession = async () => {
    if (!selectedStudent || !sessionDate) {
      showMessage('Select student and date', 'error')
      return
    }

    const { error } = await supabase
      .from('private_sessions')
      .insert([{
        student_id: selectedStudent.id,
        session_date: sessionDate,
        session_time: sessionTime,
        duration_minutes: parseInt(sessionDuration),
        topic: sessionTopic,
        fee: parseFloat(sessionFee) || 0,
        status: sessionStatus,
      }])

    if (error) {
      showMessage('Failed to log session', 'error')
      console.error(error)
      return
    }

    showMessage('Session logged!')
    setSessionDate('')
    setSessionTopic('')
    setSessionFee('')
    setSessionStatus('scheduled')
    fetchData()
  }

  const markSessionComplete = async (sessionId) => {
    const { error } = await supabase
      .from('private_sessions')
      .update({ status: 'completed' })
      .eq('id', sessionId)

    if (error) {
      showMessage('Failed to update', 'error')
      return
    }

    showMessage('Marked as completed!')
    fetchData()
  }

  const deleteSession = async (sessionId) => {
    if (!window.confirm('Delete this session?')) return

    const { error } = await supabase
      .from('private_sessions')
      .delete()
      .eq('id', sessionId)

    if (error) {
      showMessage('Failed to delete', 'error')
      return
    }

    showMessage('Session deleted')
    fetchData()
  }

  const convertToPrivate = async (studentId) => {
    const { error } = await supabase
      .from('students')
      .update({ student_type: 'private', batch_id: null })
      .eq('id', studentId)

    if (error) {
      showMessage('Failed to convert', 'error')
      return
    }

    showMessage('Student converted to private!')
    fetchData()
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="text-purple-400"><Icons.User /></div>
        <h2 className="text-2xl font-black text-white">Private Students (1-on-1)</h2>
      </div>

      {message && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 border
          ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-green-500/20 text-green-400 border-green-500/30'}`}>
          {message.type === 'success' ? <Icons.Check /> : <Icons.X />}
          {message.text}
        </div>
      )}

      <div className="flex gap-2 mb-6 bg-slate-800/50 p-1 rounded-xl">
        <button onClick={() => setActiveTab('list')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'list' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:text-white'}`}>Private Students</button>
        <button onClick={() => setActiveTab('schedule')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'schedule' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:text-white'}`}>Schedule & Sessions</button>
        <button onClick={() => setActiveTab('convert')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'convert' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:text-white'}`}>Convert to Private</button>
      </div>

      {/* List Tab */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          {privateStudents.length > 0 ? (
            privateStudents.map(student => (
              <div key={student.id} className="bg-slate-800/50 rounded-xl p-4 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
                    {student.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  <div>
                    <h4 className="text-white font-bold">{student.name}</h4>
                    <p className="text-slate-400 text-sm">♟️ {student.lichess_username || 'No username'}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full border border-purple-500/30">Private</span>
                      {student.private_schedule_days && (
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Icons.Calendar /> {student.private_schedule_days?.join(', ')} at {student.private_schedule_time}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => { setSelectedStudent(student); setActiveTab('schedule') }}
                  className="bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all border border-purple-500/20"
                >
                  Manage
                </button>
              </div>
            ))
          ) : (
            <p className="text-slate-500 text-center py-8">No private students yet. Convert batch students or add new ones.</p>
          )}
        </div>
      )}

      {/* Schedule Tab */}
      {activeTab === 'schedule' && (
        <div className="space-y-6">
          {!selectedStudent ? (
            <p className="text-slate-500 text-center py-8">Select a student from the "Private Students" tab first</p>
          ) : (
            <>
              <div className="bg-purple-500/10 rounded-xl p-4 border border-purple-500/20">
                <h3 className="text-white font-bold mb-1">Managing: {selectedStudent.name}</h3>
                <p className="text-slate-400 text-sm">Set schedule and log sessions</p>
              </div>

              {/* Fixed Schedule */}
              <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
                <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Icons.Calendar /> Weekly Schedule
                </h4>
                <div className="flex flex-wrap gap-2 mb-4">
                  {DAYS.map(day => (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border
                        ${scheduleDays.includes(day) ? 'bg-purple-500/20 text-purple-400 border-purple-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}
                    >
                      {scheduleDays.includes(day) && <span className="mr-1">✓</span>}{day}
                    </button>
                  ))}
                </div>
                <div className="flex gap-4 mb-4">
                  <div className="flex-1">
                    <label className="text-slate-500 text-xs uppercase tracking-wider font-semibold mb-1 block">Time</label>
                    <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-purple-500 text-white" />
                  </div>
                </div>
                <button onClick={saveSchedule} className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2">
                  <Icons.Check /> Save Schedule
                </button>
              </div>

              {/* Log Session */}
              <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
                <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Icons.Plus /> Log New Session
                </h4>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <input type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-purple-500 text-white" />
                  <input type="time" value={sessionTime} onChange={(e) => setSessionTime(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-purple-500 text-white" />
                  <input type="number" placeholder="Duration (min)" value={sessionDuration} onChange={(e) => setSessionDuration(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-purple-500 text-white" />
                  <input type="number" placeholder="Fee (₹)" value={sessionFee} onChange={(e) => setSessionFee(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-purple-500 text-white" />
                </div>
                <input type="text" placeholder="Topic (e.g., Endgame Technique)" value={sessionTopic} onChange={(e) => setSessionTopic(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-purple-500 text-white mb-4" />
                <select value={sessionStatus} onChange={(e) => setSessionStatus(e.target.value)} className="bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-purple-500 text-white mb-4">
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="rescheduled">Rescheduled</option>
                </select>
                <button onClick={logSession} className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2">
                  <Icons.Plus /> Log Session
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Convert Tab */}
      {activeTab === 'convert' && (
        <div className="space-y-4">
          <p className="text-slate-400 text-sm mb-4">Convert batch students to private (1-on-1) students. They will be removed from their batch.</p>
          {students.filter(s => s.batch_id && s.student_type !== 'private').map(student => (
            <div key={student.id} className="bg-slate-800/50 rounded-xl p-4 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold">
                  {student.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div>
                  <h4 className="text-white font-bold">{student.name}</h4>
                  <p className="text-slate-400 text-sm">📚 {student.batch_name || 'Batch'} | ♟️ {student.lichess_username || 'No username'}</p>
                </div>
              </div>
              <button
                onClick={() => convertToPrivate(student.id)}
                className="bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all border border-purple-500/20"
              >
                Make Private
              </button>
            </div>
          ))}
          {students.filter(s => s.batch_id && s.student_type !== 'private').length === 0 && (
            <p className="text-slate-500 text-center py-8">All students are already private or unassigned</p>
          )}
        </div>
      )}
    </div>
  )
}

export default PrivateStudentManager