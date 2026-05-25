import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// createBrowserClient akan secara otomatis mengelola token
// dan menyimpannya langsung ke dalam Cookies, bukan Local Storage.
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)