import { isSupabaseConfigured } from '@/lib/supabase';

import * as supabaseBlog from './blogApi';
import * as supabaseClubs from './clubsApi';
import * as supabaseEvents from './eventsApi';
import { mockBackend } from './mockBackend';

/**
 * サークル機能のデータ操作窓口。
 * 画面ファイルからは必ずこの `api.ts` の関数を呼び出してください。
 *
 * - `.env` に Supabase が設定されていれば本物の Supabase（PostgreSQL + Storage）を使います。
 * - `.env` が未設定でも、初期シードデータ入りのローカルモック（AsyncStorage）でそのまま全機能が動きます。
 */

export const isMockBackend = !isSupabaseConfigured;

export const listMyClubIds = isSupabaseConfigured ? supabaseClubs.listMyClubIds : mockBackend.listMyClubIds;
export const listClubs = isSupabaseConfigured ? supabaseClubs.listClubs : mockBackend.listClubs;
export const getClub = isSupabaseConfigured ? supabaseClubs.getClub : mockBackend.getClub;
export const listMembers = isSupabaseConfigured ? supabaseClubs.listMembers : mockBackend.listMembers;
export const createClub = isSupabaseConfigured ? supabaseClubs.createClub : mockBackend.createClub;
export const updateClub = isSupabaseConfigured ? supabaseClubs.updateClub : mockBackend.updateClub;
export const deleteClub = isSupabaseConfigured ? supabaseClubs.deleteClub : mockBackend.deleteClub;
export const joinClub = isSupabaseConfigured ? supabaseClubs.joinClub : mockBackend.joinClub;
export const leaveClub = isSupabaseConfigured ? supabaseClubs.leaveClub : mockBackend.leaveClub;
export const applyForOfficial = isSupabaseConfigured ? supabaseClubs.applyForOfficial : mockBackend.applyForOfficial;
export const reviewOfficial = isSupabaseConfigured ? supabaseClubs.reviewOfficial : mockBackend.reviewOfficial;
export const setOfficialStatus = isSupabaseConfigured ? supabaseClubs.setOfficialStatus : mockBackend.setOfficialStatus;

export const listClubEvents = isSupabaseConfigured ? supabaseEvents.listClubEvents : mockBackend.listClubEvents;
export const listCalendarEvents = isSupabaseConfigured ? supabaseEvents.listCalendarEvents : mockBackend.listCalendarEvents;
export const createEvent = isSupabaseConfigured ? supabaseEvents.createEvent : mockBackend.createEvent;
export const deleteEvent = isSupabaseConfigured ? supabaseEvents.deleteEvent : mockBackend.deleteEvent;

export const listBlogPosts = isSupabaseConfigured ? supabaseBlog.listBlogPosts : mockBackend.listBlogPosts;
export const getBlogPost = isSupabaseConfigured ? supabaseBlog.getBlogPost : (postId: string, myUserId: string | null) => mockBackend.getBlogPost(postId, myUserId);
export const createBlogPost = isSupabaseConfigured ? supabaseBlog.createBlogPost : mockBackend.createBlogPost;
export const deleteBlogPost = isSupabaseConfigured ? supabaseBlog.deleteBlogPost : mockBackend.deleteBlogPost;
export const setBlogPostLike = isSupabaseConfigured ? supabaseBlog.setBlogPostLike : mockBackend.setBlogPostLike;
