import { useEffect, useState, useMemo } from 'react'
import Sidebar from '../components/Sidebar'
import BatchAttendancePanel from '../components/BatchAttendancePanel'
import BatchManager from '../components/BatchManager'
import StudentDrawer from '../components/StudentDrawer'
import GlobalSearch from '../components/GlobalSearch'
import ExportCSV from '../components/ExportCSV'
import LichessRefreshAll from '../components/LichessRefreshAll'
import FeeTrackerPanel from '../components/FeeTrackerPanel'
import { supabase } from '../lib/supabase'
import CoachScheduleManager from '../components/CoachScheduleManager'
import AttendanceTaker from '../components/AttendanceTaker'
import StudentMonthlyReport from '../components/StudentMonthlyReport'
import PrivateStudentManager from '../components/PrivateStudentManager'
import TournamentManager from '../components/TournamentManager'
import GameAnalysis from '../components/GameAnalysis'
import StudentCard from '../components/StudentCard'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

// ── Icons ───────────────────────────────────────────────
const I = {
  Users:  () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Trend:  () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  Trophy: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>,
  Search: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>,
  Plus:   () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Spin:   () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  Alert:  () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>,
  Cash:   () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>,
}

// ── Toast ───────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => (
  <div className={`fixed top-4 right-4 z-50 px-6 py-4 rounded-2xl shadow-lg flex items-center gap-3 border
    ${type === 'success' ? 'bg-green-500/20 border-green-500/30 text-green-400' :
      type === 'error'   ? 'bg-red-500/20 border-red-500/30 text-red-400' :
                           'bg-indigo-500/20 border-indigo-500/30 text-indigo-400'}`}>
    <span className="font-semibold">{message}</span>
    <button onClick={onClose} className="ml-2 hover:opacity-70">✕</button>
  </div>
)

