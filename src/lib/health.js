import { supabase } from './supabaseClient'

// Dates are handled in user's local time and sent to DB as YYYY-MM-DD
function toDateKey(d) {
	const yyyy = d.getFullYear()
	const mm = String(d.getMonth() + 1).padStart(2, '0')
	const dd = String(d.getDate()).padStart(2, '0')
	return `${yyyy}-${mm}-${dd}`
}

export function getCurrentWeekRange() {
	// Week starts on Monday
	const now = new Date()
	const day = now.getDay() // 0=Sun..6=Sat
	const diffToMonday = (day === 0 ? -6 : 1 - day)
	const monday = new Date(now)
	monday.setDate(now.getDate() + diffToMonday)
	const sunday = new Date(monday)
	sunday.setDate(monday.getDate() + 6)
	return {
		startDateKey: toDateKey(monday),
		endDateKey: toDateKey(sunday)
	}
}

export async function fetchWeekHealthForUser(userId, startDateKey, endDateKey) {
	if (!userId) throw new Error('fetchWeekHealthForUser: userId is required')
	const { data, error } = await supabase
		.from('daily_health')
		.select('date, mood, water_glasses, sleep_hours, workout_minutes, steps')
		.eq('user_id', userId)
		.gte('date', startDateKey)
		.lte('date', endDateKey)
		.order('date', { ascending: true })
	if (error) throw error

	// Build map by date
	const byDate = new Map()
	for (const row of data || []) {
		byDate.set(row.date, row)
	}

	// Build a 7-day array Monday..Sunday
	const result = []
	const start = new Date(startDateKey)
	for (let i = 0; i < 7; i++) {
		const d = new Date(start)
		d.setDate(start.getDate() + i)
		const key = toDateKey(d)
		const row = byDate.get(key) || null
		result.push({
			date: key,
			mood: row?.mood ?? null,
			water_glasses: row?.water_glasses ?? 0,
			sleep_hours: row?.sleep_hours ?? 0,
			workout_minutes: row?.workout_minutes ?? 0,
			steps: row?.steps ?? 0
		})
	}

	return result
}

export async function upsertTodayForUser(userId, partial) {
	if (!userId) throw new Error('upsertTodayForUser: userId is required')
	const dateKey = toDateKey(new Date())
	const payload = { user_id: userId, date: dateKey, ...partial }
	// Requires a unique index on (user_id, date)
	const { data, error } = await supabase
		.from('daily_health')
		.upsert(payload, { onConflict: 'user_id,date' })
		.select()
		.limit(1)
		.single()
	if (error) throw error
	return data
}

export function mapWeekRowsToState(weekRows) {
	// weekRows is an array Monday..Sunday
	const water = weekRows.map(r => r.water_glasses || 0)
	const sleep = weekRows.map(r => Number(r.sleep_hours || 0))
	const workout = weekRows.map(r => r.workout_minutes || 0)
	const steps = weekRows.map(r => r.steps || 0)
	const weeklyMoods = weekRows.map(r => r.mood ?? 0)

	// Today's values if available
	const todayIdx = (() => {
		const today = new Date().getDay() // 0=Sun..6=Sat
		return today === 0 ? 6 : today - 1
	})()
	const todayRow = weekRows[todayIdx]

	const healthData = {
		waterIntake: todayRow?.water_glasses ?? 0,
		sleepHours: Number(todayRow?.sleep_hours ?? 0),
		workoutMinutes: todayRow?.workout_minutes ?? 0,
		steps: todayRow?.steps ?? 0
	}

	const weeklyHealthData = { water, sleep, workout, steps }
	const moodDataPatch = { currentMood: todayRow?.mood ?? 0, weeklyMoods }
	return { healthData, weeklyHealthData, moodDataPatch }
}
