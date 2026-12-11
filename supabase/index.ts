import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type DeveloperRole = 'owner' | 'developer';

type LoginBody = {
  identifier?: string;
  password?: string;
};

function jsonResponse(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function constantTimeEqual(left: string, right: string): boolean {
  const encoder = new TextEncoder();
  const leftBytes = encoder.encode(left);
  const rightBytes = encoder.encode(right);
  const maxLength = Math.max(leftBytes.length, rightBytes.length);
  let difference = leftBytes.length ^ rightBytes.length;

  for (let index = 0; index < maxLength; index += 1) {
    difference |= (leftBytes[index] ?? 0) ^ (rightBytes[index] ?? 0);
  }

  return difference === 0;
}

function matchCredentials(identifier: string, password: string): DeveloperRole | null {
  const ownerIdentifier = Deno.env.get('QWITTER_OWNER_LOGIN_EMAIL') ?? '';
  const ownerPassword = Deno.env.get('QWITTER_OWNER_LOGIN_PASSWORD') ?? '';
  const developerIdentifier = Deno.env.get('QWITTER_DEVELOPER_LOGIN_EMAIL') ?? '';
  const developerPassword = Deno.env.get('QWITTER_DEVELOPER_LOGIN_PASSWORD') ?? '';

  if (
    ownerIdentifier &&
    ownerPassword &&
    constantTimeEqual(identifier, ownerIdentifier.trim().toLowerCase()) &&
    constantTimeEqual(password, ownerPassword)
  ) {
    return 'owner';
  }

  if (
    developerIdentifier &&
    developerPassword &&
    constantTimeEqual(identifier, developerIdentifier.trim().toLowerCase()) &&
    constantTimeEqual(password, developerPassword)
  ) {
    return 'developer';
  }

  return null;
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (request.method !== 'POST') {
    return jsonResponse(405, { success: false, message: 'Method not allowed.' });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(500, { success: false, message: 'Server configuration is incomplete.' });
  }

  const authorization = request.headers.get('Authorization') ?? '';
  const accessToken = authorization.replace(/^Bearer\s+/i, '');
  if (!accessToken) {
    return jsonResponse(401, { success: false, message: 'Authentication is required.' });
  }

  let body: LoginBody;
  try {
    body = (await request.json()) as LoginBody;
  } catch {
    return jsonResponse(400, { success: false, message: 'Invalid request body.' });
  }

  const identifier = (body.identifier ?? '').trim().toLowerCase();
  const password = body.password ?? '';
  if (!identifier || !password || identifier.length > 200 || password.length > 200) {
    return jsonResponse(400, { success: false, message: 'Invalid credentials.' });
  }

  const role = matchCredentials(identifier, password);
  if (!role) {
    return jsonResponse(401, {
      success: false,
      message: '開発者IDまたはパスワードが正しくありません。',
    });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await admin.auth.getUser(accessToken);
  if (authError || !authData.user || authData.user.is_anonymous !== true) {
    return jsonResponse(401, {
      success: false,
      message: '開発者ログイン用の一時セッションを確認できませんでした。',
    });
  }

  const user = authData.user;
  const nickname = role === 'owner' ? 'Qwitter代表者' : 'Qwitter開発者';

  const { error: profileError } = await admin.from('profiles').upsert(
    {
      id: user.id,
      nickname,
      faculty: null,
      grade: null,
      is_verified: false,
    },
    { onConflict: 'id' },
  );

  if (profileError) {
    return jsonResponse(500, {
      success: false,
      message: '開発者プロフィールを準備できませんでした。DB migrationを確認してください。',
    });
  }

  const { error: roleError } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: {
      ...user.app_metadata,
      qwitter_role: role,
    },
  });

  if (roleError) {
    return jsonResponse(500, {
      success: false,
      message: '開発者権限を設定できませんでした。',
    });
  }

  return jsonResponse(200, { success: true, role });
});
