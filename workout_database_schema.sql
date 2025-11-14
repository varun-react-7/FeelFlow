-- FeelFlow Workout Management System Database Schema
-- Run these SQL queries in your Supabase SQL editor to create the workout management tables

-- 1. Workout Plans Table
CREATE TABLE IF NOT EXISTS workout_plans (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    difficulty VARCHAR(50) NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    duration_weeks INTEGER NOT NULL CHECK (duration_weeks > 0),
    days_per_week INTEGER NOT NULL CHECK (days_per_week > 0 AND days_per_week <= 7),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Exercises Table (predefined exercises)
CREATE TABLE IF NOT EXISTS exercises (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    muscle_groups TEXT[] NOT NULL,
    equipment VARCHAR(100),
    difficulty VARCHAR(50) NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    instructions TEXT,
    video_url TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Workout Sessions Table
CREATE TABLE IF NOT EXISTS workout_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    workout_plan_id UUID REFERENCES workout_plans(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    duration_minutes INTEGER DEFAULT 0,
    calories_burned INTEGER DEFAULT 0,
    notes TEXT,
    status VARCHAR(50) DEFAULT 'completed' CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Exercise Sets Table (individual sets within a workout session)
CREATE TABLE IF NOT EXISTS exercise_sets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    workout_session_id UUID NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
    exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    set_number INTEGER NOT NULL,
    reps INTEGER,
    weight DECIMAL(5,2), -- Weight in kg
    duration_seconds INTEGER, -- For time-based exercises
    distance DECIMAL(8,2), -- For distance-based exercises (in meters)
    rest_seconds INTEGER DEFAULT 60,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Workout Plan Exercises Table (linking exercises to workout plans)
CREATE TABLE IF NOT EXISTS workout_plan_exercises (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    workout_plan_id UUID NOT NULL REFERENCES workout_plans(id) ON DELETE CASCADE,
    exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 1 AND day_of_week <= 7),
    order_in_day INTEGER NOT NULL,
    sets INTEGER NOT NULL CHECK (sets > 0),
    reps INTEGER,
    weight DECIMAL(5,2),
    duration_seconds INTEGER,
    rest_seconds INTEGER DEFAULT 60,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(workout_plan_id, exercise_id, day_of_week, order_in_day)
);

-- 6. Cardio Sessions Table (for running, cycling, etc.)
CREATE TABLE IF NOT EXISTS cardio_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    activity_type VARCHAR(100) NOT NULL,
    duration_minutes INTEGER NOT NULL,
    distance DECIMAL(8,2), -- Distance in meters
    calories_burned INTEGER DEFAULT 0,
    average_pace DECIMAL(5,2), -- Minutes per km
    max_heart_rate INTEGER,
    average_heart_rate INTEGER,
    date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_workout_plans_user_id ON workout_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_workout_plans_active ON workout_plans(is_active);
CREATE INDEX IF NOT EXISTS idx_exercises_category ON exercises(category);
CREATE INDEX IF NOT EXISTS idx_exercises_difficulty ON exercises(difficulty);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_id ON workout_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_date ON workout_sessions(date);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_plan_id ON workout_sessions(workout_plan_id);
CREATE INDEX IF NOT EXISTS idx_exercise_sets_session_id ON exercise_sets(workout_session_id);
CREATE INDEX IF NOT EXISTS idx_exercise_sets_exercise_id ON exercise_sets(exercise_id);
CREATE INDEX IF NOT EXISTS idx_workout_plan_exercises_plan_id ON workout_plan_exercises(workout_plan_id);
CREATE INDEX IF NOT EXISTS idx_workout_plan_exercises_day ON workout_plan_exercises(day_of_week);
CREATE INDEX IF NOT EXISTS idx_cardio_sessions_user_id ON cardio_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_cardio_sessions_date ON cardio_sessions(date);
CREATE INDEX IF NOT EXISTS idx_cardio_sessions_activity ON cardio_sessions(activity_type);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_workout_plans_updated_at BEFORE UPDATE ON workout_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_exercises_updated_at BEFORE UPDATE ON exercises FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workout_sessions_updated_at BEFORE UPDATE ON workout_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cardio_sessions_updated_at BEFORE UPDATE ON cardio_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert predefined exercises
INSERT INTO exercises (name, description, category, muscle_groups, equipment, difficulty, instructions) VALUES
-- Upper Body Exercises
('Push-ups', 'Classic bodyweight chest exercise', 'Upper Body', ARRAY['Chest', 'Shoulders', 'Triceps'], 'Bodyweight', 'Beginner', 'Start in plank position, lower chest to ground, push back up'),
('Pull-ups', 'Upper body pulling exercise', 'Upper Body', ARRAY['Back', 'Biceps'], 'Pull-up Bar', 'Intermediate', 'Hang from bar, pull body up until chin over bar'),
('Bench Press', 'Barbell chest exercise', 'Upper Body', ARRAY['Chest', 'Shoulders', 'Triceps'], 'Barbell', 'Intermediate', 'Lie on bench, lower bar to chest, press up'),
('Shoulder Press', 'Overhead pressing movement', 'Upper Body', ARRAY['Shoulders', 'Triceps'], 'Dumbbells', 'Beginner', 'Press weights overhead from shoulder level'),
('Bicep Curls', 'Isolation bicep exercise', 'Upper Body', ARRAY['Biceps'], 'Dumbbells', 'Beginner', 'Curl weights up to shoulders, lower slowly'),
('Tricep Dips', 'Bodyweight tricep exercise', 'Upper Body', ARRAY['Triceps'], 'Bodyweight', 'Intermediate', 'Lower body between parallel bars, push back up'),

-- Lower Body Exercises
('Squats', 'Fundamental leg exercise', 'Lower Body', ARRAY['Quadriceps', 'Glutes'], 'Bodyweight', 'Beginner', 'Lower hips back and down, stand back up'),
('Deadlifts', 'Hip hinge movement', 'Lower Body', ARRAY['Hamstrings', 'Glutes', 'Back'], 'Barbell', 'Advanced', 'Hinge at hips, lift bar from ground'),
('Lunges', 'Single leg exercise', 'Lower Body', ARRAY['Quadriceps', 'Glutes'], 'Bodyweight', 'Beginner', 'Step forward, lower back knee to ground'),
('Leg Press', 'Machine leg exercise', 'Lower Body', ARRAY['Quadriceps', 'Glutes'], 'Machine', 'Beginner', 'Press weight away from body with legs'),
('Calf Raises', 'Calf muscle exercise', 'Lower Body', ARRAY['Calves'], 'Bodyweight', 'Beginner', 'Rise up on toes, lower slowly'),

-- Core Exercises
('Plank', 'Isometric core exercise', 'Core', ARRAY['Core', 'Shoulders'], 'Bodyweight', 'Beginner', 'Hold straight line from head to heels'),
('Crunches', 'Abdominal exercise', 'Core', ARRAY['Abs'], 'Bodyweight', 'Beginner', 'Lift shoulders off ground, lower slowly'),
('Russian Twists', 'Rotational core exercise', 'Core', ARRAY['Obliques'], 'Bodyweight', 'Beginner', 'Rotate torso side to side'),
('Mountain Climbers', 'Dynamic core exercise', 'Core', ARRAY['Core', 'Cardio'], 'Bodyweight', 'Intermediate', 'Alternate bringing knees to chest'),

-- Cardio Exercises
('Running', 'Cardiovascular exercise', 'Cardio', ARRAY['Legs', 'Cardio'], 'None', 'Beginner', 'Maintain steady pace, land on forefoot'),
('Cycling', 'Low-impact cardio', 'Cardio', ARRAY['Legs', 'Cardio'], 'Bike', 'Beginner', 'Maintain steady cadence'),
('Jumping Jacks', 'Full body cardio', 'Cardio', ARRAY['Full Body', 'Cardio'], 'Bodyweight', 'Beginner', 'Jump feet apart while raising arms'),
('Burpees', 'High intensity exercise', 'Cardio', ARRAY['Full Body', 'Cardio'], 'Bodyweight', 'Advanced', 'Squat, plank, push-up, jump up');

-- Enable Row Level Security (RLS)
ALTER TABLE workout_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_plan_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE cardio_sessions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Users can only access their own workout plans
CREATE POLICY "Users can view their own workout plans" ON workout_plans
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own workout plans" ON workout_plans
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own workout plans" ON workout_plans
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own workout plans" ON workout_plans
    FOR DELETE USING (auth.uid() = user_id);

-- Users can only access their own workout sessions
CREATE POLICY "Users can view their own workout sessions" ON workout_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own workout sessions" ON workout_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own workout sessions" ON workout_sessions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own workout sessions" ON workout_sessions
    FOR DELETE USING (auth.uid() = user_id);

-- Users can only access exercise sets for their own sessions
CREATE POLICY "Users can view exercise sets for their sessions" ON exercise_sets
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM workout_sessions 
            WHERE workout_sessions.id = exercise_sets.workout_session_id 
            AND workout_sessions.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert exercise sets for their sessions" ON exercise_sets
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM workout_sessions 
            WHERE workout_sessions.id = exercise_sets.workout_session_id 
            AND workout_sessions.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update exercise sets for their sessions" ON exercise_sets
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM workout_sessions 
            WHERE workout_sessions.id = exercise_sets.workout_session_id 
            AND workout_sessions.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete exercise sets for their sessions" ON exercise_sets
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM workout_sessions 
            WHERE workout_sessions.id = exercise_sets.workout_session_id 
            AND workout_sessions.user_id = auth.uid()
        )
    );

