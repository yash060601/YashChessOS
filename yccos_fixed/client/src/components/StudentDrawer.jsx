import { useState } from 'react'
import { supabase } from '../lib/supabase'
import StudentActivityPanel from './StudentActivityPanel'
import HomeworkHistoryPanel from './HomeworkHistoryPanel'
import StudentQuickSummaryPanel from './StudentQuickSummaryPanel'
import NotesPanel from './NotesPanel'
import FeeTrackerPanel from './FeeTrackerPanel'
import AutoMonthlyReportPanel from './AutoMonthlyReportPanel'
import StudentBatchPanel from './StudentBatchPanel'
import ParentWhatsappReportPanel from './ParentWhatsappReportPanel'
import MonthlyTopicsPanel from './MonthlyTopicsPanel'
import AttendancePanel from './AttendancePanel'
import ReportHistoryPanel from './ReportHistoryPanel'
import AdvancedLichessPanel from './AdvancedLichessPanel'
import ClassLogPanel from './ClassLogPanel'
import RatingHistoryChart from './RatingHistoryChart'

const TABS = [
  { id: 'overview', label: '📊 Overview' },
  { id: 'attendance', label: '✅ Attendance' },
  { id: 'fees', label: '💰 Fees' },
  { id: 'rating', label: '📈 Rating' },
  { id: 'reports', label: '📄 Reports' },
  { id: 'notes', label: '📝 Notes' },
  { id: 'lichess', label: '♟ Lichess' },
]

const StudentDrawer = ({ student, onClose }) => {
  const [activeTab, setActiveTab] = useState('overview')

  if (!student) return null

  const statusColor = {
    active: 'bg-green-500/20 text-green-400 border-green-500/30',
    inactive: 'bg-slate-700 text-slate-400 border-slate-600',
    trial: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  }[student.status?.toLowerCase()] || 'bg-slate-700 text-slate-400 border-slate-600'

  const initials = student.name ? student.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2) : '??'

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full md:w-[720px] h-screen flex flex-col bg-slate-950 border-l border-slate-800 shadow-2xl">

        {/* Header */}
        <div className="border-b border-slate-800 p-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-black shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-black text-white truncate">{student.name}</h1>
              <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${statusColor}`}>
                {student.status || 'Active'}
              </span>
              {student.student_type === 'private' && (
                <span className="bg-purple-500/20 text-purple-400 text-xs px-2.5 py-1 rounded-full border border-purple-500/30 font-medium">
                  🔒 Private
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-1 flex-wrap">
              {student.lichess_username && (
                <a href={`https://lichess.org/@/${student.lichess_username}`} target="_blank" rel="noreferrer"
                  className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
                  ♟ @{student.lichess_username} ↗
                </a>
              )}
              {student.rating > 0 && (
                <span className="text-sm text-yellow-400 font-bold">⭐ {student.rating}</span>
              )}
              {student.batch_name && (
                <span className="text-sm text-cyan-400">📚 {student.batch_name}</span>
              )}
              {student.student_type === 'private' && student.private_schedule_days && (
                <span className="text-sm text-purple-400">
                  📅 {student.private_schedule_days.join(', ')} at {student.private_schedule_time}
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose}
            className="bg-slate-800 hover:bg-red-500/20 hover:text-red-400 text-slate-400 px-4 py-2 rounded-xl font-semibold text-sm transition-colors border border-slate-700">
            ✕ Close
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 px-4 pt-4 pb-2 border-b border-slate-800 overflow-x-auto shrink-0">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all
                ${activeTab === t.id ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'overview' && (
            <>
              <StudentQuickSummaryPanel student={student} />
              <StudentActivityPanel student={student} />
              <StudentBatchPanel student={student} />
              <ClassLogPanel student={student} />
            </>
          )}
          {activeTab === 'attendance' && (
            <AttendancePanel studentId={student.id} />
          )}
          {activeTab === 'fees' && (
            <FeeTrackerPanel student={student} />
          )}
          {activeTab === 'rating' && (
            <RatingHistoryChart student={student} />
          )}
          {activeTab === 'reports' && (
            <>
              <AutoMonthlyReportPanel student={student} />
              <ParentWhatsappReportPanel student={student} />
              <MonthlyTopicsPanel student={student} />
              <ReportHistoryPanel student={student} />
            </>
          )}
          {activeTab === 'notes' && (
            <>
              <NotesPanel studentId={student.id} />
              <HomeworkHistoryPanel studentId={student.id} />
            </>
          )}
          {activeTab === 'lichess' && (
            <AdvancedLichessPanel student={student} />
          )}
        </div>
      </div>
    </div>
  )
}

export default StudentDrawer