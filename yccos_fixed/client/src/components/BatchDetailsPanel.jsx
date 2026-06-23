import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function BatchDetailsPanel() {

  const [batches, setBatches] =
    useState([])

  const [students, setStudents] =
    useState([])

  const [selectedBatch, setSelectedBatch] =
    useState('')

  const [selectedStudents, setSelectedStudents] =
    useState([])

  useEffect(() => {

    loadData()

  }, [])

  const loadData =
    async () => {

      const { data: batchData } =
        await supabase
          .from('batches')
          .select('*')
          .order('batch_name')

      const { data: studentData } =
        await supabase
          .from('students')
          .select('*')
          .order('name')

      setBatches(batchData || [])
      setStudents(studentData || [])
    }

  const loadBatchStudents =
    async (batchId) => {

      setSelectedBatch(batchId)

      const selected =
        students
          .filter(
            s =>
              String(
                s.batch_id
              ) ===
              String(
                batchId
              )
          )
          .map(
            s => s.id
          )

      setSelectedStudents(
        selected
      )
    }

  const toggleStudent =
    (studentId) => {

      if (
        selectedStudents.includes(
          studentId
        )
      ) {

        setSelectedStudents(
          selectedStudents.filter(
            id =>
              id !==
              studentId
          )
        )

      } else {

        setSelectedStudents([
          ...selectedStudents,
          studentId,
        ])
      }
    }

  const saveStudents =
    async () => {

      if (
        !selectedBatch
      )
        return

      const oldStudents =
        students.filter(
          s =>
            String(
              s.batch_id
            ) ===
            String(
              selectedBatch
            )
        )

      for (
        const student of oldStudents
      ) {

        await supabase
          .from(
            'students'
          )
          .update({
            batch_id:
              null,
          })
          .eq(
            'id',
            student.id
          )
      }

      for (
        const studentId of selectedStudents
      ) {

        await supabase
          .from(
            'students'
          )
          .update({
            batch_id:
              selectedBatch,
          })
          .eq(
            'id',
            studentId
          )
      }

      alert(
        'Students Updated'
      )

      loadData()
    }

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mb-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Batch Students
      </h2>

      <select
        value={
          selectedBatch
        }
        onChange={(
          e
        ) =>
          loadBatchStudents(
            e.target.value
          )
        }
        className="w-full bg-slate-800 p-4 rounded-2xl text-white mb-6"
      >

        <option value="">
          Select Batch
        </option>

        {batches.map(
          batch => (

            <option
              key={
                batch.id
              }
              value={
                batch.id
              }
            >
              {
                batch.batch_name
              }
            </option>

          )
        )}

      </select>

      <div className="space-y-3 max-h-[500px] overflow-y-auto">

        {students.map(
          student => (

            <label
              key={
                student.id
              }
              className="flex items-center gap-3 bg-slate-800 p-4 rounded-2xl cursor-pointer"
            >

              <input
                type="checkbox"
                checked={selectedStudents.includes(
                  student.id
                )}
                onChange={() =>
                  toggleStudent(
                    student.id
                  )
                }
              />

              <span>
                {
                  student.name
                }
              </span>

            </label>

          )
        )}

      </div>

      <button
        onClick={
          saveStudents
        }
        className="mt-6 bg-green-500 px-8 py-4 rounded-2xl font-bold text-white"
      >
        Save Students
      </button>

    </div>

  )
}

export default BatchDetailsPanel