import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const ClassLogPanel = ({ student }) => {

  const [topic, setTopic] = useState('')
  const [homework, setHomework] = useState('')
  const [notes, setNotes] = useState('')
  const [logs, setLogs] = useState([])

  const loadLogs = async () => {

    const { data } = await supabase
      .from('class_logs')
      .select('*')
      .eq('student_id', student.id)
      .order('class_date', {
        ascending: false,
      })

    setLogs(data || [])
  }

  useEffect(() => {
    if (student) {
      loadLogs()
    }
  }, [student])

  const saveLog = async () => {

    if (!topic) return

    await supabase
      .from('class_logs')
      .insert([
        {
          student_id: student.id,
          class_date: new Date(),
          topic,
          homework,
          notes,
          attendance: true,
        },
      ])

    setTopic('')
    setHomework('')
    setNotes('')

    loadLogs()
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Class Log
      </h2>

      <input
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="Topic taught"
        className="w-full bg-slate-800 p-4 rounded-2xl mb-4 text-white"
      />

      <input
        value={homework}
        onChange={(e) => setHomework(e.target.value)}
        placeholder="Homework given"
        className="w-full bg-slate-800 p-4 rounded-2xl mb-4 text-white"
      />

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Class notes"
        rows={4}
        className="w-full bg-slate-800 p-4 rounded-2xl text-white"
      />

      <button
        onClick={saveLog}
        className="mt-4 bg-indigo-500 px-6 py-3 rounded-2xl text-white font-bold"
      >
        Save Class
      </button>

      <div className="mt-8 space-y-4">

        {logs.map((log) => (
          <div
            key={log.id}
            className="bg-slate-800 p-5 rounded-2xl"
          >
            <p className="text-white font-bold">
              {log.topic}
            </p>

            <p className="text-slate-400 mt-2">
              {log.homework}
            </p>
          </div>
        ))}

      </div>

    </div>
  )
}

export default ClassLogPanel