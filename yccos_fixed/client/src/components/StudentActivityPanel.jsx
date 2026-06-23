import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const StudentActivityPanel = ({
  student,
}) => {

  const [logs, setLogs] =
    useState([])

  useEffect(() => {

    const load =
      async () => {

        const { data } =
          await supabase
            .from('class_logs')
            .select('*')
            .eq(
              'student_id',
              student.id
            )
            .order(
              'id',
              {
                ascending: false,
              }
            )
            .limit(10)

        setLogs(data || [])
      }

    load()

  }, [student])

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Recent Activity
      </h2>

      <div className="space-y-4">

        {logs.map((item) => (

          <div
            key={item.id}
            className="bg-slate-800 rounded-2xl p-4"
          >

            <p className="text-white font-bold">
              {item.topic}
            </p>

            <p className="text-slate-400">
              {item.homework}
            </p>

          </div>

        ))}

      </div>

    </div>
  )
}

export default StudentActivityPanel