import { supabase } from '../lib/supabase'

import {
  useEffect,
  useState,
} from 'react'

const LichessAnalysisPanel = ({
  student,
}) => {

  const [loading, setLoading] =
    useState(true)

  const [profile, setProfile] =
    useState(null)

  const [ratingHistory, setRatingHistory] =
    useState([])

  useEffect(() => {

    const fetchLichess =
      async () => {

        try {

          if (
            !student?.lichess_username
          ) {
            setLoading(false)
            return
          }

          const profileResponse =
            await fetch(
              `https://lichess.org/api/user/${student.lichess_username}`
            )

          const profileData =
            await profileResponse.json()

          setProfile(profileData)
          await supabase
  .from('rating_history')
  .insert([
    {
      student_id: student.id,
      rating:
        data?.perfs?.rapid?.rating || 0,
    },
  ])

          const historyResponse =
            await fetch(
              `https://lichess.org/api/user/${student.lichess_username}/rating-history`
            )

          const historyData =
            await historyResponse.json()

          console.log(
            'Rating History:',
            historyData
          )

          setRatingHistory(
            historyData || []
          )

        } catch (error) {

          console.log(error)

        } finally {

          setLoading(false)

        }
      }

    fetchLichess()

  }, [student])

  const rapidHistory =
    ratingHistory.find(
      (item) =>
        item.name === 'Rapid'
    )

  const points =
    rapidHistory?.points || []

  const currentRapid =
    profile?.perfs?.rapid?.rating || 0

  const firstRapid =
    points.length
      ? points[0][3]
      : currentRapid

  const totalGain =
    currentRapid - firstRapid

  if (loading) {

    return (

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

        <h2 className="text-3xl font-black text-white">
          Loading Lichess Analysis...
        </h2>

      </div>

    )
  }

  return (

    <div className="bg-linear-to-r from-green-500/20 to-indigo-500/20 border border-green-500/30 rounded-3xl p-8">

      <div className="mb-8">

        <p className="text-green-300 text-sm">
          LIVE LICHESS ANALYTICS
        </p>

        <h2 className="text-4xl font-black text-white mt-2">

          {student.lichess_username || 'No Username'}

        </h2>

      </div>

      {!profile ? (

        <div className="bg-slate-900/60 rounded-3xl p-6 text-slate-300">

          No Lichess profile found.

        </div>

      ) : (

        <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-5">

          <div className="bg-slate-900/60 rounded-3xl p-6">

            <p className="text-slate-400">
              Rapid Rating
            </p>

            <h3 className="text-4xl font-black text-white mt-3">

              {profile?.perfs?.rapid?.rating || 'N/A'}

            </h3>

          </div>

          <div className="bg-slate-900/60 rounded-3xl p-6">

            <p className="text-slate-400">
              Blitz Rating
            </p>

            <h3 className="text-4xl font-black text-white mt-3">

              {profile?.perfs?.blitz?.rating || 'N/A'}

            </h3>

          </div>

          <div className="bg-slate-900/60 rounded-3xl p-6">

            <p className="text-slate-400">
              Puzzle Rating
            </p>

            <h3 className="text-4xl font-black text-white mt-3">

              {profile?.perfs?.puzzle?.rating || 'N/A'}

            </h3>

          </div>

          <div className="bg-slate-900/60 rounded-3xl p-6">

            <p className="text-slate-400">
              Total Games
            </p>

            <h3 className="text-4xl font-black text-white mt-3">

              {profile?.count?.all || 'N/A'}

            </h3>

          </div>

          <div className="bg-slate-900/60 rounded-3xl p-6">

            <p className="text-slate-400">
              Total Rating Gain
            </p>

            <h3 className="text-4xl font-black text-green-400 mt-3">

              {totalGain > 0
                ? `+${totalGain}`
                : totalGain}

            </h3>

          </div>

        </div>

      )}

    </div>
  )
}

export default LichessAnalysisPanel