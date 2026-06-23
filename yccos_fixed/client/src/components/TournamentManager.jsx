import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const Icons = {
  Trophy: () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>,
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Calendar: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>,
  Clock: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Users: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  External: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>,
  Loader: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>,
}

const TournamentManager = ({ students }) => {
  const [tournaments, setTournaments] = useState([])
  const [selectedTournament, setSelectedTournament] = useState(null)
  const [activeTab, setActiveTab] = useState('upcoming')
  const [message, setMessage] = useState(null)
  const [loading, setLoading] = useState(false)

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 3000)
  }

  useEffect(() => {
    loadTournaments()
  }, [])

  const loadTournaments = async () => {
    const { data, error } = await supabase
      .from('tournaments')
      .select('*, tournament_participants(*, students(name, lichess_username, rating))')
      .order('tournament_date', { ascending: false })

    if (error) {
      console.error('Error loading tournaments:', error)
      return
    }

    setTournaments(data || [])
  }

  // Auto-create next Saturday & Sunday tournaments
  const createWeekendTournaments = async () => {
    setLoading(true)
    const today = new Date()
    const nextSat = new Date(today)
    nextSat.setDate(today.getDate() + (6 - today.getDay() + 7) % 7)
    const nextSun = new Date(nextSat)
    nextSun.setDate(nextSat.getDate() + 1)

    const dates = [nextSat, nextSun]

    for (const date of dates) {
      const dateStr = date.toISOString().split('T')[0]
      
      // Check if already exists
      const { data: existing } = await supabase
        .from('tournaments')
        .select('*')
        .eq('tournament_date', dateStr)

      if (existing && existing.length > 0) continue

      await supabase.from('tournaments').insert([{
        tournament_name: 'Practice Tournament',
        tournament_date: dateStr,
        tournament_time: '20:00:00',
        format: '7+2 Rapid',
        duration_minutes: 60,
        status: 'scheduled',
      }])
    }

    showMessage('Weekend tournaments created!')
    loadTournaments()
    setLoading(false)
  }

  const registerStudent = async (tournamentId, student) => {
    const { error } = await supabase
      .from('tournament_participants')
      .insert([{
        tournament_id: tournamentId,
        student_id: student.id,
        lichess_username: student.lichess_username,
      }])

    if (error) {
      showMessage('Already registered or error', 'error')
      return
    }

    showMessage(`${student.name} registered!`)
    loadTournaments()
  }

  const updateResults = async (tournamentId, participantId, rank, score, games, ratingChange) => {
    const { error } = await supabase
      .from('tournament_participants')
      .update({
        final_rank: rank,
        score: score,
        games_played: games,
        rating_change: ratingChange,
      })
      .eq('id', participantId)

    if (error) {
      showMessage('Failed to update', 'error')
      return
    }

    showMessage('Results updated!')
    loadTournaments()
  }

  const markComplete = async (tournamentId) => {
    const { error } = await supabase
      .from('tournaments')
      .update({ status: 'completed' })
      .eq('id', tournamentId)

    if (error) {
      showMessage('Failed to update', 'error')
      return
    }

    showMessage('Tournament marked complete!')
    loadTournaments()
  }

  const upcoming = tournaments.filter(t => t.status === 'scheduled')
  const completed = tournaments.filter(t => t.status === 'completed')

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="text-yellow-400"><Icons.Trophy /></div>
          <h2 className="text-2xl font-black text-white">Tournament Manager</h2>
        </div>
        <button
          onClick={createWeekendTournaments}
          disabled={loading}
          className="bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 border border-yellow-500/20"
        >
          {loading ? <Icons.Loader /> : <Icons.Calendar />}
          Auto-Create Weekend
        </button>
      </div>

      {message && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 border
          ${message.type === 'error' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-green-500/20 text-green-400 border-green-500/30'}`}>
          {message.type === 'success' ? <Icons.Check /> : <Icons.X />}
          {message.text}
        </div>
      )}

      <div className="flex gap-2 mb-6 bg-slate-800/50 p-1 rounded-xl">
        <button onClick={() => setActiveTab('upcoming')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'upcoming' ? 'bg-yellow-500 text-white' : 'text-slate-400 hover:text-white'}`}>
          Upcoming ({upcoming.length})
        </button>
        <button onClick={() => setActiveTab('completed')} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm transition-all ${activeTab === 'completed' ? 'bg-yellow-500 text-white' : 'text-slate-400 hover:text-white'}`}>
          Completed ({completed.length})
        </button>
      </div>

      {/* Upcoming Tournaments */}
      {activeTab === 'upcoming' && (
        <div className="space-y-4">
          {upcoming.length === 0 && <p className="text-slate-500 text-center py-8">No upcoming tournaments. Click "Auto-Create Weekend" to generate Saturday & Sunday tournaments.</p>}
          
          {upcoming.map(tournament => (
            <div key={tournament.id} className="bg-slate-800/50 rounded-xl p-5 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-white font-bold text-lg">{tournament.tournament_name}</h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-slate-400">
                    <span className="flex items-center gap-1"><Icons.Calendar /> {tournament.tournament_date}</span>
                    <span className="flex items-center gap-1"><Icons.Clock /> {tournament.tournament_time?.slice(0, 5)}</span>
                    <span className="bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full text-xs font-medium">{tournament.format}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-sm flex items-center gap-1">
                    <Icons.Users /> {tournament.tournament_participants?.length || 0} players
                  </span>
                  <button onClick={() => markComplete(tournament.id)} className="bg-green-500/10 hover:bg-green-500/20 text-green-400 px-3 py-2 rounded-lg text-sm font-semibold transition-all border border-green-500/20">
                    <Icons.Check /> Done
                  </button>
                </div>
              </div>

              {/* Registration */}
              <div className="space-y-3">
                <h4 className="text-white font-semibold text-sm uppercase tracking-wider">Register Players</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {students.filter(s => s.lichess_username && !tournament.tournament_participants?.some(p => p.student_id === s.id)).map(student => (
                    <button
                      key={student.id}
                      onClick={() => registerStudent(tournament.id, student)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-xl text-sm font-medium transition-all border border-slate-700 hover:border-slate-600 flex items-center gap-2"
                    >
                      <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-xs font-bold">
                        {student.name?.charAt(0).toUpperCase()}
                      </div>
                      {student.name}
                    </button>
                  ))}
                </div>
                {students.filter(s => s.lichess_username && !tournament.tournament_participants?.some(p => p.student_id === s.id)).length === 0 && (
                  <p className="text-slate-500 text-sm">All eligible students registered!</p>
                )}

                {/* Registered Players */}
                {tournament.tournament_participants?.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-2">Registered ({tournament.tournament_participants.length})</h4>
                    <div className="flex flex-wrap gap-2">
                      {tournament.tournament_participants.map(p => (
                        <div key={p.id} className="bg-yellow-500/10 text-yellow-400 px-3 py-2 rounded-lg text-sm font-medium border border-yellow-500/20 flex items-center gap-2">
                          <span>{p.students?.name || p.lichess_username}</span>
                          <span className="text-xs text-slate-500">({p.lichess_username})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Completed Tournaments */}
      {activeTab === 'completed' && (
        <div className="space-y-4">
          {completed.length === 0 && <p className="text-slate-500 text-center py-8">No completed tournaments yet.</p>}
          
          {completed.map(tournament => (
            <div key={tournament.id} className="bg-slate-800/50 rounded-xl p-5 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-white font-bold text-lg">{tournament.tournament_name}</h3>
                  <p className="text-slate-400 text-sm">{tournament.tournament_date} | {tournament.format}</p>
                </div>
                <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-medium border border-green-500/30">Completed</span>
              </div>

              {/* Results Table */}
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left py-2 px-3 text-slate-500 text-xs uppercase tracking-wider">Rank</th>
                    <th className="text-left py-2 px-3 text-slate-500 text-xs uppercase tracking-wider">Player</th>
                    <th className="text-center py-2 px-3 text-slate-500 text-xs uppercase tracking-wider">Score</th>
                    <th className="text-center py-2 px-3 text-slate-500 text-xs uppercase tracking-wider">Games</th>
                    <th className="text-center py-2 px-3 text-slate-500 text-xs uppercase tracking-wider">Rating Δ</th>
                  </tr>
                </thead>
                <tbody>
                  {tournament.tournament_participants?.sort((a, b) => (a.final_rank || 999) - (b.final_rank || 999)).map(p => (
                    <tr key={p.id} className="border-b border-slate-800/50">
                      <td className="py-2 px-3 text-white font-bold">
                        {p.final_rank === 1 ? '🥇' : p.final_rank === 2 ? '🥈' : p.final_rank === 3 ? '🥉' : p.final_rank || '-'}
                      </td>
                      <td className="py-2 px-3 text-white">{p.students?.name || p.lichess_username}</td>
                      <td className="py-2 px-3 text-center text-yellow-400 font-bold">{p.score || '-'}</td>
                      <td className="py-2 px-3 text-center text-slate-400">{p.games_played || '-'}</td>
                      <td className={`py-2 px-3 text-center font-bold ${(p.rating_change || 0) > 0 ? 'text-green-400' : (p.rating_change || 0) < 0 ? 'text-red-400' : 'text-slate-400'}`}>
                        {p.rating_change > 0 ? '+' : ''}{p.rating_change || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Update Results Button */}
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2">
                {tournament.tournament_participants?.map(p => (
                  <div key={p.id} className="bg-slate-800 rounded-lg p-3 border border-slate-700">
                    <p className="text-white text-sm font-medium mb-2">{p.students?.name}</p>
                    <div className="space-y-2">
                      <input type="number" placeholder="Rank" defaultValue={p.final_rank || ''} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white text-sm" />
                      <input type="number" placeholder="Score" defaultValue={p.score || ''} step="0.5" className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white text-sm" />
                      <input type="number" placeholder="Games" defaultValue={p.games_played || ''} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white text-sm" />
                      <input type="number" placeholder="Rating Δ" defaultValue={p.rating_change || ''} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-white text-sm" />
                      <button onClick={() => {
                        const inputs = document.querySelectorAll(`[data-participant="${p.id}"] input`)
                        updateResults(tournament.id, p.id, inputs[0].value, inputs[1].value, inputs[2].value, inputs[3].value)
                      }} className="w-full bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 rounded-lg py-1 text-xs font-semibold transition-all" data-participant={p.id}>
                        Save
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TournamentManager