-- Users can only access workout plan exercises for their own plans
CREATE POLICY "Users can view workout plan exercises for their plans" ON workout_plan_exercises
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM workout_plans 
            WHERE workout_plans.id = workout_plan_exercises.workout_plan_id 
            AND workout_plans.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert workout plan exercises for their plans" ON workout_plan_exercises
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM workout_plans 
            WHERE workout_plans.id = workout_plan_exercises.workout_plan_id 
            AND workout_plans.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update workout plan exercises for their plans" ON workout_plan_exercises
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM workout_plans 
            WHERE workout_plans.id = workout_plan_exercises.workout_plan_id 
            AND workout_plans.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete workout plan exercises for their plans" ON workout_plan_exercises
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM workout_plans 
            WHERE workout_plans.id = workout_plan_exercises.workout_plan_id 
            AND workout_plans.user_id = auth.uid()
        )
    );

-- Users can only access their own cardio sessions
CREATE POLICY "Users can view their own cardio sessions" ON cardio_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cardio sessions" ON cardio_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own cardio sessions" ON cardio_sessions
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own cardio sessions" ON cardio_sessions
    FOR DELETE USING (auth.uid() = user_id);

-- Exercises table is public (read-only for all users)
CREATE POLICY "Anyone can view exercises" ON exercises
    FOR SELECT USING (true);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;
