import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const StudentCard = ({ student, onOpen, onDelete }) => {
  const [isHovered, setIsHovered] = useState(false)
  const [attendanceStats, setAttendanceStats] = useState({ present: 0, total: 0 })

  // Load attendance stats
  useEffect(() => {
    const loadAttendance = async () => {
      const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
      const { data } = await supabase
        .from('attendance')
        .select('*')
        .eq('student_id', student.id)
        .gte('class_date', startOfMonth)
      
      const present = data?.filter(a => a.status === 'present').length || 0
      setAttendanceStats({ present, total: data?.length || 0 })
    }
    loadAttendance()
  }, [student.id])

  // Get initials (e.g., "Yash Patel" → "YP")
  const initials = student.name
    ? student.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '??'

  // Rating color coding
  const getRatingColor = (rating) => {
    if (!rating || rating === 0) return 'text-slate-400'
    if (rating >= 2000) return 'text-purple-400' // Expert
    if (rating >= 1800) return 'text-yellow-400' // Strong
    if (rating >= 1400) return 'text-indigo-400' // Intermediate
    if (rating >= 1000) return 'text-green-400'  // Beginner
    return 'text-slate-300'
  }

  // Status badge styling
  const getStatusStyle = (status) => {
    if (!status) return 'bg-slate-700/50 text-slate-300 border-slate-600'
    const s = status.toLowerCase()
    if (s === 'active') 
      return 'bg-green-500/20 text-green-400 border-green-500/30'
    if (s === 'inactive') 
      return 'bg-red-500/20 text-red-400 border-red-500/30'
    if (s === 'trial') 
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
    return 'bg-slate-700/50 text-slate-300 border-slate-600'
  }

  // Delete with confirmation
  const handleDelete = (e) => {
    e.stopPropagation()
    const confirmed = window.confirm(
      `Delete ${student.name}?\n\nThis action cannot be undone.`
    )
    if (confirmed) onDelete(student.id)
  }

  // Handle card click
  const handleCardClick = () => {
    onOpen(student)
  }

  return (
    <div
      className="bg-slate-900 border border-slate-800 rounded-2xl p-5 
                 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/10 
                 transition-all duration-300 cursor-pointer group"
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >

      {/* Top Row: Avatar + Info + Actions */}
      <div className="flex items-start justify-between gap-4">

        <div className="flex items-center gap-4">

          {/* Avatar with gradient */}
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 
                          flex items-center justify-center text-white text-xl font-black flex-shrink-0
                          group-hover:scale-105 transition-transform duration-300">
            {initials}
          </div>

          <div className="min-w-0">

            {/* Name + Status Badge */}
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-black text-white truncate">
                {student.name}
              </h2>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${getStatusStyle(student.status)}`}>
                {student.status || 'Active'}
              </span>
            </div>

            {/* Lichess Username */}
            <p className="text-slate-400 text-sm mt-1">
              {student.lichess_username ? (
                <span className="flex items-center gap-1">
                  ♟️ {student.lichess_username}
                </span>
              ) : (
                <span className="text-slate-600 italic">No Lichess username</span>
              )}
            </p>

            {/* Batch */}
            <p className="text-cyan-400 text-sm font-semibold mt-1">
              📚 {student.batch_name || 'Unassigned'}
            </p>

            {/* Attendance Badge - NEW */}
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                ${attendanceStats.total === 0 ? 'bg-slate-700/50 text-slate-400' :
                  attendanceStats.present >= attendanceStats.total * 0.8 ? 'bg-green-500/20 text-green-400' :
                  attendanceStats.present >= attendanceStats.total * 0.6 ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'}`}>
                📅 {attendanceStats.present}/{attendanceStats.total} this month
              </span>
            </div>

          </div>

        </div>

        {/* Rating - Big & Color-Coded */}
        <div className="text-right flex-shrink-0">
          <p className="text-slate-500 text-xs uppercase tracking-wider">Rating</p>
          <p className={`text-3xl font-black ${getRatingColor(student.rating)}`}>
            {student.rating || '—'}
          </p>
        </div>

      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 mt-5 pt-4 border-t border-slate-800">

        <button
          onClick={(e) => {
            e.stopPropagation()
            onOpen(student)
          }}
          className="flex-1 bg-indigo-500/10 hover:bg-indigo-500/20 
                     text-indigo-400 hover:text-indigo-300 
                     px-4 py-2.5 rounded-xl font-semibold text-sm
                     border border-indigo-500/20 transition-all duration-200"
        >
          View Profile
        </button>

        <button
          onClick={handleDelete}
          className="bg-red-500/10 hover:bg-red-500/20 
                     text-red-400 hover:text-red-300 
                     px-4 py-2.5 rounded-xl font-semibold text-sm
                     border border-red-500/20 transition-all duration-200"
        >
          🗑️
        </button>

      </div>

    </div>
  )
}

export default StudentCard