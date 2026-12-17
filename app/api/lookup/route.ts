import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  try {
    const { rollNumber } = await req.json();
    const cleanRoll = (rollNumber || '').trim();

    if (!cleanRoll) {
      return NextResponse.json({ error: 'Please enter your Roll Number.' }, { status: 400 });
    }

    // Find the candidate's saved submission in Supabase
    const { data: rows, error: findError } = await supabase
      .from('submissions')
      .select('roll_number, exam_post')
      .eq('roll_number', cleanRoll)
      .order('created_at', { ascending: false })
      .limit(1);

    if (findError) throw findError;

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { error: 'Roll Number not found. Please submit your Answer Key URL first.' },
        { status: 404 }
      );
    }

    const { roll_number, exam_post } = rows[0];

    // Fetch live updated rank
    const { data: rankData, error: rankError } = await supabase.rpc('get_candidate_rank', {
      p_roll: roll_number,
      p_post: exam_post,
    });

    if (rankError) throw rankError;

    if (!rankData || rankData.length === 0) {
      return NextResponse.json({ error: 'Could not calculate rank.' }, { status: 404 });
    }

    return NextResponse.json({ result: rankData[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}