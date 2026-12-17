import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Only allow official exam domains to prevent abuse
const ALLOWED_DOMAINS = ['digialm.com', 'konkanrailway.com', 'cdn.digialm.com'];

export async function POST(req: Request) {
  try {
    const { url, examPost, category, reservationType } = await req.json();

    if (!url || !examPost || !category || !reservationType) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    const parsedUrl = new URL(url);
    if (!ALLOWED_DOMAINS.some((d) => parsedUrl.hostname.endsWith(d))) {
      return NextResponse.json({ error: 'Please enter a valid official answer key URL.' }, { status: 400 });
    }

    const htmlRes = await fetch(url);
    if (!htmlRes.ok) {
      return NextResponse.json({ error: 'Could not fetch answer key. Link may be expired.' }, { status: 400 });
    }
    const html = await htmlRes.text();
    const $ = cheerio.load(html);

    // 1. Extract Candidate Details (matched to KRCL's exact HTML labels)
    let rollNumber = '';
    let candidateName = 'Candidate';
    let examDate = '';
    let shift = '';

    $('table tr').each((_, row) => {
      const cells = $(row).find('td');
      if (cells.length >= 2) {
        const key = $(cells[0]).text().replace(/\s+/g, ' ').trim().toLowerCase();
        const val = $(cells[1]).text().replace(/\s+/g, ' ').trim();

        if (!rollNumber && (key.includes('roll no') || key.includes('roll number') || key.includes('application no'))) {
          rollNumber = val;
        }
        if (
          candidateName === 'Candidate' &&
          (key.includes('applicant name') || key.includes('candidate name') || key.includes('participant name'))
        ) {
          candidateName = val;
        }
        if (!examDate && key.includes('exam date')) {
          examDate = val;
        }
        if (!shift && (key.includes('test time') || key.includes('shift') || key.includes('subject'))) {
          shift = val;
        }
      }
    });

    if (!rollNumber) {
      return NextResponse.json({ error: 'Could not detect Roll Number from the link.' }, { status: 400 });
    }

    // 2. Parse Question Panels (exact match for your KRCL HTML)
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;

    $('.question-pnl').each((_, pnl) => {
      const chosenText = $(pnl).find('.menu-tbl tr:contains("Chosen Option") td:last-child').text().trim();
      const rightAnsText = $(pnl).find('.rightAns').text().trim();
      // Extract the leading option digit (e.g. "2. The spacing..." -> "2")
      const rightMatch = rightAnsText.match(/^(\d+)/);
      const rightOptionNum = rightMatch ? rightMatch[1] : '';

      if (!chosenText || chosenText === '--' || chosenText.toLowerCase() === 'not answered') {
        unattempted++;
      } else if (chosenText === rightOptionNum) {
        correct++;
      } else {
        wrong++;
      }
    });

    // KRCL marking scheme: +1 for correct, -1/3 for wrong (adjust if needed for your post)
    const rawScore = Number((correct - wrong / 3).toFixed(2));

    // 3. Upsert into Supabase (avoids duplicate entries for same Roll + Post)
    const { error: upsertError } = await supabase.from('submissions').upsert(
      {
        roll_number: rollNumber,
        candidate_name: candidateName,
        exam_post: examPost,
        category,
        reservation_type: reservationType,
        exam_date: examDate,
        shift,
        correct_count: correct,
        wrong_count: wrong,
        unattempted_count: unattempted,
        raw_score: rawScore,
      },
      { onConflict: 'roll_number,exam_post' }
    );

    if (upsertError) throw upsertError;

    // 4. Fetch Rank
    const { data: rankData, error: rankError } = await supabase.rpc('get_candidate_rank', {
      p_roll: rollNumber,
      p_post: examPost,
    });

    if (rankError) throw rankError;

    return NextResponse.json({ result: rankData[0] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
