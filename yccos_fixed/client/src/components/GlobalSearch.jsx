import { useState, useEffect, useRef } from 'react'

const GlobalSearch = ({ students, batches, onNavigate, onOpenStudent }) => {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState([])
  const inputRef = useRef(null)

  useEffect(() => {
    const down = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(true)
        setTimeout(() => inputRef.current?.focus(), 50)
      }
      if (e.key === 'Escape') { setOpen(false); setQuery('') }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [])

  useEffect(() => {
    if (!query.trim()) { setResults([]); return }
    const q = query.toLowerCase()
    const studentResults = students
      .filter(s => s.name?.toLowerCase().includes(q) || s.lichess_username?.toLowerCase().includes(q) || s.batch_name?.toLowerCase().includes(q))
      .slice(0, 5)
      .map(s => ({ type: 'student', label: s.name, sub: s.lichess_username ? `@${s.lichess_username}` : s.batch_name || 'No batch', data: s }))

    const sectionResults = [
      { id: 'students', label: 'Students', keywords: ['student', 'add student'] },
      { id: 'attendance', label: 'Attendance', keywords: ['attendance', 'present', 'absent'] },
      { id: 'batches', label: 'Batch Manager', keywords: ['batch', 'group', 'class'] },
      { id: 'schedule', label: 'Coach Schedule', keywords: ['schedule', 'timetable', 'week'] },
      { id: 'reports', label: 'Monthly Reports', keywords: ['report', 'monthly', 'progress'] },
      { id: 'fees', label: 'Fee Tracker', keywords: ['fee', 'payment', 'money'] },
      { id: 'tournament', label: 'Tournaments', keywords: ['tournament', 'event'] },
      { id: 'gameanalysis', label: 'Game Analysis', keywords: ['game', 'analysis', 'lichess'] },
    ]
    .filter(s => s.keywords.some(k => k.includes(q)) || s.label.toLowerCase().includes(q))
    .slice(0, 3)
    .map(s => ({ type: 'section', label: s.label, sub: 'Go to section', id: s.id }))

    setResults([...studentResults, ...sectionResults])
  }, [query, students])

  if (!open) return (
    <button onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 50) }}
      className="flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl px-4 py-2 text-slate-400 hover:text-white transition-all text-sm">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
      Search
      <kbd className="text-xs bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 hidden md:inline">⌘K</kbd>
    </button>
  )

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-sm" onClick={() => { setOpen(false); setQuery('') }}>
      <div className="w-full max-w-lg mx-4 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 p-4 border-b border-slate-800">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-500"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search students, sections..."
            className="flex-1 bg-transparent text-white outline-none text-base placeholder-slate-500"
            autoFocus
          />
          <button onClick={() => { setOpen(false); setQuery('') }} className="text-slate-500 hover:text-white text-sm">Esc</button>
        </div>
        {results.length > 0 && (
          <div className="p-2 max-h-80 overflow-y-auto">
            {results.map((r, i) => (
              <button key={i}
                onClick={() => {
                  if (r.type === 'student') { onOpenStudent && onOpenStudent(r.data) }
                  else { onNavigate(r.id) }
                  setOpen(false); setQuery('')
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 transition-colors text-left">
                <span className="text-xl">{r.type === 'student' ? '👤' : '📂'}</span>
                <div>
                  <p className="text-sm font-semibold text-white">{r.label}</p>
                  <p className="text-xs text-slate-500">{r.sub}</p>
                </div>
              </button>
            ))}
          </div>
        )}
        {query && results.length === 0 && (
          <p className="text-center text-slate-600 py-8 text-sm">No results for "{query}"</p>
        )}
        {!query && (
          <div className="p-4 text-xs text-slate-600 text-center">Type to search students or navigate sections</div>
        )}
      </div>
    </div>
  )
}

export default GlobalSearch
