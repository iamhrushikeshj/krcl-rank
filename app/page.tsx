'use client';
import { useState } from 'react';

const POSTS = [
  'Asst. Loco Pilot',
  'Commercial Supervisor',
  'ESTM-III',
  'Goods Train Manager',
  'Junior Engineer (Civil)',
  'Junior Engineer (Mechanical)',
  'Section Controller',
  'Sr Section Engineer (Mech)',
  'Sr Section Engineer (S and T)',
  'Station Master',
  'Technician/III (Mechanical)',
  'Track Maintainer',
];

const CATEGORIES = ['UR', 'OBC-NCL', 'SC', 'ST', 'EWS'];

const RESERVATION_TYPES = [
  'None (General)',
  'Land Loser',
  'Employment Exchange',
  'Domicile (Maharashtra)',
  'Domicile (Goa)',
  'Domicile (Karnataka)',
];

export default function Home() {
  const [url, setUrl] = useState('');
  const [examPost, setExamPost] = useState(POSTS[0]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [reservationType, setReservationType] = useState(RESERVATION_TYPES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    const res = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, examPost, category, reservationType }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) setError(data.error || 'Something went wrong');
    else setResult(data.result);
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">KRCL Rank Predictor</h1>
        <p className="text-sm text-slate-600 mt-1">
          Paste your official answer key URL to calculate your raw score, post rank, category rank, and quota rank.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-800">Exam Post</label>
              <select
                value={examPost}
                onChange={(e) => setExamPost(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white text-slate-900 p-2.5 text-sm"
              >
                {POSTS.map((p) => (
                  <option key={p} value={p} className="text-slate-900 bg-white">
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-800">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white text-slate-900 p-2.5 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="text-slate-900 bg-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Calculating Rank...' : 'Check My Rank'}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-6 p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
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
                <div className="text-xl font-bold text-blue-600">{result.raw_score}</div>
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
              <div className="bg-white p-3 rounded-lg border border-slate-200 col-span-2 sm:col-span-2">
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
        )}
      </div>
    </main>
  );
}
