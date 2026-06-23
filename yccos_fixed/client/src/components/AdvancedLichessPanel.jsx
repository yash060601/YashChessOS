import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts'

const Icons = {
  Brain: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>,
  Loader: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  Target: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
  Clock: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  TrendUp: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  TrendDown: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>,
  Fire: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>,
  Puzzle: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7V4h3"/><path d="M4 17v3h3"/><path d="M20 7V4h-3"/><path d="M20 17v3h-3"/><path d="M9 9h6v6H9z"/></svg>,
  Swords: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="m13 19 6-6"/><path d="m16 16 4 4"/><path d="m19 21 2-2"/></svg>,
  Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>,
}

const AdvancedLichessPanel = ({ student }) => {
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [ratingHistory, setRatingHistory] = useState([])
  const [games, setGames] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [message, setMessage] = useState(null)

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  useEffect(() => {
    fetchLichess()
  }, [student])

  const fetchLichess = async () => {
    if (!student?.lichess_username) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const profileRes = await fetch(`https://lichess.org/api/user/${student.lichess_username}`)
      const profileData = await profileRes.json()
      setProfile(profileData)

      const historyRes = await fetch(`https://lichess.org/api/user/${student.lichess_username}/rating-history`)
      const historyData = await historyRes.json()
      setRatingHistory(historyData || [])

      const gamesRes = await fetch(
        `https://lichess.org/api/games/user/${student.lichess_username}?max=50&perfType=bullet,blitz,rapid,classical&pgnInJson=true&opening=true`
      )
      const gamesText = await gamesRes.text()
      const parsedGames = parseGames(gamesText)
      setGames(parsedGames)

      await supabase.from('rating_history').insert([{
        student_id: student.id,
        rating: profileData?.perfs?.rapid?.rating || 0,
        blitz_rating: profileData?.perfs?.blitz?.rating || 0,
        bullet_rating: profileData?.perfs?.bullet?.rating || 0,
        classical_rating: profileData?.perfs?.classical?.rating || 0,
        puzzle_rating: profileData?.perfs?.puzzle?.rating || 0,
        recorded_at: new Date().toISOString(),
      }])

    } catch (error) {
      console.error('Lichess fetch error:', error)
      showMessage('Failed to fetch Lichess data', 'error')
    } finally {
      setLoading(false)
    }
  }

  const parseGames = (pgnText) => {
    const games = []
    if (!pgnText.trim()) return games

    const blocks = pgnText.split('\n\n').filter(b => b.trim().startsWith('['))
    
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

  const getTimeControl = (tc) => {
    if (!tc) return 'Unknown'
    const seconds = parseInt(tc.split('+')[0])
    if (seconds <= 60) return 'Bullet'
    if (seconds <= 180) return 'Blitz'
    if (seconds <= 600) return 'Rapid'
    return 'Classical'
  }

  const processedGames = games.map(g => {
    const isWhite = g.white?.toLowerCase() === student.lichess_username?.toLowerCase()
    const won = (isWhite && g.result === '1-0') || (!isWhite && g.result === '0-1')
    const lost = (isWhite && g.result === '0-1') || (!isWhite && g.result === '1-0')
    const draw = g.result === '1/2-1/2'
    const timeControl = getTimeControl(g.timeControl)
    const opponentRating = isWhite ? g.blackElo : g.whiteElo
    const myRating = isWhite ? g.whiteElo : g.blackElo
    return { ...g, isWhite, won, lost, draw, timeControl, opponentRating, myRating }
  })

  const timeControlStats = ['Bullet', 'Blitz', 'Rapid', 'Classical'].map(tc => {
    const tcGames = processedGames.filter(g => g.timeControl === tc)
    const wins = tcGames.filter(g => g.won).length
    const total = tcGames.length
    return {
      name: tc,
      games: total,
      wins,
      losses: tcGames.filter(g => g.lost).length,
      draws: tcGames.filter(g => g.draw).length,
      winRate: total > 0 ? ((wins / total) * 100).toFixed(1) : 0,
      avgOpponent: total > 0 ? Math.round(tcGames.reduce((s, g) => s + (g.opponentRating || 0), 0) / total) : 0,
    }
  }).filter(s => s.games > 0)

  const openingStats = {}
  processedGames.forEach(g => {
    const opening = g.opening || 'Unknown'
    if (!openingStats[opening]) {
      openingStats[opening] = { name: opening, games: 0, wins: 0, losses: 0, draws: 0 }
    }
    openingStats[opening].games++
    if (g.won) openingStats[opening].wins++
    if (g.lost) openingStats[opening].losses++
    if (g.draw) openingStats[opening].draws++
  })
  const topOpenings = Object.values(openingStats)
    .sort((a, b) => b.games - a.games)
    .slice(0, 8)
    .map(o => ({ ...o, winRate: o.games > 0 ? ((o.wins / o.games) * 100).toFixed(1) : 0 }))

  const recentGames = processedGames.slice(0, 20)
  const formData = recentGames.map((g, i) => ({
    game: 20 - i,
    result: g.won ? 1 : g.draw ? 0.5 : 0,
    rating: g.myRating || student.rating || 1500,
  })).reverse()

  const activityData = {}
  const today = new Date()
  for (let i = 0; i < 30; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    activityData[dateStr] = 0
  }
  processedGames.forEach(g => {
    if (g.date && activityData[g.date] !== undefined) {
      activityData[g.date]++
    }
  })
  const heatmapData = Object.entries(activityData).map(([date, games]) => ({
    date: date.slice(5),
    games,
    day: new Date(date).getDay(),
  })).reverse()

  const totalGames = processedGames.length
  const wins = processedGames.filter(g => g.won).length
  const losses = processedGames.filter(g => g.lost).length
  const draws = processedGames.filter(g => g.draw).length
  const winRate = totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : 0

  const avgOpponent = totalGames > 0 
    ? Math.round(processedGames.reduce((s, g) => s + (g.opponentRating || 1500), 0) / totalGames)
    : 0

  const perfRating = totalGames > 0
    ? Math.round(avgOpponent + (wins - losses) * 10)
    : student.rating || 1500

  let currentWinStreak = 0
  let maxWinStreak = 0
  for (const g of processedGames) {
    if (g.won) {
      currentWinStreak++
      maxWinStreak = Math.max(maxWinStreak, currentWinStreak)
    } else {
      currentWinStreak = 0
    }
  }

  const rapidHistory = ratingHistory.find(h => h.name === 'Rapid')
  const ratingChartData = rapidHistory?.points?.slice(-20).map((p, i) => ({
    index: i + 1,
    rating: p[3],
    date: `${p[1]}/${p[2]}`,
  })) || []

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

  if (loading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
        <div className="flex items-center gap-3">
          <Icons.Loader />
          <h2 className="text-2xl font-black text-white">Loading Lichess Analytics...</h2>
        </div>
      </div>
    )
  }

  if (!student?.lichess_username) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center">
        <p className="text-slate-400 text-lg">No Lichess username set for this student</p>
        <p className="text-slate-600 text-sm mt-2">Add a Lichess username to see advanced analytics</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={`px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 border
          ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-green-500/20 text-green-400 border-green-500/30'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-indigo-300 text-sm font-bold uppercase tracking-wider">Advanced Lichess Analytics</p>
            <h2 className="text-3xl font-black text-white mt-1">{student.lichess_username}</h2>
            <p className="text-slate-400 text-sm mt-1">{totalGames} games analyzed | Last updated: {new Date().toLocaleDateString()}</p>
          </div>
          <button onClick={fetchLichess} className="bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all border border-indigo-500/30">
            ↻ Refresh
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'overview', label: '📊 Overview', icon: Icons.Target },
          { id: 'ratings', label: '📈 Ratings', icon: Icons.TrendUp },
          { id: 'openings', label: '♟ Openings', icon: Icons.Swords },
          { id: 'timecontrol', label: '⏱ Time Control', icon: Icons.Clock },
          { id: 'activity', label: '🔥 Activity', icon: Icons.Fire },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap
              ${activeTab === tab.id 
                ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' 
                : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'}`}
          >
            <tab.icon /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[
              { label: 'Rapid', value: profile?.perfs?.rapid?.rating || 'N/A', color: 'text-indigo-400', sub: '±' + (profile?.perfs?.rapid?.prog || 0) },
              { label: 'Blitz', value: profile?.perfs?.blitz?.rating || 'N/A', color: 'text-green-400', sub: '±' + (profile?.perfs?.blitz?.prog || 0) },
              { label: 'Bullet', value: profile?.perfs?.bullet?.rating || 'N/A', color: 'text-yellow-400', sub: '±' + (profile?.perfs?.bullet?.prog || 0) },
              { label: 'Puzzle', value: profile?.perfs?.puzzle?.rating || 'N/A', color: 'text-purple-400', sub: 'Rating' },
              { label: 'Win Rate', value: winRate + '%', color: 'text-cyan-400', sub: `${wins}W / ${losses}L / ${draws}D` },
              { label: 'Max Streak', value: maxWinStreak, color: 'text-red-400', sub: 'Win Streak' },
            ].map((stat, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
                <p className="text-slate-500 text-xs uppercase tracking-wider font-semibold">{stat.label}</p>
                <p className={`text-2xl font-black mt-1 ${stat.color}`}>{stat.value}</p>
                <p className="text-slate-600 text-xs mt-1">{stat.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Icons.Target /> Performance Rating</h3>
              <div className="flex items-end gap-4">
                <div>
                  <p className="text-4xl font-black text-purple-400">{perfRating}</p>
                  <p className="text-slate-400 text-sm">Performance vs {avgOpponent} avg opponent</p>
                </div>
                <div className={`text-2xl font-bold ${perfRating > (student.rating || 1500) ? 'text-green-400' : 'text-red-400'}`}>
                  {perfRating > (student.rating || 1500) ? '+' : ''}{perfRating - (student.rating || 1500)}
                </div>
              </div>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Icons.Fire /> Current Form</h3>
              <div className="flex gap-1">
                {recentGames.slice(0, 10).reverse().map((g, i) => (
                  <div key={i} className={`flex-1 h-8 rounded flex items-center justify-center text-xs font-bold
                    ${g.won ? 'bg-green-500/30 text-green-400' : g.draw ? 'bg-yellow-500/30 text-yellow-400' : 'bg-red-500/30 text-red-400'}`}>
                    {g.won ? 'W' : g.draw ? 'D' : 'L'}
                  </div>
                ))}
              </div>
              <p className="text-slate-400 text-sm mt-2">
                Last 10: {recentGames.slice(0, 10).filter(g => g.won).length}W - {recentGames.slice(0, 10).filter(g => g.draw).length}D - {recentGames.slice(0, 10).filter(g => g.lost).length}L
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ratings' && (
        <div className="space-y-6">
          {ratingChartData.length > 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-4">📈 Rapid Rating Trajectory</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={ratingChartData}>
                  <defs>
                    <linearGradient id="ratingGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#475569" fontSize={12} />
                  <YAxis stroke="#475569" fontSize={12} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#fff' }} />
                  <Area type="monotone" dataKey="rating" stroke="#6366f1" fill="url(#ratingGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-slate-500 text-center py-8">No rating history available</p>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-white font-bold mb-4">⏱ Ratings by Time Control</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Bullet', rating: profile?.perfs?.bullet?.rating, prog: profile?.perfs?.bullet?.prog, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
                { label: 'Blitz', rating: profile?.perfs?.blitz?.rating, prog: profile?.perfs?.blitz?.prog, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
                { label: 'Rapid', rating: profile?.perfs?.rapid?.rating, prog: profile?.perfs?.rapid?.prog, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/20' },
                { label: 'Classical', rating: profile?.perfs?.classical?.rating, prog: profile?.perfs?.classical?.prog, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
              ].map(tc => (
                <div key={tc.label} className={`${tc.bg} rounded-xl p-4 border text-center`}>
                  <p className="text-slate-400 text-xs uppercase">{tc.label}</p>
                  <p className={`text-2xl font-black ${tc.color} mt-1`}>{tc.rating || 'N/A'}</p>
                  {tc.prog !== 0 && (
                    <p className={`text-xs font-semibold ${tc.prog > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {tc.prog > 0 ? '↑' : '↓'} {Math.abs(tc.prog)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'openings' && (
        <div className="space-y-6">
          {topOpenings.length > 0 ? (
            <>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-white font-bold mb-4">♟ Opening Repertoire</h3>
                <div className="space-y-3">
                  {topOpenings.map((opening, i) => (
                    <div key={i} className="bg-slate-800/50 rounded-xl p-4 border border-slate-800">
                      <div className="flex justify-between items-center mb-2">
                        <div>
                          <p className="text-white font-semibold text-sm">{opening.name}</p>
                          <p className="text-slate-500 text-xs">{opening.games} games</p>
                        </div>
                        <div className="text-right">
                          <p className={`text-lg font-bold ${parseFloat(opening.winRate) >= 50 ? 'text-green-400' : 'text-red-400'}`}>
                            {opening.winRate}%
                          </p>
                          <p className="text-slate-500 text-xs">{opening.wins}W {opening.draws}D {opening.losses}L</p>
                        </div>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all ${parseFloat(opening.winRate) >= 50 ? 'bg-green-500' : 'bg-red-500'}`}
                          style={{ width: `${opening.winRate}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-white font-bold mb-4">📊 Opening Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={topOpenings.slice(0, 5)}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="games"
                      label={({ name, games }) => `${name.slice(0, 15)}${name.length > 15 ? '...' : ''}: ${games}`}
                    >
                      {topOpenings.slice(0, 5).map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#fff' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <p className="text-slate-500 text-center py-8">No opening data available. Play more games!</p>
          )}
        </div>
      )}

      {activeTab === 'timecontrol' && (
        <div className="space-y-6">
          {timeControlStats.length > 0 ? (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                {timeControlStats.map(tc => (
                  <div key={tc.name} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-white font-bold">{tc.name}</h3>
                      <span className={`text-lg font-bold ${parseFloat(tc.winRate) >= 50 ? 'text-green-400' : 'text-red-400'}`}>
                        {tc.winRate}% WR
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <div className="bg-green-500/10 rounded-lg p-2 text-center border border-green-500/20">
                        <p className="text-green-400 font-bold">{tc.wins}</p>
                        <p className="text-green-300 text-xs">Wins</p>
                      </div>
                      <div className="bg-red-500/10 rounded-lg p-2 text-center border border-red-500/20">
                        <p className="text-red-400 font-bold">{tc.losses}</p>
                        <p className="text-red-300 text-xs">Losses</p>
                      </div>
                      <div className="bg-yellow-500/10 rounded-lg p-2 text-center border border-yellow-500/20">
                        <p className="text-yellow-400 font-bold">{tc.draws}</p>
                        <p className="text-yellow-300 text-xs">Draws</p>
                      </div>
                    </div>
                    <p className="text-slate-500 text-xs">Avg Opponent: {tc.avgOpponent} Elo</p>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-white font-bold mb-4">Games by Time Control</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={timeControlStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#475569" />
                    <YAxis stroke="#475569" />
                    <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#fff' }} />
                    <Bar dataKey="games" fill="#6366f1" radius={[8, 8, 0, 0]} name="Games" />
                    <Bar dataKey="wins" fill="#10b981" radius={[8, 8, 0, 0]} name="Wins" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <p className="text-slate-500 text-center py-8">No time control data available</p>
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-white font-bold mb-4">🔥 Last 30 Days Activity</h3>
            <div className="grid grid-cols-7 gap-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="text-center text-slate-500 text-xs font-semibold py-1">{d}</div>
              ))}
              {Array.from({ length: 35 }, (_, i) => {
                const dataIndex = i - (new Date().getDay())
                const data = heatmapData[dataIndex]
                const intensity = data ? Math.min(data.games / 5, 1) : 0
                return (
                  <div
                    key={i}
                    className="aspect-square rounded-lg flex items-center justify-center text-xs font-bold transition-all"
                    style={{
                      backgroundColor: data 
                        ? `rgba(99, 102, 241, ${Math.max(intensity, 0.1)})` 
                        : 'transparent',
                      color: intensity > 0.5 ? '#fff' : '#6366f1'
                    }}
                    title={data ? `${data.date}: ${data.games} games` : ''}
                  >
                    {data?.games > 0 ? data.games : ''}
                  </div>
                )
              })}
            </div>
            <div className="flex items-center gap-2 mt-3 justify-end">
              <span className="text-slate-500 text-xs">Less</span>
              {[0.1, 0.3, 0.5, 0.7, 1].map((op, i) => (
                <div key={i} className="w-4 h-4 rounded" style={{ backgroundColor: `rgba(99, 102, 241, ${op})` }} />
              ))}
              <span className="text-slate-500 text-xs">More</span>
            </div>
          </div>

          {formData.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <h3 className="text-white font-bold mb-4">📉 Recent Form (Last 20 Games)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={formData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="game" stroke="#475569" fontSize={12} />
                  <YAxis domain={[0, 1]} stroke="#475569" fontSize={12} tickFormatter={(v) => v === 1 ? 'Win' : v === 0.5 ? 'Draw' : 'Loss'} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#fff' }} />
                  <Line type="step" dataKey="result" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Active Days', value: Object.values(activityData).filter(v => v > 0).length, color: 'text-indigo-400' },
              { label: 'Total Games', value: totalGames, color: 'text-green-400' },
              { label: 'Avg/Day', value: totalGames > 0 ? (totalGames / 30).toFixed(1) : 0, color: 'text-yellow-400' },
              { label: 'Peak Day', value: Math.max(...Object.values(activityData), 0), color: 'text-red-400' },
            ].map((stat, i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center">
                <p className="text-slate-500 text-xs uppercase">{stat.label}</p>
                <p className={`text-2xl font-black ${stat.color} mt-1`}>{stat.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdvancedLichessPanel