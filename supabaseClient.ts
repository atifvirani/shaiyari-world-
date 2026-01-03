
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cgtaemcfqixjkadbjapl.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNndGFlbWNmcWl4amthZGJqYXBsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc0MzA5OTIsImV4cCI6MjA4MzAwNjk5Mn0.aF4pqT8f5Ch6HAUUCmZaYMCpOBuh0THUj75luBJzk5w';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
