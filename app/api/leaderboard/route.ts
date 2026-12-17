import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const { examPost, category, reservationType, myRoll } = await req.json();

    if (!examPost) {
      return NextResponse.json({ error: 'Exam post is required.' }, { status: 400 });
    }

    const { data, error } = await supabase.rpc('get_leaderboard', {
      p_post: examPost,
      p_category: category || null,
      p_type: reservationType || null,
      p_limit: 100,
    });

    if (error) throw error;

    // Mask other candidates' roll numbers for privacy
    const list = (data || []).map((row: any) => {
      const isMe = row.roll_number === myRoll;
      const maskedRoll =
        row.roll_number.length > 3
          ? '****' + row.roll_number.slice(-3)
          : '***';
      return {
        rank: row.rank,
        displayRoll: isMe ? row.roll_number : maskedRoll,
        isMe,
        category: row.category,
        reservationType: row.reservation_type,
        rawScore: row.raw_score,
        correct: row.correct_count,
        wrong: row.wrong_count,
      };
    });

    return NextResponse.json({ list });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}