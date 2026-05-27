import { createBrowserClient } from '@supabase/ssr'
import { buildRuntimeSnapshot } from './runtime'

const runtime = buildRuntimeSnapshot()
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

function createMissingSupabaseClient(message: string): any {
	const missingResult = { data: null, error: new Error(message) }

	const queryProxy = new Proxy(
		{},
		{
			get(target, prop) {
				if (prop === 'then') {
					return (resolve: (value: typeof missingResult) => void) => resolve(missingResult)
				}

				if (prop === 'catch' || prop === 'finally') {
					return undefined
				}

				return () => queryProxy
			},
		}
	)

	return {
		auth: {
			getSession: async () => missingResult,
			onAuthStateChange: () => ({
				data: {
					subscription: {
						unsubscribe: () => {},
					},
				},
			}),
			signOut: async () => missingResult,
			signInWithPassword: async () => missingResult,
			signUp: async () => ({
				data: { user: null, session: null },
				error: missingResult.error,
			}),
		},
		from: () => queryProxy,
		rpc: async () => missingResult,
		storage: {
			from: () => queryProxy,
		},
	}
}

// createBrowserClient akan secara otomatis mengelola token
// dan menyimpannya langsung ke dalam Cookies, bukan Local Storage.
export const supabase: any =
	supabaseUrl && supabaseAnonKey
		? createBrowserClient(supabaseUrl, supabaseAnonKey)
		: createMissingSupabaseClient(
				`[AgriDirect] Missing Supabase env vars: ${[
					!runtime.supabaseUrlPresent ? 'NEXT_PUBLIC_SUPABASE_URL' : null,
					!runtime.supabaseAnonKeyPresent ? 'NEXT_PUBLIC_SUPABASE_ANON_KEY' : null,
				]
					.filter(Boolean)
					.join(', ')}. Set them in .env.local for localhost and in Vercel Environment Variables for deployment.`
			)