const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

function loadEnv() {
  const env = {};
  try {
    const lines = fs.readFileSync('.env.local', 'utf8').split(/\n/);
    for (const l of lines) {
      const line = l.trim();
      if (!line || line.startsWith('#')) continue;
      const i = line.indexOf('=');
      if (i === -1) continue;
      const k = line.substring(0, i);
      const v = line.substring(i + 1);
      env[k] = v;
    }
  } catch (e) {
    // ignore
  }
  return env;
}

(async function main(){
  const env = loadEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anon) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
    process.exit(2);
  }

  const supabase = createClient(url, anon);

  const email = `e2e+${Date.now()}@example.com`;
  const password = 'Test1234!';

  console.log('Signing up test user:', email);
  const { data: signupData, error: signupError } = await supabase.auth.signUp({ email, password });
  if (signupError) {
    console.error('Signup error:', signupError);
    // Try service-role admin create if available
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
    if (serviceKey) {
      console.log('Attempting admin createUser via service role...');
      const admin = createClient(url, serviceKey);
      try {
        // @ts-ignore
        const { data: created, error: createErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
        if (createErr) {
          console.error('Admin createUser error:', createErr);
        } else {
          console.log('Admin created user:', created?.id ?? created);
        }
      } catch (e) {
        console.error('Admin createUser exception:', e);
      }
    }
  } else {
    console.log('Signup result:', signupData);
  }

  console.log('Attempting sign in...');
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
    console.error('Sign-in error:', signInError);
    process.exit(3);
  }

  console.log('Sign-in success. Session:', !!signInData?.session);
  if (signInData?.session) {
    console.log('access_token:', signInData.session.access_token?.slice(0, 20) + '...');
  }

  console.log('E2E signup/login test completed successfully.');
  process.exit(0);
})();
