import { createClient } from '@supabase/supabase-js';

// Supabase project details
const supabaseUrl = 'https://plspuoopoypiqviswphk.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsc3B1b29wb3lwaXF2aXN3cGhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDYwNDA2MTYsImV4cCI6MjA2MTYxNjYxNn0.hcRZf6eSxYk5VxZrXmRVLZ4dHNxePkETa3ZyZ4m2WV8';

// Create a single supabase client for interacting with your database
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export { supabase };
export default supabase; 