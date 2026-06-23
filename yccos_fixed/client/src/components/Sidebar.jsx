import { useState } from 'react'

const Icons = {
  Dashboard:   () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>,
  Users:       () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Attendance:  () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>,
  Batches:     () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Schedule:    () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>,
  Reports:     () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>,
  Tournament:  () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>,
  Game:        () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/></svg>,
  Private:     () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>,
  Fees:        () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>,
}

const sections = [
  { id: 'dashboard',   label: 'Dashboard',         icon: 'Dashboard' },
  { id: 'students',    label: 'Students',           icon: 'Users' },
  { id: 'attendance',  label: 'Attendance',         icon: 'Attendance' },
  { id: 'batches',     label: 'Batch Manager',      icon: 'Batches' },
  { id: 'schedule',    label: 'Coach Schedule',     icon: 'Schedule' },
  { id: 'fees',        label: 'Fee Tracker',        icon: 'Fees' },
  { id: 'reports',     label: 'Monthly Reports',    icon: 'Reports' },
  { id: 'private',     label: 'Private Students',   icon: 'Private' },
  { id: 'tournament',  label: 'Tournaments',        icon: 'Tournament' },
  { id: 'gameanalysis',label: 'Game Analysis',      icon: 'Game' },
]

const Sidebar = ({ activeSection, onNavigate }) => {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={`${collapsed ? 'w-16' : 'w-64'} min-h-screen bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 transition-all duration-300`}>
      {/* Logo */}
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">♟</span>
                <h1 className="text-lg font-black text-indigo-400">YashChessOS</h1>
              </div>
              <p className="text-slate-600 text-xs mt-0.5 ml-7">Academy Management</p>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)}
            className="text-slate-500 hover:text-indigo-400 transition-colors p-1.5 rounded-lg hover:bg-slate-800 ml-auto">
            {collapsed ? '→' : '←'}
          </button>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {sections.map(({ id, label, icon }) => {
          const IconComp = Icons[icon]
          const isActive = activeSection === id
          return (
            <button key={id} onClick={() => onNavigate(id)}
              title={collapsed ? label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 text-left text-sm font-medium
                ${isActive
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/25'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'
                } ${collapsed ? 'justify-center' : ''}`}>
              <span className="shrink-0"><IconComp /></span>
              {!collapsed && <span>{label}</span>}
            </button>
          )
        })}
      </nav>

      {/* Bottom */}
      {!collapsed && (
        <div className="p-3 border-t border-slate-800">
          <div className="bg-slate-800/60 rounded-xl p-3 text-center">
            <p className="text-xs font-bold text-slate-300">v2.1 — Fixed & Upgraded</p>
            <p className="text-xs text-slate-600 mt-0.5">All systems operational ✓</p>
          </div>
        </div>
      )}
    </aside>
  )
}

export default Sidebar
