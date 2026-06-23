import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const HomeworkHistoryPanel = ({
  studentId,
}) => {

  const [tasks, setTasks] =
    useState([])

  useEffect(() => {

    const load =
      async () => {

        const { data } =
          await supabase
            .from('homework')
            .select('*')
            .eq(
              'student_id',
              studentId
            )
            .order(
              'id',
              {
                ascending: false,
              }
            )

        setTasks(data || [])
      }

    load()

  }, [studentId])

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Homework History
      </h2>

      <div className="space-y-3">

        {tasks.map((task) => (

          <div
            key={task.id}
            className="bg-slate-800 p-4 rounded-2xl text-white"
          >
            {task.task}
          </div>

        ))}

      </div>

    </div>
  )
}

export default HomeworkHistoryPanel