const StatCard = ({ label, value, icon: Icon, color, sub }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold">{label}</p>
        <p className={`text-3xl font-black mt-1 ${color}`}>{value}</p>
        {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
      </div>
      <div className={color}><Icon /></div>
    </div>
  </div>
)

// ── Main Dashboard ──────────────────────────────────────
const Dashboard = () => {
  const [students, setStudents] = useState([])
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeSection, setActiveSection] = useState('dashboard')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [ratingTrend, setRatingTrend] = useState([])

  const [name, setName] = useState('')
  const [lichess, setLichess] = useState('')
  const [status, setStatus] = useState('active')
  const [batchId, setBatchId] = useState('')
  const [adding, setAdding] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [batchFilter, setBatchFilter] = useState('all')
  const [sortBy, setSortBy] = useState('rating-desc')
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  const stats = useMemo(() => {
    const total = students.length
    const active = students.filter(s => s.status?.toLowerCase() === 'active').length
    const trial = students.filter(s => s.status?.toLowerCase() === 'trial').length
    const avgRating = total > 0 ? Math.round(students.reduce((sum, s) => sum + (s.rating || 0), 0) / total) : 0
    const topStudent = students.length > 0 ? students.reduce((max, s) => (s.rating || 0) > (max.rating || 0) ? s : max, students[0]) : null
    return { total, active, trial, avgRating, topStudent }
  }, [students])

  const fetchData = async () => {
    try {
      setLoading(true); setError(null)
      const { data: sd, error: e1 } = await supabase.from('students').select('*').order('id', { ascending: false })
      if (e1) throw e1
      const { data: bd, error: e2 } = await supabase.from('batches').select('*').order('batch_name')
      if (e2) throw e2
      const batchMap = {}
      bd?.forEach(b => { batchMap[b.id] = b.batch_name })
      setStudents(sd?.map(s => ({ ...s, batch_name: batchMap[s.batch_id] || null })) || [])
      setBatches(bd || [])

      // Load rating trend (last 8 snapshots, avg per date)
      const { data: rh } = await supabase
        .from('rating_history')
        .select('rating, recorded_at')
        .order('recorded_at', { ascending: true })
        .limit(200)
      if (rh?.length) {
        const byDate = {}
        rh.forEach(r => {
          const d = r.recorded_at?.slice(0,10)
          if (!byDate[d]) byDate[d] = []
          byDate[d].push(r.rating)
        })
        const trend = Object.entries(byDate).slice(-8).map(([date, ratings]) => ({
          date,
          avg: Math.round(ratings.reduce((s,r) => s+r, 0) / ratings.length)
        }))
        setRatingTrend(trend)
      }
    } catch (err) {
      setError('Connection failed. Check .env Supabase credentials.')
      showToast('Failed to load', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const addStudent = async () => {
    if (!name.trim()) { showToast('Enter student name', 'error'); return }
    if (!lichess.trim()) { showToast('Enter Lichess username', 'error'); return }
    setAdding(true)
    try {
      let fetchedRating = 0
      try {
        const r = await fetch(`https://lichess.org/api/user/${lichess.trim()}`)
        if (r.ok) {
          const d = await r.json()
          fetchedRating = d?.perfs?.rapid?.rating || d?.perfs?.blitz?.rating || d?.perfs?.bullet?.rating || 0
        }
      } catch (_) {}
      const { error } = await supabase.from('students').insert([{ name: name.trim(), lichess_username: lichess.trim(), rating: fetchedRating, status: status || 'active', batch_id: batchId || null }])
      if (error) throw error
      setName(''); setLichess(''); setStatus('active'); setBatchId('')
      showToast(`✓ Added ${name.trim()} — Rating: ${fetchedRating || '?'}`)
      fetchData()
    } catch (err) {
      showToast('Failed to add student', 'error')
    } finally {
      setAdding(false)
    }
  }

  const deleteStudent = async (id) => {
    try {
      const { error } = await supabase.from('students').delete().eq('id', id)
      if (error) throw error
      showToast('Student deleted')
      if (selectedStudent?.id === id) setSelectedStudent(null)
      fetchData()
    } catch (err) {
      showToast('Failed to delete student', 'error')
    }
  }

  const filteredStudents = useMemo(() => {
    let r = [...students]
    if (searchQuery) {
      const q = searchQuery.toLowerCase()
      r = r.filter(s => s.name?.toLowerCase().includes(q) || s.lichess_username?.toLowerCase().includes(q) || s.batch_name?.toLowerCase().includes(q))
    }
    if (statusFilter !== 'all') r = r.filter(s => s.status?.toLowerCase() === statusFilter)
    if (batchFilter !== 'all') r = r.filter(s => String(s.batch_id) === batchFilter)
    switch (sortBy) {
      case 'rating-desc': r.sort((a, b) => (b.rating||0) - (a.rating||0)); break
      case 'rating-asc':  r.sort((a, b) => (a.rating||0) - (b.rating||0)); break
      case 'name':        r.sort((a, b) => a.name?.localeCompare(b.name)); break
      case 'newest':      r.sort((a, b) => b.id - a.id); break
    }
    return r
  }, [students, searchQuery, statusFilter, batchFilter, sortBy])

  if (loading) return (
    <div className="flex bg-slate-950 text-white min-h-screen items-center justify-center">
      <div className="text-center">
        <div className="text-indigo-500 mx-auto mb-4 w-12 h-12"><I.Spin /></div>
        <p className="text-slate-400">Loading academy...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="flex bg-slate-950 text-white min-h-screen items-center justify-center">
      <div className="text-center max-w-md">
        <div className="text-red-400 mx-auto mb-4 w-12 h-12"><I.Alert /></div>
        <h2 className="text-xl font-bold mb-2">Connection Error</h2>
        <p className="text-slate-400 mb-2 text-sm">{error}</p>
        <button onClick={fetchData} className="bg-indigo-500 hover:bg-indigo-600 px-6 py-3 rounded-xl font-semibold text-sm mt-4">Retry</button>
      </div>
    </div>
  )

  // ── Section map ─────────────────────────────────────────
  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <StatCard label="Total Students" value={stats.total} icon={I.Users} color="text-indigo-400" />
              <StatCard label="Active" value={stats.active} icon={I.Trend} color="text-green-400" sub={`${stats.trial} on trial`} />
              <StatCard label="Avg Rating" value={stats.avgRating} icon={I.Trophy} color="text-yellow-400" />
              <StatCard label="Batches" value={batches.length} icon={I.Users} color="text-cyan-400" />
            </div>

            {/* Rating Trend Chart */}
            {ratingTrend.length >= 2 && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
                <p className="text-sm font-semibold text-slate-400 mb-4">📈 Academy Average Rating Trend</p>
                <div className="h-36">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={ratingTrend} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#fff' }} labelStyle={{ color: '#94a3b8', fontSize: '11px' }} />
                      <Line type="monotone" dataKey="avg" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} name="Avg Rating" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Top Student Banner */}
            {stats.topStudent && (
              <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 rounded-2xl p-6 mb-8 flex items-center justify-between cursor-pointer hover:border-indigo-500/50 transition-colors"
                onClick={() => setSelectedStudent(stats.topStudent)}>
                <div>
                  <p className="text-indigo-300 text-xs font-bold uppercase tracking-wider">🏆 Top Rated Student</p>
                  <h2 className="text-2xl font-black mt-1">{stats.topStudent.name}</h2>
                  <p className="text-slate-300 mt-1 text-sm">Rating: <span className="text-yellow-400 font-bold">{stats.topStudent.rating || 'N/A'}</span></p>
                </div>
                <div className="text-yellow-400"><I.Trophy /></div>
              </div>
            )}

            {/* Quick Nav */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { id: 'students',    label: 'Students',       emoji: '👥', color: 'border-indigo-500/20 hover:border-indigo-500/40' },
                { id: 'attendance',  label: 'Attendance',     emoji: '✅', color: 'border-green-500/20 hover:border-green-500/40' },
                { id: 'fees',        label: 'Fee Tracker',    emoji: '💰', color: 'border-yellow-500/20 hover:border-yellow-500/40' },
                { id: 'tournament',  label: 'Tournaments',    emoji: '🏆', color: 'border-purple-500/20 hover:border-purple-500/40' },
              ].map(({ id, label, emoji, color }) => (
                <button key={id} onClick={() => setActiveSection(id)}
                  className={`bg-slate-900 border ${color} rounded-2xl p-5 text-left hover:bg-slate-800/50 transition-all cursor-pointer`}>
                  <span className="text-2xl block mb-2">{emoji}</span>
                  <p className="text-sm font-semibold text-white">{label}</p>
                </button>
              ))}
            </div>
          </>
        )

      case 'students':
        return (
          <>
            {/* Add Student */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
              <h2 className="text-xl font-black mb-5 flex items-center gap-2 text-white"><I.Plus /> Add New Student</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <input type="text" placeholder="Student Name *" value={name} onChange={e => setName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addStudent()}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white text-sm placeholder-slate-500" />
                <input type="text" placeholder="Lichess Username *" value={lichess} onChange={e => setLichess(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addStudent()}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white text-sm placeholder-slate-500" />
                <select value={status} onChange={e => setStatus(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white text-sm">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="trial">Trial</option>
                </select>
                <select value={batchId} onChange={e => setBatchId(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-indigo-500 transition-colors text-white text-sm">
                  <option value="">Select Batch (optional)</option>
                  {batches.map(b => <option key={b.id} value={b.id}>{b.batch_name}</option>)}
                </select>
              </div>
              <button onClick={addStudent} disabled={adding}
                className="mt-4 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-500/50 disabled:cursor-not-allowed px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2 text-sm">
                {adding ? <><I.Spin /> Fetching Lichess...</> : <><I.Plus /> Add Student</>}
              </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"><I.Search /></div>
                <input type="text" placeholder="Search name, lichess, batch..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-3 outline-none focus:border-indigo-500 transition-colors text-white text-sm" />
              </div>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 text-white text-sm">
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="trial">Trial</option>
              </select>
              <select value={batchFilter} onChange={e => setBatchFilter(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 text-white text-sm">
                <option value="all">All Batches</option>
                {batches.map(b => <option key={b.id} value={String(b.id)}>{b.batch_name}</option>)}
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 text-white text-sm">
                <option value="rating-desc">Highest Rating</option>
                <option value="rating-asc">Lowest Rating</option>
                <option value="name">Name A-Z</option>
                <option value="newest">Newest First</option>
              </select>
            </div>

            <p className="text-slate-500 text-sm mb-4">Showing {filteredStudents.length} of {students.length} students</p>

            {filteredStudents.length > 0 ? (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredStudents.map(s => <StudentCard key={s.id} student={s} onOpen={setSelectedStudent} onDelete={deleteStudent} />)}
              </div>
            ) : (
              <div className="text-center py-16 bg-slate-900/50 rounded-2xl border border-slate-800 border-dashed">
                <p className="text-xl font-bold text-slate-400">No students found</p>
                <p className="text-slate-600 mt-2 text-sm">Try adjusting filters or add a new student above</p>
              </div>
            )}
          </>
        )

      case 'attendance':
        return (
          <div className="space-y-6">
            <AttendanceTaker batches={batches} students={students} />
            <BatchAttendancePanel />
          </div>
        )

      case 'batches':
        return <BatchManager batches={batches} setBatches={setBatches} students={students} setStudents={setStudents} fetchData={fetchData} />

      case 'schedule':
        return <CoachScheduleManager batches={batches} students={students} fetchData={fetchData} />

      case 'reports':
        return <StudentMonthlyReport students={students} />

      case 'private':
        return <PrivateStudentManager students={students} setStudents={setStudents} fetchData={fetchData} />

      case 'tournament':
        return <TournamentManager students={students} />

      case 'gameanalysis':
        return <GameAnalysis students={students} />

      case 'fees':
        return (
          <div>
            <p className="text-slate-400 text-sm mb-6">Click any student to manage their fee records. Or open a student profile from the Students section.</p>
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
              {students.filter(s => s.status?.toLowerCase() === 'active' || s.status?.toLowerCase() === 'trial').map(s => (
                <button key={s.id} onClick={() => { setSelectedStudent(s); }} className="bg-slate-900 border border-slate-800 hover:border-yellow-500/30 rounded-2xl p-5 text-left transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white">{s.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{s.batch_name || 'No batch'}</p>
                    </div>
                    <span className="text-yellow-400 text-lg">💰</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )

      default:
        return <p className="text-slate-500 text-center py-20">Coming soon...</p>
    }
  }

  const sectionTitle = {
    dashboard:   'Academy Dashboard',
    students:    'Student Management',
    attendance:  'Attendance',
    batches:     'Batch Manager',
    schedule:    'Coach Schedule',
    reports:     'Monthly Reports',
    private:     'Private Students',
    tournament:  'Tournaments',
    gameanalysis:'Game Analysis',
    fees:        'Fee Tracker',
  }

  return (
    <div className="flex bg-slate-950 text-white min-h-screen">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      <Sidebar activeSection={activeSection} onNavigate={setActiveSection} />

      <main className="flex-1 overflow-y-auto">
        {/* Topbar */}
        <div className="sticky top-0 z-10 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800 px-6 py-3 flex items-center gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-black">{sectionTitle[activeSection]}</h1>
          </div>
          <GlobalSearch students={students} batches={batches} onNavigate={setActiveSection} onOpenStudent={setSelectedStudent} />
          <ExportCSV students={students} batches={batches} />
          <LichessRefreshAll students={students} onDone={fetchData} />
          <button onClick={fetchData} className="text-slate-400 hover:text-indigo-400 bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl text-sm transition-colors">
            ↺
          </button>
        </div>

        <div className="p-6 md:p-8">
          {renderSection()}
        </div>
      </main>

      {selectedStudent && (
        <StudentDrawer
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  )
}

export default Dashboard
