const ParentWhatsappReportPanel = ({
  student,
}) => {

  const sendReport =
    () => {

      const text =
        encodeURIComponent(
          `Monthly report ready for ${student.name}`
        )

      window.open(
        `https://wa.me/${student.parent_phone}?text=${text}`,
        '_blank'
      )
    }

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">

      <button
        onClick={
          sendReport
        }
        className="bg-green-600 px-6 py-3 rounded-2xl text-white font-bold"
      >
        Send Via WhatsApp
      </button>

    </div>
  )
}

export default ParentWhatsappReportPanel