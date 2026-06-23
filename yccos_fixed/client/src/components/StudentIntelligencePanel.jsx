import {
  useEffect,
  useState,
} from 'react'

import { supabase } from '../lib/supabase'

const StudentIntelligencePanel = ({
  student,
}) => {

  const [analysis, setAnalysis] =
    useState(null)

  useEffect(() => {

    const generateAnalysis =
      async () => {

        const rating =
          Number(student?.rating || 0)

        let strengths = []
        let weaknesses = []
        let homework = []
        let curriculum = []
        let summary = ''

        if (rating < 1000) {

          strengths = [
            'Learning fundamentals',
            'Regular game activity',
          ]

          weaknesses = [
            'Board vision',
            'Hanging pieces',
            'Basic tactics',
          ]

          homework = [
            '50 fork puzzles',
            '50 pin puzzles',
            'Play 5 rapid games',
          ]

          curriculum = [
            'Piece activity',
            'Tactical motifs',
            'Basic checkmates',
          ]

          summary =
            'Primary focus should be tactical awareness and avoiding one-move blunders.'

        } else if (rating < 1400) {

          strengths = [
            'Developing tactical skill',
            'Opening familiarity',
          ]

          weaknesses = [
            'Calculation',
            'Endgames',
            'Time management',
          ]

          homework = [
            '30 calculation exercises',
            'Study rook endgames',
            'Analyze 3 losses',
          ]

          curriculum = [
            'Calculation',
            'Rook endings',
            'Opening principles',
          ]

          summary =
            'Student should focus on converting advantages and improving calculation.'

        } else if (rating < 1800) {

          strengths = [
            'Good tactical awareness',
            'Competitive play',
          ]

          weaknesses = [
            'Positional understanding',
            'Deep calculation',
            'Complex endgames',
          ]

          homework = [
            'Annotate one master game',
            '100 calculation positions',
            'Tournament preparation',
          ]

          curriculum = [
            'Positional play',
            'Pawn structures',
            'Advanced endgames',
          ]

          summary =
            'Improvement now depends on positional understanding and advanced calculation.'

        } else {

          strengths = [
            'Strong practical play',
            'Tournament experience',
          ]

          weaknesses = [
            'Opening depth',
            'High-level endgames',
          ]

          homework = [
            'Opening preparation',
            'Advanced endgame study',
            'Deep game annotation',
          ]

          curriculum = [
            'Opening repertoire',
            'Advanced endgames',
            'Tournament preparation',
          ]

          summary =
            'Focus should shift toward refinement, preparation and competitive consistency.'

        }

        const data = {
          strengths,
          weaknesses,
          homework,
          curriculum,
          summary,
        }

        setAnalysis(data)

        await supabase
          .from('student_analysis')
          .upsert([
            {
              student_id: student.id,
              analysis: summary,
              curriculum:
                curriculum.join(', '),
              homework:
                homework.join(', '),
              weaknesses:
                weaknesses.join(', '),
              strengths:
                strengths.join(', '),
            },
          ])
      }

    generateAnalysis()

  }, [student])

  if (!analysis) return null

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <p className="text-cyan-400 text-sm">
        STUDENT INTELLIGENCE ENGINE
      </p>

      <h2 className="text-4xl font-black text-white mt-2 mb-8">
        AI Student Profile
      </h2>

      <div className="grid xl:grid-cols-2 gap-8">

        <div>

          <h3 className="text-green-400 text-2xl font-black mb-4">
            Strengths
          </h3>

          <div className="space-y-3">

            {analysis.strengths.map(
              (item, index) => (

                <div
                  key={index}
                  className="bg-slate-800 rounded-2xl p-4 text-white"
                >
                  {item}
                </div>

              )
            )}

          </div>

        </div>

        <div>

          <h3 className="text-red-400 text-2xl font-black mb-4">
            Weaknesses
          </h3>

          <div className="space-y-3">

            {analysis.weaknesses.map(
              (item, index) => (

                <div
                  key={index}
                  className="bg-slate-800 rounded-2xl p-4 text-white"
                >
                  {item}
                </div>

              )
            )}

          </div>

        </div>

      </div>

      <div className="mt-8">

        <h3 className="text-indigo-400 text-2xl font-black mb-4">
          Curriculum
        </h3>

        <div className="space-y-3">

          {analysis.curriculum.map(
            (item, index) => (

              <div
                key={index}
                className="bg-slate-800 rounded-2xl p-4 text-white"
              >
                {item}
              </div>

            )
          )}

        </div>

      </div>

      <div className="mt-8">

        <h3 className="text-purple-400 text-2xl font-black mb-4">
          Homework
        </h3>

        <div className="space-y-3">

          {analysis.homework.map(
            (item, index) => (

              <div
                key={index}
                className="bg-slate-800 rounded-2xl p-4 text-white"
              >
                {item}
              </div>

            )
          )}

        </div>

      </div>

      <div className="mt-8 bg-slate-800 rounded-3xl p-6">

        <h3 className="text-white text-2xl font-black mb-3">
          Summary
        </h3>

        <p className="text-slate-300">
          {analysis.summary}
        </p>

      </div>

    </div>
  )
}

export default StudentIntelligencePanel