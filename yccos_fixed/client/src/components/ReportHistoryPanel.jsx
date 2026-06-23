import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const ReportHistoryPanel = ({
  student,
}) => {

  const [reports, setReports] =
    useState([])

  useEffect(() => {

    const loadReports =
      async () => {

        const { data } =
          await supabase
            .from('parent_reports')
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

        setReports(
          data || []
        )
      }

    loadReports()

  }, [student])

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Previous Reports
      </h2>

      <div className="space-y-4">

        {reports.map(
          (report) => (

            <div
              key={report.id}
              className="bg-slate-800 rounded-2xl p-5"
            >

              <p className="text-white font-bold">
                {report.month}
              </p>

              <p className="text-slate-400 mt-2">
                Rating:
                {' '}
                {
                  report.current_rating
                }
              </p>

            </div>

          )
        )}

      </div>

    </div>
  )
}

export default ReportHistoryPanel