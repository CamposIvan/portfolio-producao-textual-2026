import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://vgbxeorhfmggcafochpz.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZnYnhlb3JoZm1nZ2NhZm9jaHB6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQyMzM4NzEsImV4cCI6MjEwOTgwOTg3MX0.PtbC5dEI33H2UdNWkZibyfyY--iITvY3AJsJy-yBXt8';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
