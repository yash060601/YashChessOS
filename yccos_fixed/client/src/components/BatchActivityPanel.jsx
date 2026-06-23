import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const Icons = {
  Trophy: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>,
  Fire: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>,
  Puzzle: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7V4h3"/><path d="M4 17v3h3"/><path d="M20 7V4h-3"/><path d="M20 17v3h-3"/><path d="M9 9h6v6H9z"/></svg>,
  Alert: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>,
  Game: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Minus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>,
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const BatchActivityPanel = ({ batch, students }) => {
  const [activityData, setActivityData] = useState({})
  const [loading, setLoading] = useState(false)
  const [last7Days, setLast7Days] = useState([])

  useEffect(() => {
    generateLast7Days()
  }, [])

  useEffect(() => {
    if (batch && students.length > 0) {
      fetchBatchActivity()
    }
  }, [batch, students])

  const generateLast7Days = () => {
    const days = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      days.push({
        fullDate: d.toISOString().split('T')[0],
        label: DAYS[d.getDay()],
        dayNum: d.getDate(),
        isToday: i === 0
      })
    }
    setLast7Days(days)
  }

  const fetchBatchActivity = async () => {
    setLoading(true)
    const batchStudents = students.filter(s => s.batch_id === batch.id)
    const activity = {}

    for (const student of batchStudents) {
      if (!student.lichess_username) {
        activity[student.id] = { games: 0, puzzles: 0, daysActive: [] }
        continue
      }

      try {
        const since = new Date()
        since.setDate(since.getDate() - 7)
        since.setHours(0, 0, 0, 0)
        const sinceTimestamp = since.getTime()

        const gamesRes = await fetch(
          `https://lichess.org/api/games/user/${student.lichess_username}?since=${sinceTimestamp}&max=100`
        )
        const gamesText = await gamesRes.text()
        
        const games = parseLichessGames(gamesText)
        
        const daysActive = []
        let totalGames = 0
        
        for (const game of games) {
          if (game.date && last7Days.some(d => d.fullDate === game.date)) {
            totalGames++
            if (!daysActive.includes(game.date)) {
              daysActive.push(game.date)
            }
          }
        }

        let puzzleCount = 0
        try {
          const puzzleRes = await fetch(`https://lichess.org/api/puzzle/dashboard/${student.lichess_username}/30`)
          if (puzzleRes.ok) {
            const puzzleData = await puzzleRes.json()
            const days = puzzleData.days || []
            for (const day of days) {
              const dayDate = new Date(day.date)
              const dayStr = dayDate.toISOString().split('T')[0]
              if (last7Days.some(d => d.fullDate === dayStr)) {
                puzzleCount += (day.nb || 0)
              }
            }
          }
        } catch (e) {
          console.log('Puzzle fetch failed for', student.name)
        }

        activity[student.id] = { 
          games: totalGames, 
          puzzles: puzzleCount, 
          daysActive: daysActive.sort() 
        }
      } catch (err) {
        console.error(`Failed to fetch activity for ${student.name}:`, err)
        activity[student.id] = { games: 0, puzzles: 0, daysActive: [] }
      }
    }

    setActivityData(activity)
    setLoading(false)
  }

  const parseLichessGames = (pgnText) => {
    const games = []
    if (!pgnText.trim()) return games

    const blocks = pgnText.split(/\n\n+/).filter(b => b.trim().startsWith('['))
    
    for (const block of blocks) {
      const game = {}
      const lines = block.split('\n')
      for (const line of lines) {
        const match = line.match(/\[([A-Za-z]+)\s+"([^"]+)"\]/)
        if (match) {
          const [, key, value] = match
          switch (key) {
            case 'Event': game.event = value; break
            case 'Date': game.date = value; break
            case 'White': game.white = value; break
            case 'Black': game.black = value; break
            case 'Result': game.result = value; break
            case 'WhiteElo': game.whiteElo = parseInt(value); break
            case 'BlackElo': game.blackElo = parseInt(value); break
            case 'ECO': game.eco = value; break
            case 'Opening': game.opening = value; break
            case 'TimeControl': game.timeControl = value; break
            case 'Termination': game.termination = value; break
          }
        }
      }
      if (game.white) games.push(game)
    }
    return games
  }

  const batchStudents = students.filter(s => s.batch_id === batch?.id)

  const stats = batchStudents.map(student => {
    const act = activityData[student.id] || { games: 0, puzzles: 0, daysActive: [] }
    return {
      ...student,
      games: act.games,
      puzzles: act.puzzles,
      daysActive: act.daysActive.length,
      lastActive: act.daysActive.length > 0 ? act.daysActive[act.daysActive.length - 1] : null
    }
  }).sort((a, b) => b.games - a.games)

  const topGamer = stats.length > 0 ? stats.reduce((max, s) => s.games > max.games ? s : max, stats[0]) : null
  const topPuzzler = stats.length > 0 ? stats.reduce((max, s) => s.puzzles > max.puzzles ? s : max, stats[0]) : null
  const mostActive = stats.length > 0 ? stats.reduce((max, s) => s.daysActive > max.daysActive ? s : max, stats[0]) : null
  const inactiveStudents = stats.filter(s => s.games === 0 && s.daysActive === 0)

  const totalGames = stats.reduce((sum, s) => sum + s.games, 0)
  const totalPuzzles = stats.reduce((sum, s) => sum + s.puzzles, 0)

  const getActivityStatus = (studentId, dateStr) => {
    const act = activityData[studentId]
    if (!act) return 'none'
    return act.daysActive.includes(dateStr) ? 'active' : 'none'
  }

  if (!batch) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
        <p className="text-slate-500 text-lg">Select a batch to view activity</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Icons.Fire /> Last 7 Days Activity
          </h2>
          <p className="text-slate-400 text-sm mt-1">{batch.batch_name} • {batchStudents.length} students</p>
        </div>
        <button 
          onClick={fetchBatchActivity}
          disabled={loading}
          className="bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all border border-indigo-500/30 disabled:opacity-50"
        >
          {loading ? '⏳ Loading...' : '↻ Refresh'}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-indigo-500/10 rounded-xl p-4 border border-indigo-500/20 text-center">
          <div className="text-indigo-400 mx-auto mb-1"><Icons.Game /></div>
          <p className="text-2xl font-black text-white">{totalGames}</p>
          <p className="text-indigo-300 text-xs">Total Games</p>
        </div>
        <div className="bg-purple-500/10 rounded-xl p-4 border border-purple-500/20 text-center">
          <div className="text-purple-400 mx-auto mb-1"><Icons.Puzzle /></div>
          <p className="text-2xl font-black text-white">{totalPuzzles}</p>
          <p className="text-purple-300 text-xs">Puzzles Solved</p>
        </div>
        <div className="bg-green-500/10 rounded-xl p-4 border border-green-500/20 text-center">
          <div className="text-green-400 mx-auto mb-1"><Icons.Trophy /></div>
          <p className="text-2xl font-black text-white">{topGamer?.games || 0}</p>
          <p className="text-green-300 text-xs">Top Player Games</p>
        </div>
        <div className="bg-red-500/10 rounded-xl p-4 border border-red-500/20 text-center">
          <div className="text-red-400 mx-auto mb-1"><Icons.Alert /></div>
          <p className="text-2xl font-black text-white">{inactiveStudents.length}</p>
          <p className="text-red-300 text-xs">Inactive Students</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {topGamer && topGamer.games > 0 && (
          <div className="bg-green-500/5 rounded-xl p-4 border border-green-500/20">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🎮</span>
              <h3 className="text-green-400 font-bold text-sm">Most Games Played</h3>
            </div>
            <p className="text-white font-bold text-lg">{topGamer.name}</p>
            <p className="text-green-400 text-2xl font-black">{topGamer.games} games</p>
            <p className="text-slate-500 text-xs">{topGamer.daysActive} days active</p>
          </div>
        )}

        {topPuzzler && topPuzzler.puzzles > 0 && (
          <div className="bg-purple-500/5 rounded-xl p-4 border border-purple-500/20">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🧩</span>
              <h3 className="text-purple-400 font-bold text-sm">Most Puzzles Solved</h3>
            </div>
            <p className="text-white font-bold text-lg">{topPuzzler.name}</p>
            <p className="text-purple-400 text-2xl font-black">{topPuzzler.puzzles} puzzles</p>
            <p className="text-slate-500 text-xs">Puzzle rating: {topPuzzler.rating || 'N/A'}</p>
          </div>
        )}

        {mostActive && mostActive.daysActive > 0 && (
          <div className="bg-yellow-500/5 rounded-xl p-4 border border-yellow-500/20">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">🔥</span>
              <h3 className="text-yellow-400 font-bold text-sm">Most Active Days</h3>
            </div>
            <p className="text-white font-bold text-lg">{mostActive.name}</p>
            <p className="text-yellow-400 text-2xl font-black">{mostActive.daysActive}/7 days</p>
            <p className="text-slate-500 text-xs">{mostActive.games} games played</p>
          </div>
        )}
      </div>

      <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800">
        <h3 className="text-white font-bold mb-4">📅 Daily Activity Grid</h3>
        
        <div className="grid grid-cols-8 gap-2 mb-2">
          <div className="text-slate-500 text-xs font-semibold py-2">Student</div>
          {last7Days.map(day => (
            <div key={day.fullDate} className={`text-center text-xs font-semibold py-2 rounded-lg ${day.isToday ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-400'}`}>
              <div>{day.label}</div>
              <div className="text-[10px] opacity-70">{day.dayNum}</div>
            </div>
          ))}
        </div>

        <div className="space-y-1">
          {stats.map(student => (
            <div key={student.id} className="grid grid-cols-8 gap-2 items-center">
              <div className="text-slate-300 text-sm font-medium truncate py-2" title={student.name}>
                {student.name}
              </div>
              {last7Days.map(day => {
                const status = getActivityStatus(student.id, day.fullDate)
                return (
                  <div key={day.fullDate} className="flex justify-center">
                    <div 
                      className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all
                        ${status === 'active' 
                          ? 'bg-green-500/30 text-green-400 border border-green-500/40' 
                          : 'bg-slate-800/50 text-slate-600 border border-slate-700/50'
                        }`}
                      title={status === 'active' ? `${student.name} played on ${day.fullDate}` : 'No activity'}
                    >
                      {status === 'active' ? <Icons.Check /> : <Icons.Minus />}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-500/30 border border-green-500/40" />
            <span className="text-slate-400 text-xs">Played</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-slate-800/50 border border-slate-700/50" />
            <span className="text-slate-400 text-xs">No Activity</span>
          </div>
        </div>
      </div>

      {inactiveStudents.length > 0 && (
        <div className="bg-red-500/5 rounded-xl p-5 border border-red-500/20">
          <h3 className="text-red-400 font-bold mb-3 flex items-center gap-2">
            <Icons.Alert /> ⚠️ Inactive Students (No activity in 7 days)
          </h3>
          <div className="flex flex-wrap gap-2">
            {inactiveStudents.map(s => (
              <div key={s.id} className="bg-red-500/10 text-red-400 px-3 py-2 rounded-lg text-sm border border-red-500/20 flex items-center gap-2">
                <span>{s.name}</span>
                <span className="text-red-300/60 text-xs">{s.lichess_username ? `@${s.lichess_username}` : 'No Lichess'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-slate-800/30 rounded-xl p-5 border border-slate-800 overflow-x-auto">
        <h3 className="text-white font-bold mb-4">📊 Detailed Stats</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-slate-400 border-b border-slate-700">
              <th className="text-left py-3 pr-4">Rank</th>
              <th className="text-left py-3 pr-4">Student</th>
              <th className="text-center py-3 px-3">Games</th>
              <th className="text-center py-3 px-3">Puzzles</th>
              <th className="text-center py-3 px-3">Active Days</th>
              <th className="text-center py-3 px-3">Last Active</th>
              <th className="text-center py-3 px-3">Rating</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((s, i) => (
              <tr key={s.id} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                <td className="py-3 pr-4">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                    ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' : i === 1 ? 'bg-slate-500/20 text-slate-300' : i === 2 ? 'bg-orange-500/20 text-orange-400' : 'text-slate-500'}`}>
                    {i + 1}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <p className="text-white font-semibold">{s.name}</p>
                  <p className="text-slate-500 text-xs">{s.lichess_username ? `@${s.lichess_username}` : 'No Lichess'}</p>
                </td>
                <td className="text-center py-3 px-3">
                  <span className={`font-bold ${s.games > 0 ? 'text-green-400' : 'text-slate-600'}`}>{s.games}</span>
                </td>
                <td className="text-center py-3 px-3">
                  <span className={`font-bold ${s.puzzles > 0 ? 'text-purple-400' : 'text-slate-600'}`}>{s.puzzles}</span>
                </td>
                <td className="text-center py-3 px-3">
                  <span className={`font-bold ${s.daysActive >= 5 ? 'text-green-400' : s.daysActive >= 3 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {s.daysActive}/7
                  </span>
                </td>
                <td className="text-center py-3 px-3">
                  <span className="text-slate-400 text-xs">
                    {s.lastActive ? new Date(s.lastActive).toLocaleDateString() : 'Never'}
                  </span>
                </td>
                <td className="text-center py-3 px-3">
                  <span className="text-yellow-400 font-bold">{s.rating || 'N/A'}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default BatchActivityPanel