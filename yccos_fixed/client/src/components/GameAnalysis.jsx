import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const Icons = {
  Brain: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>,
  Loader: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  External: () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>,
  TrendingUp: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
  TrendingDown: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>,
  Target: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
}

const GameAnalysis = ({ students }) => {
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [games, setGames] = useState([])
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  const analyzeGames = async () => {
    if (!selectedStudent?.lichess_username) {
      showMessage('Student has no Lichess username', 'error')
      return
    }

    setLoading(true)
    setGames([])
    setAnalysis(null)

    try {
      // Fetch recent games from Lichess
      const response = await fetch(
        `https://lichess.org/api/games/user/${selectedStudent.lichess_username}?max=50&perfType=rapid,blitz,classical&pgnInJson=true`
      )

      if (!response.ok) {
        throw new Error('Failed to fetch games')
      }

      const text = await response.text()
      const gameLines = text.split('\n').filter(line => line.trim().startsWith('['))
      
      // Parse basic game data (simplified)
      const parsedGames = []
      let currentGame = {}
      
      for (const line of gameLines) {
        if (line.includes('[Event ')) {
          if (currentGame.event) parsedGames.push(currentGame)
          currentGame = {}
        }
        if (line.includes('Event ')) currentGame.event = line.match(/"([^"]+)"/)?.[1]
        if (line.includes('Date ')) currentGame.date = line.match(/"([^"]+)"/)?.[1]
        if (line.includes('White ')) currentGame.white = line.match(/"([^"]+)"/)?.[1]
        if (line.includes('Black ')) currentGame.black = line.match(/"([^"]+)"/)?.[1]
        if (line.includes('Result ')) currentGame.result = line.match(/"([^"]+)"/)?.[1]
        if (line.includes('WhiteElo ')) currentGame.whiteElo = parseInt(line.match(/"([^"]+)"/)?.[1])
        if (line.includes('BlackElo ')) currentGame.blackElo = parseInt(line.match(/"([^"]+)"/)?.[1])
        if (line.includes('ECO ')) currentGame.opening = line.match(/"([^"]+)"/)?.[1]
        if (line.includes('Termination ')) currentGame.termination = line.match(/"([^"]+)"/)?.[1]
      }

      if (currentGame.event) parsedGames.push(currentGame)

      // Analyze games
      const userIsWhite = parsedGames.filter(g => g.white?.toLowerCase() === selectedStudent.lichess_username.toLowerCase())
      const userIsBlack = parsedGames.filter(g => g.black?.toLowerCase() === selectedStudent.lichess_username.toLowerCase())

      const wins = [...userIsWhite.filter(g => g.result === '1-0'), ...userIsBlack.filter(g => g.result === '0-1')]
      const losses = [...userIsWhite.filter(g => g.result === '0-1'), ...userIsBlack.filter(g => g.result === '1-0')]
      const draws = parsedGames.filter(g => g.result === '1/2-1/2')

      // Calculate ratings
      const recentGames = parsedGames.slice(-20)
      const avgOpponentRating = recentGames.reduce((sum, g) => {
        const isWhite = g.white?.toLowerCase() === selectedStudent.lichess_username.toLowerCase()
        return sum + (isWhite ? (g.blackElo || 1500) : (g.whiteElo || 1500))
      }, 0) / (recentGames.length || 1)

      // Determine strengths/weaknesses based on patterns
      const strengths = []
      const weaknesses = []

      // Win rate analysis
      const winRate = parsedGames.length > 0 ? (wins.length / parsedGames.length) * 100 : 0
      if (winRate > 55) strengths.push('Strong winning record')
      if (winRate < 45) weaknesses.push('Low win rate - needs more practice')

      // Draw rate
      const drawRate = parsedGames.length > 0 ? (draws.length / parsedGames.length) * 100 : 0
      if (drawRate > 30) strengths.push('Good at holding draws')
      if (drawRate < 10 && winRate < 50) weaknesses.push('Struggles to convert positions')

      // Rating performance
      const perfRating = avgOpponentRating + (wins.length - losses.length) * 10
      if (perfRating > selectedStudent.rating + 50) strengths.push('Playing above rating level')
      if (perfRating < selectedStudent.rating - 50) weaknesses.push('Underperforming vs rated opponents')

      // Opening variety (simplified)
      const uniqueOpenings = new Set(parsedGames.map(g => g.opening)).size
      if (uniqueOpenings > 10) strengths.push('Wide opening repertoire')
      if (uniqueOpenings < 5) weaknesses.push('Limited opening variety - predictable')

      // Time management (based on termination)
      const timeouts = parsedGames.filter(g => g.termination?.includes('time')).length
      if (timeouts > parsedGames.length * 0.2) weaknesses.push('Time trouble - needs faster play')

      setGames(parsedGames.slice(0, 10))
      setAnalysis({
        totalGames: parsedGames.length,
        wins: wins.length,
        losses: losses.length,
        draws: draws.length,
        winRate: winRate.toFixed(1),
        drawRate: drawRate.toFixed(1),
        avgOpponentRating: Math.round(avgOpponentRating),
        perfRating: Math.round(perfRating),
        strengths,
        weaknesses,
        recentForm: wins.length > losses.length ? 'Good' : wins.length < losses.length ? 'Struggling' : 'Stable',
      })

      // Save to database
      await supabase.from('game_analysis').insert([{
        student_id: selectedStudent.id,
        analyzed_at: new Date().toISOString(),
        strengths,
        weaknesses,
      }])

    } catch (err) {
      console.error('Analysis error:', err)
      showMessage('Failed to fetch games. Make sure username is public.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="text-purple-400"><Icons.Brain /></div>
        <h2 className="text-2xl font-black text-white">Lichess Game Analysis</h2>
      </div>

      {message && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 border
          ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-green-500/20 text-green-400 border-green-500/30'}`}>
          {message.type === 'success' ? <Icons.Check /> : <Icons.X />}
          {message.text}
        </div>
      )}

      <div className="flex flex-wrap gap-4 mb-6">
        <select
          value={selectedStudent?.id || ''}
          onChange={(e) => {
            setSelectedStudent(students.find(s => s.id === parseInt(e.target.value)))
            setAnalysis(null)
            setGames([])
          }}
          className="bg-slate-800 border border-slate-700 rounded-xl p-3.5 outline-none focus:border-purple-500 text-white min-w-[250px]"
        >
          <option value="">Select Student</option>
          {students.filter(s => s.lichess_username).map(student => (
            <option key={student.id} value={student.id}>
              {student.name} ({student.lichess_username})
            </option>
          ))}
        </select>

        <button
          onClick={analyzeGames}
          disabled={loading || !selectedStudent}
          className="bg-purple-500 hover:bg-purple-600 disabled:bg-purple-500/50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
        >
          {loading ? (
            <>
              <Icons.Loader />
              Analyzing...
            </>
          ) : (
            <>
              <Icons.Brain />
              Analyze Games
            </>
          )}
        </button>
      </div>

      {analysis && (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-800 text-center">
              <p className="text-slate-500 text-xs uppercase tracking-wider">Total Games</p>
              <p className="text-2xl font-black text-white mt-1">{analysis.totalGames}</p>
            </div>
            <div className="bg-green-500/10 rounded-xl p-4 border border-green-500/20 text-center">
              <p className="text-green-400 text-xs uppercase tracking-wider">Wins</p>
              <p className="text-2xl font-black text-green-400 mt-1">{analysis.wins}</p>
            </div>
            <div className="bg-red-500/10 rounded-xl p-4 border border-red-500/20 text-center">
              <p className="text-red-400 text-xs uppercase tracking-wider">Losses</p>
              <p className="text-2xl font-black text-red-400 mt-1">{analysis.losses}</p>
            </div>
            <div className="bg-yellow-500/10 rounded-xl p-4 border border-yellow-500/20 text-center">
              <p className="text-yellow-400 text-xs uppercase tracking-wider">Win Rate</p>
              <p className="text-2xl font-black text-yellow-400 mt-1">{analysis.winRate}%</p>
            </div>
            <div className="bg-purple-500/10 rounded-xl p-4 border border-purple-500/20 text-center">
              <p className="text-purple-400 text-xs uppercase tracking-wider">Form</p>
              <p className={`text-2xl font-black mt-1 ${analysis.recentForm === 'Good' ? 'text-green-400' : analysis.recentForm === 'Struggling' ? 'text-red-400' : 'text-yellow-400'}`}>
                {analysis.recentForm}
              </p>
            </div>
          </div>

          {/* Strengths */}
          {analysis.strengths.length > 0 && (
            <div className="bg-green-500/5 rounded-xl p-5 border border-green-500/20">
              <h3 className="text-green-400 font-bold mb-3 flex items-center gap-2">
                <Icons.TrendingUp /> Strengths
              </h3>
              <div className="flex flex-wrap gap-2">
                {analysis.strengths.map((s, i) => (
                  <span key={i} className="bg-green-500/10 text-green-400 px-3 py-2 rounded-lg text-sm font-medium border border-green-500/20">
                    ✓ {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Weaknesses */}
          {analysis.weaknesses.length > 0 && (
            <div className="bg-red-500/5 rounded-xl p-5 border border-red-500/20">
              <h3 className="text-red-400 font-bold mb-3 flex items-center gap-2">
                <Icons.TrendingDown /> Areas to Improve
              </h3>
              <div className="flex flex-wrap gap-2">
                {analysis.weaknesses.map((w, i) => (
                  <span key={i} className="bg-red-500/10 text-red-400 px-3 py-2 rounded-lg text-sm font-medium border border-red-500/20">
                ⚠ {w}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Performance Metrics */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-800">
              <h4 className="text-white font-bold mb-2 flex items-center gap-2">
                <Icons.Target /> Performance Rating
              </h4>
              <p className="text-3xl font-black text-purple-400">{analysis.perfRating}</p>
              <p className="text-slate-400 text-sm mt-1">vs Avg Opponent: {analysis.avgOpponentRating}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-800">
              <h4 className="text-white font-bold mb-2">Draw Rate</h4>
              <p className="text-3xl font-black text-yellow-400">{analysis.drawRate}%</p>
              <p className="text-slate-400 text-sm mt-1">({analysis.totalGames - analysis.wins - analysis.losses} draws)</p>
            </div>
          </div>

          {/* Recent Games */}
          <div>
            <h3 className="text-white font-bold mb-3">Recent Games (Last 10)</h3>
            <div className="space-y-2">
              {games.map((game, i) => {
                const isWhite = game.white?.toLowerCase() === selectedStudent.lichess_username.toLowerCase()
                const won = (isWhite && game.result === '1-0') || (!isWhite && game.result === '0-1')
                const lost = (isWhite && game.result === '0-1') || (!isWhite && game.result === '1-0')
                const result = won ? 'W' : lost ? 'L' : 'D'
                
                return (
                  <div key={i} className="bg-slate-800/30 rounded-lg p-3 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm
                        ${won ? 'bg-green-500/20 text-green-400' : lost ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                        {result}
                      </span>
                      <div>
                        <p className="text-white text-sm font-medium">
                          {isWhite ? 'White' : 'Black'} vs {isWhite ? game.black : game.white}
                        </p>
                        <p className="text-slate-500 text-xs">{game.date} | {game.opening || 'Unknown Opening'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-sm">{isWhite ? game.blackElo : game.whiteElo} Elo</p>
                      <p className="text-slate-500 text-xs">{game.termination}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GameAnalysis