import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const BUSINESS_ID = process.env.NEXT_PUBLIC_BUSINESS_ID || '';
export const isConfigured = !!(url && anon && BUSINESS_ID);

export const supabase = isConfigured ? createClient(url, anon) : null;
