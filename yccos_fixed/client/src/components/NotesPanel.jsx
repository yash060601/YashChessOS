import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const NotesPanel = ({ studentId }) => {
  const [notes, setNotes] = useState([])
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)

  const loadNotes = async () => {
    const { data } = await supabase
      .from('notes')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false })
    setNotes(data || [])
  }

  useEffect(() => { loadNotes() }, [studentId])

  const createNote = async () => {
    if (!content.trim()) return
    setSaving(true)
    await supabase.from('notes').insert([{ student_id: studentId, content: content.trim() }])
    setContent('')
    loadNotes()
    setSaving(false)
  }

  const deleteNote = async (id) => {
    await supabase.from('notes').delete().eq('id', id)
    loadNotes()
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <p className="text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">Coach Notes</p>
      <h2 className="text-xl font-black mb-5">Student Notes</h2>

      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Add a note..."
          value={content}
          onChange={e => setContent(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && createNote()}
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-indigo-500 text-white text-sm placeholder-slate-500"
        />
        <button
          onClick={createNote}
          disabled={saving || !content.trim()}
          className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 px-5 py-3 rounded-xl font-semibold text-sm transition-colors"
        >
          {saving ? '...' : 'Add'}
        </button>
      </div>

      {notes.length > 0 ? (
        <div className="space-y-3">
          {notes.map(note => (
            <div key={note.id} className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-start justify-between gap-3 group">
              <div>
                <p className="text-white text-sm">{note.content}</p>
                {note.created_at && (
                  <p className="text-slate-600 text-xs mt-1.5">
                    {new Date(note.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                )}
              </div>
              <button
                onClick={() => deleteNote(note.id)}
                className="text-slate-600 hover:text-red-400 transition-colors text-xs opacity-0 group-hover:opacity-100 shrink-0 mt-0.5"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-slate-600 text-sm text-center py-6">No notes yet. Add one above.</p>
      )}
    </div>
  )
}

export default NotesPanel
