<table className="w-full text-sm text-left">
  <thead className="bg-slate-100 text-slate-700 text-xs uppercase">
    <tr>
      <th className="px-3 py-2">Rank</th>
      <th className="px-3 py-2">Category</th>
      <th className="px-3 py-2">Type</th>
      <th className="px-3 py-2 text-right">Score</th>
    </tr>
  </thead>
  <tbody className="divide-y divide-slate-200">
    {lbLoading ? (
      <tr>
        <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
          Loading list...
        </td>
      </tr>
    ) : leaderboard.length === 0 ? (
      <tr>
        <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
          No entries found for this filter yet.
        </td>
      </tr>
    ) : (
      leaderboard.map((row, index) => (
        <tr
          key={`${row.rank}-${index}`}
          className={row.isMe ? 'bg-blue-50 font-semibold text-blue-900' : 'bg-white text-slate-800'}
        >
          <td className="px-3 py-2">
            #{row.rank}
            {row.isMe && (
              <span className="ml-2 px-1.5 py-0.5 text-[10px] rounded bg-blue-600 text-white">
                YOU
              </span>
            )}
          </td>
          <td className="px-3 py-2">{row.category}</td>
          <td className="px-3 py-2">{row.reservationType}</td>
          <td className="px-3 py-2 text-right">{row.rawScore}</td>
        </tr>
      ))
    )}
  </tbody>
</table>