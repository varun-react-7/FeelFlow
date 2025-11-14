import { supabase } from './supabaseClient.js'

// Workout Plans Management
export const createWorkoutPlan = async (userId, planData) => {
  try {
    const { data, error } = await supabase
      .from('workout_plans')
      .insert([
        {
          user_id: userId,
          name: planData.name,
          description: planData.description,
          difficulty: planData.difficulty,
          duration_weeks: planData.durationWeeks,
          days_per_week: planData.daysPerWeek,
          is_active: planData.isActive || true
        }
      ])
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating workout plan:', error)
    throw error
  }
}

export const getWorkoutPlans = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('workout_plans')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching workout plans:', error)
    throw error
  }
}

export const updateWorkoutPlan = async (planId, updates) => {
  try {
    const { data, error } = await supabase
      .from('workout_plans')
      .update(updates)
      .eq('id', planId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating workout plan:', error)
    throw error
  }
}

export const deleteWorkoutPlan = async (planId) => {
  try {
    const { error } = await supabase
      .from('workout_plans')
      .delete()
      .eq('id', planId)

    if (error) throw error
    return true
  } catch (error) {
    console.error('Error deleting workout plan:', error)
    throw error
  }
}

// Exercises Management
export const createExercise = async (exerciseData) => {
  try {
    const { data, error } = await supabase
      .from('exercises')
      .insert([
        {
          name: exerciseData.name,
          description: exerciseData.description,
          category: exerciseData.category,
          muscle_groups: exerciseData.muscleGroups,
          equipment: exerciseData.equipment,
          difficulty: exerciseData.difficulty,
          instructions: exerciseData.instructions,
          video_url: exerciseData.videoUrl,
          image_url: exerciseData.imageUrl
        }
      ])
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating exercise:', error)
    throw error
  }
}

export const getExercises = async (filters = {}) => {
  try {
    let query = supabase
      .from('exercises')
      .select('*')

    if (filters.category) {
      query = query.eq('category', filters.category)
    }
    if (filters.difficulty) {
      query = query.eq('difficulty', filters.difficulty)
    }
    if (filters.muscleGroup) {
      query = query.contains('muscle_groups', [filters.muscleGroup])
    }

    const { data, error } = await query.order('name')

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching exercises:', error)
    throw error
  }
}

export const getExerciseById = async (exerciseId) => {
  try {
    const { data, error } = await supabase
      .from('exercises')
      .select('*')
      .eq('id', exerciseId)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching exercise:', error)
    throw error
  }
}

// Workout Sessions Management
export const createWorkoutSession = async (userId, sessionData) => {
  try {
    const { data, error } = await supabase
      .from('workout_sessions')
      .insert([
        {
          user_id: userId,
          workout_plan_id: sessionData.workoutPlanId,
          name: sessionData.name,
          date: sessionData.date,
          duration_minutes: sessionData.durationMinutes,
          calories_burned: sessionData.caloriesBurned,
          notes: sessionData.notes,
          status: sessionData.status || 'completed'
        }
      ])
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating workout session:', error)
    throw error
  }
}

export const getWorkoutSessions = async (userId, filters = {}) => {
  try {
    let query = supabase
      .from('workout_sessions')
      .select(`
        *,
        workout_plans (
          name,
          description
        )
      `)
      .eq('user_id', userId)

    if (filters.startDate && filters.endDate) {
      query = query.gte('date', filters.startDate).lte('date', filters.endDate)
    }
    if (filters.workoutPlanId) {
      query = query.eq('workout_plan_id', filters.workoutPlanId)
    }

    const { data, error } = await query.order('date', { ascending: false })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching workout sessions:', error)
    throw error
  }
}

export const updateWorkoutSession = async (sessionId, updates) => {
  try {
    const { data, error } = await supabase
      .from('workout_sessions')
      .update(updates)
      .eq('id', sessionId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating workout session:', error)
    throw error
  }
}

// Exercise Sets Management
export const createExerciseSet = async (sessionId, exerciseId, setData) => {
  try {
    const { data, error } = await supabase
      .from('exercise_sets')
      .insert([
        {
          workout_session_id: sessionId,
          exercise_id: exerciseId,
          set_number: setData.setNumber,
          reps: setData.reps,
          weight: setData.weight,
          duration_seconds: setData.durationSeconds,
          distance: setData.distance,
          rest_seconds: setData.restSeconds,
          notes: setData.notes
        }
      ])
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating exercise set:', error)
    throw error
  }
}

export const getExerciseSets = async (sessionId) => {
  try {
    const { data, error } = await supabase
      .from('exercise_sets')
      .select(`
        *,
        exercises (
          name,
          category,
          muscle_groups
        )
      `)
      .eq('workout_session_id', sessionId)
      .order('set_number')

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching exercise sets:', error)
    throw error
  }
}

export const updateExerciseSet = async (setId, updates) => {
  try {
    const { data, error } = await supabase
      .from('exercise_sets')
      .update(updates)
      .eq('id', setId)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating exercise set:', error)
    throw error
  }
}

export const deleteExerciseSet = async (setId) => {
  try {
    const { error } = await supabase
      .from('exercise_sets')
      .delete()
      .eq('id', setId)

    if (error) throw error
    return true
  } catch (error) {
    console.error('Error deleting exercise set:', error)
    throw error
  }
}

// Workout Plan Exercises (linking exercises to workout plans)
export const addExerciseToPlan = async (planId, exerciseId, exerciseData) => {
  try {
    const { data, error } = await supabase
      .from('workout_plan_exercises')
      .insert([
        {
          workout_plan_id: planId,
          exercise_id: exerciseId,
          day_of_week: exerciseData.dayOfWeek,
          order_in_day: exerciseData.orderInDay,
          sets: exerciseData.sets,
          reps: exerciseData.reps,
          weight: exerciseData.weight,
          duration_seconds: exerciseData.durationSeconds,
          rest_seconds: exerciseData.restSeconds,
          notes: exerciseData.notes
        }
      ])
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error adding exercise to plan:', error)
    throw error
  }
}

export const getPlanExercises = async (planId) => {
  try {
    const { data, error } = await supabase
      .from('workout_plan_exercises')
      .select(`
        *,
        exercises (
          id,
          name,
          description,
          category,
          muscle_groups,
          equipment,
          difficulty,
          instructions,
          video_url,
          image_url
        )
      `)
      .eq('workout_plan_id', planId)
      .order('day_of_week')
      .order('order_in_day')

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching plan exercises:', error)
    throw error
  }
}

export const removeExerciseFromPlan = async (planExerciseId) => {
  try {
    const { error } = await supabase
      .from('workout_plan_exercises')
      .delete()
      .eq('id', planExerciseId)

    if (error) throw error
    return true
  } catch (error) {
    console.error('Error removing exercise from plan:', error)
    throw error
  }
}

// Running Timer and Cardio Tracking
export const createCardioSession = async (userId, cardioData) => {
  try {
    const { data, error } = await supabase
      .from('cardio_sessions')
      .insert([
        {
          user_id: userId,
          activity_type: cardioData.activityType,
          duration_minutes: cardioData.durationMinutes,
          distance: cardioData.distance,
          calories_burned: cardioData.caloriesBurned,
          average_pace: cardioData.averagePace,
          max_heart_rate: cardioData.maxHeartRate,
          average_heart_rate: cardioData.averageHeartRate,
          date: cardioData.date,
          notes: cardioData.notes
        }
      ])
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating cardio session:', error)
    throw error
  }
}

export const getCardioSessions = async (userId, filters = {}) => {
  try {
    let query = supabase
      .from('cardio_sessions')
      .select('*')
      .eq('user_id', userId)

    if (filters.startDate && filters.endDate) {
      query = query.gte('date', filters.startDate).lte('date', filters.endDate)
    }
    if (filters.activityType) {
      query = query.eq('activity_type', filters.activityType)
    }

    const { data, error } = await query.order('date', { ascending: false })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching cardio sessions:', error)
    throw error
  }
}

// Workout Statistics
export const getWorkoutStats = async (userId, period = 'week') => {
  try {
    let dateFilter = new Date()
    if (period === 'week') {
      dateFilter.setDate(dateFilter.getDate() - 7)
    } else if (period === 'month') {
      dateFilter.setMonth(dateFilter.getMonth() - 1)
    } else if (period === 'year') {
      dateFilter.setFullYear(dateFilter.getFullYear() - 1)
    }

    const { data: sessions, error: sessionsError } = await supabase
      .from('workout_sessions')
      .select('duration_minutes, calories_burned, date')
      .eq('user_id', userId)
      .gte('date', dateFilter.toISOString().split('T')[0])

    const { data: cardio, error: cardioError } = await supabase
      .from('cardio_sessions')
      .select('duration_minutes, calories_burned, date')
      .eq('user_id', userId)
      .gte('date', dateFilter.toISOString().split('T')[0])

    if (sessionsError) throw sessionsError
    if (cardioError) throw cardioError

    const totalWorkoutMinutes = sessions.reduce((sum, session) => sum + (session.duration_minutes || 0), 0)
    const totalCardioMinutes = cardio.reduce((sum, session) => sum + (session.duration_minutes || 0), 0)
    const totalCalories = sessions.reduce((sum, session) => sum + (session.calories_burned || 0), 0) +
                         cardio.reduce((sum, session) => sum + (session.calories_burned || 0), 0)

    return {
      totalWorkoutMinutes,
      totalCardioMinutes,
      totalMinutes: totalWorkoutMinutes + totalCardioMinutes,
      totalCalories,
      workoutSessions: sessions.length,
      cardioSessions: cardio.length,
      totalSessions: sessions.length + cardio.length
    }
  } catch (error) {
    console.error('Error fetching workout stats:', error)
    throw error
  }
}

// Predefined exercises for quick setup
export const getPredefinedExercises = () => {
  return [
    // Upper Body
    { name: 'Push-ups', category: 'Upper Body', muscleGroups: ['Chest', 'Shoulders', 'Triceps'], equipment: 'Bodyweight', difficulty: 'Beginner' },
    { name: 'Pull-ups', category: 'Upper Body', muscleGroups: ['Back', 'Biceps'], equipment: 'Pull-up Bar', difficulty: 'Intermediate' },
    { name: 'Bench Press', category: 'Upper Body', muscleGroups: ['Chest', 'Shoulders', 'Triceps'], equipment: 'Barbell', difficulty: 'Intermediate' },
    { name: 'Shoulder Press', category: 'Upper Body', muscleGroups: ['Shoulders', 'Triceps'], equipment: 'Dumbbells', difficulty: 'Beginner' },
    { name: 'Bicep Curls', category: 'Upper Body', muscleGroups: ['Biceps'], equipment: 'Dumbbells', difficulty: 'Beginner' },
    { name: 'Tricep Dips', category: 'Upper Body', muscleGroups: ['Triceps'], equipment: 'Bodyweight', difficulty: 'Intermediate' },
    
    // Lower Body
    { name: 'Squats', category: 'Lower Body', muscleGroups: ['Quadriceps', 'Glutes'], equipment: 'Bodyweight', difficulty: 'Beginner' },
    { name: 'Deadlifts', category: 'Lower Body', muscleGroups: ['Hamstrings', 'Glutes', 'Back'], equipment: 'Barbell', difficulty: 'Advanced' },
    { name: 'Lunges', category: 'Lower Body', muscleGroups: ['Quadriceps', 'Glutes'], equipment: 'Bodyweight', difficulty: 'Beginner' },
    { name: 'Leg Press', category: 'Lower Body', muscleGroups: ['Quadriceps', 'Glutes'], equipment: 'Machine', difficulty: 'Beginner' },
    { name: 'Calf Raises', category: 'Lower Body', muscleGroups: ['Calves'], equipment: 'Bodyweight', difficulty: 'Beginner' },
    
    // Core
    { name: 'Plank', category: 'Core', muscleGroups: ['Core', 'Shoulders'], equipment: 'Bodyweight', difficulty: 'Beginner' },
    { name: 'Crunches', category: 'Core', muscleGroups: ['Abs'], equipment: 'Bodyweight', difficulty: 'Beginner' },
    { name: 'Russian Twists', category: 'Core', muscleGroups: ['Obliques'], equipment: 'Bodyweight', difficulty: 'Beginner' },
    { name: 'Mountain Climbers', category: 'Core', muscleGroups: ['Core', 'Cardio'], equipment: 'Bodyweight', difficulty: 'Intermediate' },
    
    // Cardio
    { name: 'Running', category: 'Cardio', muscleGroups: ['Legs', 'Cardio'], equipment: 'None', difficulty: 'Beginner' },
    { name: 'Cycling', category: 'Cardio', muscleGroups: ['Legs', 'Cardio'], equipment: 'Bike', difficulty: 'Beginner' },
    { name: 'Jumping Jacks', category: 'Cardio', muscleGroups: ['Full Body', 'Cardio'], equipment: 'Bodyweight', difficulty: 'Beginner' },
    { name: 'Burpees', category: 'Cardio', muscleGroups: ['Full Body', 'Cardio'], equipment: 'Bodyweight', difficulty: 'Advanced' }
  ]
}
