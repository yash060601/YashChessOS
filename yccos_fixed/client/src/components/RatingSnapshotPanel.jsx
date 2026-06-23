import { useState } from 'react'

const RatingSnapshotPanel = () => {

  const [saving] =
    useState(false)

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-white text-3xl font-black">
        Rating Snapshot
      </h2>

      <button
        className="bg-green-500 px-6 py-3 rounded-2xl text-white mt-4"
      >
        {saving ? 'Saving...' : 'Save Snapshot'}
      </button>

    </div>

  )
}

export default RatingSnapshotPanel