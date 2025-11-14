import { supabase } from './supabaseClient'

export async function signUp({ email, password, fullName }) {
	const { data, error } = await supabase.auth.signUp({
		email,
		password,
		options: {
			data: { full_name: fullName || null },
			emailRedirectTo: window.location.origin
		}
	})
	if (error) throw error
	return data
}

export async function signIn({ email, password }) {
	const { data, error } = await supabase.auth.signInWithPassword({ email, password })
	if (error) throw error
	return data
}

export async function signOut() {
	const { error } = await supabase.auth.signOut()
	if (error) throw error
}

export function onAuthChange(callback) {
	return supabase.auth.onAuthStateChange((_event, session) => callback(session))
}

export async function getCurrentUser() {
	const { data: { user } } = await supabase.auth.getUser()
	return user
}


