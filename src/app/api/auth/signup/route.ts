import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { rateLimit, rateLimitResponse } from '@/lib/security/rateLimit';
import { isValidEmail, isStrongPassword, sanitizeName } from '@/lib/security/validate';

type SignupBody = {
  full_name?: string;
  email?: string;
  password?: string;
};

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
    const { allowed } = rateLimit(`signup:${ip}`, 5);
    if (!allowed) return rateLimitResponse();

    const body = (await req.json()) as SignupBody;
    const fullName = sanitizeName(body.full_name);
    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? '';

    if (!fullName || !email || !password) {
      return NextResponse.json({ error: 'Full name, email, and password are required.' }, { status: 400 });
    }

    if (!isValidEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const passwordCheck = isStrongPassword(password);
    if (!passwordCheck.valid) {
      return NextResponse.json({ error: passwordCheck.message }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !anonKey) {
      return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 500 });
    }

    if (process.env.NODE_ENV !== 'production' && serviceRoleKey) {
      const adminClient = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
      const { data, error } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          class: 'SEE'
        }
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({
        mode: 'admin',
        user: data.user
          ? {
              id: data.user.id,
              email: data.user.email,
              confirmed_at: data.user.email_confirmed_at
            }
          : null
      });
    }

    const anonClient = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } });
    const { data, error } = await anonClient.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          class: 'SEE'
        }
      }
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      mode: 'email',
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email,
            confirmed_at: data.user.email_confirmed_at
          }
        : null,
      session: Boolean(data.session)
    });
  } catch (error) {
    console.error('signup route error', error);
    return NextResponse.json({ error: 'Unable to create account right now.' }, { status: 500 });
  }
}
