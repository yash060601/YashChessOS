import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AutoMonthlyReportPanel = ({
  student,
}) => {

  const [report, setReport] =
    useState('')

  useEffect(() => {

    const generate =
      async () => {

        const { data: snapshots } =
          await supabase
            .from(
              'monthly_snapshots'
            )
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
            .limit(2)

        const { data: classes } =
          await supabase
            .from(
              'class_logs'
            )
            .select('*')
            .eq(
              'student_id',
              student.id
            )

        const current =
          snapshots?.[0]

        const previous =
          snapshots?.[1]

        const gain =
          (current?.rating || 0) -
          (previous?.rating || 0)

        const topics =
          classes
            ?.slice(-5)
            ?.map(
              (x) => x.topic
            )
            ?.join(', ')

        setReport(

`🌟 Monthly Chess Report – ${student.name} 🌟

Current Rating: ${current?.rating || 0}

Previous Rating: ${previous?.rating || 0}

Rating Change: ${gain >= 0 ? '+' : ''}${gain}

Games Played: ${current?.games_played || 0}

Topics Covered:
${topics || 'No data'}

Classes Conducted:
${classes?.length || 0}
`
        )
      }

    generate()

  }, [student])

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Auto Monthly Report
      </h2>

      <pre className="whitespace-pre-wrap text-slate-200">
        {report}
      </pre>

    </div>
  )
}

export default AutoMonthlyReportPanel