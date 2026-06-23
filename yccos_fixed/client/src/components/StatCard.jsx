const StatCard = ({
  title,
  value,
}) => {

  return (
    <div className="bg-linear-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-3xl p-6 hover:scale-[1.02] transition-all duration-300">

      <p className="text-slate-400 text-sm">
        {title}
      </p>

      <h3 className="text-4xl font-black mt-3 text-white">
        {value}
      </h3>

      <div className="mt-6 flex items-center gap-2">

        <div className="w-2 h-2 rounded-full bg-green-400"></div>

        <p className="text-sm text-green-400">
          Live Academy Data
        </p>

      </div>

    </div>
  )
}

export default StatCard