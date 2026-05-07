// supabase.js
// Initialize Supabase client
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// ⚠️ Replace these with your Supabase credentials
const SUPABASE_URL = "https://wnlgkvxnuwlyuiogrtzo.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndubGdrdnhudXdseXVpb2dydHpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNTQ0NjQsImV4cCI6MjA5MjkzMDQ2NH0.q45r21McPDXAVNpzL9WRhf-qwfwPtrM6V4qRuZIGB2w";

// Create and export Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
