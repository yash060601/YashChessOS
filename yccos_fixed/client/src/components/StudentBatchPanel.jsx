import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function StudentBatchPanel({
  student,
}) {

  const [batches, setBatches] =
    useState([])

  const [selectedBatch, setSelectedBatch] =
    useState(student.batch_id || '')

  useEffect(() => {

    loadBatches()

  }, [])

  const loadBatches =
    async () => {

      const { data, error } =
        await supabase
          .from('batches')
          .select('*')
          .order('batch_name')

      console.log('BATCHES:', data)
      console.log('ERROR:', error)

      setBatches(data || [])
    }

  const saveBatch =
    async () => {

      const { error } =
        await supabase
          .from('students')
          .update({
            batch_id: selectedBatch,
          })
          .eq('id', student.id)

      if (error) {
        console.log(error)
        alert('Error saving batch')
        return
      }

      alert(
        'Student moved successfully'
      )
    }

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <h2 className="text-3xl font-black text-white mb-6">
        Batch Assignment
      </h2>

      <select
        value={selectedBatch}
        onChange={(e) =>
          setSelectedBatch(
            e.target.value
          )
        }
        className="w-full bg-slate-800 p-4 rounded-2xl text-white"
      >

        <option value="">
          No Batch
        </option>

        {batches.map((batch) => (

          <option
            key={batch.id}
            value={batch.id}
          >
            {batch.batch_name}
          </option>

        ))}

      </select>

      <button
        onClick={saveBatch}
        className="mt-4 bg-green-500 px-6 py-3 rounded-2xl text-white font-bold"
      >
        Save Batch
      </button>

    </div>

  )
}

export default StudentBatchPanel