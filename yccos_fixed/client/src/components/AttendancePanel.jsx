import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AttendancePanel = ({
  studentId,
}) => {

  const [attendance, setAttendance] =
    useState([])

  useEffect(() => {

    const loadAttendance =
      async () => {

        const { data } =
          await supabase
            .from('class_logs')
            .select('*')
            .eq(
              'student_id',
              studentId
            )
            .order(
              'class_date',
              {
                ascending: false,
              }
            )

        setAttendance(
          data || []
        )
      }

    loadAttendance()

  }, [studentId])

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Class History
      </h2>

      <div className="space-y-4">

        {attendance.map(
          (item) => (

            <div
              key={item.id}
              className="bg-slate-800 rounded-2xl p-5"
            >

              <p className="text-white font-bold">
                {item.topic}
              </p>

              <p className="text-slate-400">
                {
                  item.class_date
                }
              </p>

            </div>

          )
        )}

      </div>

    </div>
  )
}

export default AttendancePanel