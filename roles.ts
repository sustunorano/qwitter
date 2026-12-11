import type { Session } from '@supabase/supabase-js';

export type QwitterRole = 'user' | 'developer' | 'owner';

export function getQwitterRole(session: Session | null): QwitterRole {
  const role = session?.user.app_metadata?.qwitter_role;

  if (role === 'owner' || role === 'developer') {
    return role;
  }

  return 'user';
}

export function canUseDeveloperTools(role: QwitterRole): boolean {
  return role === 'developer' || role === 'owner';
}

export function canManageQwitter(role: QwitterRole): boolean {
  return role === 'owner';
}
