import { createSupabaseServerClient } from '@/lib/supabase/server';
import { fetchProgressRecords } from '@/lib/progress';

export async function GET() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return new Response('Unauthorized', { status: 401 });

  try {
    const progress = await fetchProgressRecords(supabase, user.id);
    return Response.json({ progress }, { status: 200 });
  } catch (error) {
    console.error('GET /api/progress failed', error);
    return Response.json({ error: 'Unable to load progress right now', progress: [] }, { status: 200 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { subject, chapter } = body;

    if (!subject || !chapter) return new Response('Missing subject/chapter', { status: 400 });

    const supabase = createSupabaseServerClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user) return new Response('Unauthorized', { status: 401 });

    // Progress is now derived from conversations when the progress table is unavailable.
    // Keep this endpoint tolerant and treat updates as a no-op in that case.
    const { error } = await supabase.from('progress').select('id').limit(1);
    if (error && error.message.includes('schema cache')) {
      return new Response(null, { status: 204 });
    }

    const { data: existing } = await supabase
      .from('progress')
      .select('id,questions_asked')
      .eq('user_id', user.id)
      .eq('subject', subject)
      .eq('chapter', chapter)
      .single();

    if (existing) {
      const record = existing as { id: string; questions_asked?: number };
      const nextCount = (typeof record.questions_asked === 'number' ? record.questions_asked : 0) + 1;
      await supabase.from('progress').update({ questions_asked: nextCount, last_studied_at: new Date().toISOString() }).eq('id', record.id);
    } else {
      await supabase.from('progress').insert([{ user_id: user.id, subject, chapter, questions_asked: 1 }]);
    }

    return new Response(null, { status: 204 });
  } catch (err) {
    console.error(err);
    return new Response('Internal error', { status: 500 });
  }
}
