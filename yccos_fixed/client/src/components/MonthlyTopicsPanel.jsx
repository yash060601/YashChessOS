import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const MonthlyTopicsPanel = ({
  student,
}) => {

  const [topics,
    setTopics] =
    useState([])

  useEffect(() => {

    const loadTopics =
      async () => {

        const { data } =
          await supabase
            .from('class_logs')
            .select('*')
            .eq(
              'student_id',
              student.id
            )

        setTopics(
          data || []
        )
      }

    loadTopics()

  }, [student])

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Topics Covered
      </h2>

      <div className="space-y-3">

        {topics.map(
          (item) => (

            <div
              key={item.id}
              className="bg-slate-800 rounded-2xl p-4 text-white"
            >
              {item.topic}
            </div>

          )
        )}

      </div>

    </div>
  )
}

export default MonthlyTopicsPanel