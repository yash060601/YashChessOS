const StudentQuickSummaryPanel = ({
  student,
}) => {

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Quick Summary
      </h2>

      <div className="space-y-3 text-slate-300">

        <p>
          Name: {student?.name}
        </p>

        <p>
          Rating: {student?.rating}
        </p>

        <p>
          Lichess: {student?.lichess_username}
        </p>

        <p>
          Parent: {student?.parent_name || 'N/A'}
        </p>

      </div>

    </div>

  )
}

export default StudentQuickSummaryPanel