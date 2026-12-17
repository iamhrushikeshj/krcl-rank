'use client';
import { useState } from 'react';

const RESERVATION_TYPES = [
  'None (General)',
  'Land Loser',
  'Employment Exchange',
  'Domicile (Maharashtra)',
  'Domicile (Goa)',
  'Domicile (Karnataka)',
];

type Mode = 'submit' | 'lookup';
type FilterMode = 'post' | 'category' | 'type' | 'both';

export default function Home() {
  const [mode, setMode] = useState<Mode>('submit');
  const [url, setUrl] = useState('');
  const [rollInput, setRollInput] = useState('');
  const [reservationType, setReservationType] = useState(RESERVATION_TYPES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  const [filterMode, setFilterMode] = useState<FilterMode>('both');
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [lbLoading, setLbLoading] = useState(false);

  const fetchLeaderboard = async (resData: any, nextFilter: FilterMode) => {
    setLbLoading(true);
    setFilterMode(nextFilter);

    const payload: any = {
      examPost: resData.exam_post,
      myRoll: resData.roll_number,
    };
    if (nextFilter === 'category' || nextFilter === 'both') payload.category = resData.category;
    if (nextFilter === 'type' || nextFilter === 'both') payload.reservationType = resData.reservation_type;

    const lbRes = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const lbJson = await lbRes.json();
    setLbLoading(false);

    if (lbRes.ok) setLeaderboard(lbJson.list || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    setLeaderboard([]);

    const endpoint = mode === 'submit' ? '/api/predict' : '/api/lookup';
    const body =
      mode === 'submit'
        ? { url, reservationType }
        : { rollNumber: rollInput.trim() };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Something went wrong');
    } else {
      setResult(data.result);
      fetchLeaderboard(data.result, 'both');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">KRCL Rank Predictor</h1>
        <p className="text-sm text-slate-600 mt-1">
          Submit your official answer key URL or look up your live rank using your Roll Number.
        </p>

        {/* Mode Toggle Tabs */}
        <div className="mt-6 grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('submit');
              setError('');
            }}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              mode === 'submit'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Submit Answer Key
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('lookup');
              setError('');
            }}
            className={`py-2 text-sm font-medium rounded-lg transition ${
              mode === 'lookup'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Check Saved Rank
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'submit' ? (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-800">Answer Key URL</label>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://cdn.digialm.com/..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 p-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-800">Type / Quota</label>
                <select
                  value={reservationType}
                  onChange={(e) => setReservationType(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white text-slate-900 p-2.5 text-sm"
                >
                  {RESERVATION_TYPES.map((t) => (
                    <option key={t} value={t} className="text-slate-900 bg-white">
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-sm font-medium text-slate-800">Roll Number</label>
              <input
                type="text"
                required
                value={rollInput}
                onChange={(e) => setRollInput(e.target.value)}
                placeholder="e.g. XXXXXXX"
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 p-2.5 text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {loading
              ? 'Checking Rank...'
              : mode === 'submit'
              ? 'Check My Rank'
              : 'View Updated Rank'}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-6 space-y-6">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
              <div>
                <h2 className="font-semibold text-slate-900">
                  {result.candidate_name} ({result.roll_number})
                </h2>
                <p className="text-xs text-slate-600">
                  {result.exam_post} • {result.category} • {result.reservation_type}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <div className="text-xs text-slate-600">Raw Score</div>
                  <div className="text-xl font-bold text-blue-600">{result.raw_score} / 300</div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <div className="text-xs text-slate-600">Overall Post Rank</div>
                  <div className="text-xl font-bold text-slate-900">
                    {result.post_rank} / {result.total_in_post}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <div className="text-xs text-slate-600">{result.category} Rank</div>
                  <div className="text-xl font-bold text-slate-900">
                    {result.category_rank} / {result.total_in_category}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <div className="text-xs text-slate-600">{result.reservation_type} Rank</div>
                  <div className="text-lg font-bold text-slate-900">
                    {result.type_rank} / {result.total_in_type}
                  </div>
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200 col-span-2">
                  <div className="text-xs text-slate-600">
                    {result.reservation_type} + {result.category} Rank
                  </div>
                  <div className="text-lg font-bold text-slate-900">
                    {result.type_cat_rank} / {result.total_in_type_cat}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 text-center">
                Correct: {result.correct_count} | Wrong: {result.wrong_count}
              </p>
            </div>

            {/* Filtered Rank List / Leaderboard (No Roll Numbers) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-900 text-sm">
                  Standings (Top 100 in Selected Criteria)
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'both', label: 'Quota + Category' },
                    { id: 'type', label: result.reservation_type },
                    { id: 'category', label: result.category },
                    { id: 'post', label: 'All in Post' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => fetchLeaderboard(result, tab.id as FilterMode)}
                      className={`px-2.5 py-1 text-xs rounded-md font-medium border transition ${
                        filterMode === tab.id
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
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
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}