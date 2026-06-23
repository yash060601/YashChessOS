import { useState } from 'react'
import { supabase } from '../lib/supabase'

const Icons = {
  FileText: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>,
  Download: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10 12 15 17 10"/><path d="M12 15V3"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Loader: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  User: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
}

const StudentMonthlyReport = ({ students }) => {
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [reportData, setReportData] = useState(null)
  const [loading, setLoading] = useState(false)

  const generateReport = async () => {
    if (!selectedStudent) return
    setLoading(true)

    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const start = new Date(year, month, 1).toISOString().split('T')[0]
    const end = new Date(year, month + 1, 0).toISOString().split('T')[0]

    const { data: attendance } = await supabase
      .from('attendance')
      .select('*')
      .eq('student_id', selectedStudent.id)
      .gte('class_date', start)
      .lte('class_date', end)
      .order('class_date')

    const present = attendance?.filter(a => a.status === 'present') || []
    const absent = attendance?.filter(a => a.status === 'absent') || []
    const total = attendance?.length || 0
    const rate = total > 0 ? Math.round((present.length / total) * 100) : 0

    setReportData({
      student: selectedStudent,
      total,
      present: present.length,
      absent: absent.length,
      rate,
      presentDates: present.map(a => a.class_date),
      absentDates: absent.map(a => a.class_date),
      records: attendance || [],
    })

    setLoading(false)
  }

  const downloadCSV = () => {
    if (!reportData) return

    const monthYear = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    let csv = `Monthly Attendance Report - ${reportData.student.name} - ${monthYear}\n\n`
    csv += `Student: ${reportData.student.name}\n`
    csv += `Lichess: ${reportData.student.lichess_username || 'N/A'}\n`
    csv += `Batch: ${reportData.student.batch_name || 'Unassigned'}\n`
    csv += `Rating: ${reportData.student.rating || 'N/A'}\n\n`
    csv += 'Date,Day,Status,Topic\n'

    reportData.records.forEach(record => {
      const date = new Date(record.class_date)
      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' })
      csv += `${record.class_date},${dayName},${record.status},${record.topic || 'N/A'}\n`
    })

    csv += `\nSummary\n`
    csv += `Total Classes,${reportData.total}\n`
    csv += `Present,${reportData.present}\n`
    csv += `Absent,${reportData.absent}\n`
    csv += `Attendance %,${reportData.rate}%\n`

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `attendance-${reportData.student.name}-${monthYear}.csv`
    a.click()
  }

  const formatDate = (dateStr) => {
    const d = new Date(dateStr)
    return `${d.getDate()} ${d.toLocaleDateString('en-US', { month: 'short' })}`
  }

  const monthYear = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="text-indigo-400"><Icons.FileText /></div>
        <h2 className="text-2xl font-black text-white">Student Monthly Report</h2>
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        <select
          value={selectedStudent?.id || ''}
          onChange={(e) => {
            setSelectedStudent(students.find(s => s.id === parseInt(e.target.value)))
            setReportData(null)
          }}
          className="bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 text-white min-w-[250px]"
        >
          <option value="">Select Student</option>
          {students.map(student => (
            <option key={student.id} value={student.id}>
              {student.name} {student.batch_name ? `(${student.batch_name})` : ''}
            </option>
          ))}
        </select>

        <input
          type="month"
          value={`${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`}
          onChange={(e) => {
            const [y, m] = e.target.value.split('-')
            setCurrentDate(new Date(parseInt(y), parseInt(m) - 1))
            setReportData(null)
          }}
          className="bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 text-white"
        />

        <button
          onClick={generateReport}
          disabled={!selectedStudent || loading}
          className="bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold transition-all"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Icons.Loader />
              Generating...
            </span>
          ) : (
            'Generate Report'
          )}
        </button>
      </div>

      {reportData && (
        <div className="space-y-6">
          {/* Student Info Card */}
          <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-xl p-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl font-black">
                {reportData.student.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
              </div>
              <div>
                <h3 className="text-xl font-black text-white">{reportData.student.name}</h3>
                <p className="text-slate-400 text-sm">♟️ {reportData.student.lichess_username || 'No username'} | 📚 {reportData.student.batch_name || 'Unassigned'}</p>
                <p className="text-yellow-400 text-sm font-bold">⭐ Rating: {reportData.student.rating || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800 text-center">
              <p className="text-slate-500 text-xs uppercase tracking-wider">Total Classes</p>
              <p className="text-2xl font-black text-white mt-1">{reportData.total}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800 text-center">
              <p className="text-slate-500 text-xs uppercase tracking-wider">Present</p>
              <p className="text-2xl font-black text-green-400 mt-1">{reportData.present}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800 text-center">
              <p className="text-slate-500 text-xs uppercase tracking-wider">Absent</p>
              <p className="text-2xl font-black text-red-400 mt-1">{reportData.absent}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800 text-center">
              <p className="text-slate-500 text-xs uppercase tracking-wider">Attendance %</p>
              <p className={`text-2xl font-black mt-1 ${reportData.rate >= 80 ? 'text-green-400' : reportData.rate >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                {reportData.rate}%
              </p>
            </div>
          </div>

          {/* Present Dates */}
          <div>
            <h4 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <span className="text-green-400"><Icons.Check /></span>
              Present On ({reportData.presentDates.length} days)
            </h4>
            {reportData.presentDates.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {reportData.presentDates.map((date, i) => (
                  <span key={i} className="bg-green-500/10 text-green-400 px-3 py-1.5 rounded-lg text-sm font-medium border border-green-500/20">
                    {formatDate(date)}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">No present days recorded</p>
            )}
          </div>

          {/* Absent Dates */}
          {reportData.absentDates.length > 0 && (
            <div>
              <h4 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                <span className="text-red-400"><Icons.X /></span>
                Absent On ({reportData.absentDates.length} days)
              </h4>
              <div className="flex flex-wrap gap-2">
                {reportData.absentDates.map((date, i) => (
                  <span key={i} className="bg-red-500/10 text-red-400 px-3 py-1.5 rounded-lg text-sm font-medium border border-red-500/20">
                    {formatDate(date)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Detailed Records Table */}
          <div>
            <h4 className="text-lg font-bold text-white mb-3">Class Details</h4>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left py-3 px-4 text-slate-500 text-sm font-semibold uppercase tracking-wider">Date</th>
                    <th className="text-left py-3 px-4 text-slate-500 text-sm font-semibold uppercase tracking-wider">Day</th>
                    <th className="text-center py-3 px-4 text-slate-500 text-sm font-semibold uppercase tracking-wider">Status</th>
                    <th className="text-left py-3 px-4 text-slate-500 text-sm font-semibold uppercase tracking-wider">Topic</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.records.map((record, i) => {
                    const d = new Date(record.class_date)
                    return (
                      <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-4 text-white">{record.class_date}</td>
                        <td className="py-3 px-4 text-slate-400">{d.toLocaleDateString('en-US', { weekday: 'long' })}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${record.status === 'present' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                            {record.status === 'present' ? <Icons.Check /> : <Icons.X />}
                            {record.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-400">{record.topic || 'N/A'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Download Button */}
          <button
            onClick={downloadCSV}
            className="w-full bg-green-500/10 hover:bg-green-500/20 text-green-400 px-6 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 border border-green-500/20"
          >
            <Icons.Download />
            Download Report CSV
          </button>
        </div>
      )}
    </div>
  )
}

export default StudentMonthlyReport