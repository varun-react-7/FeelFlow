# FeelFlow Workout Management System

A comprehensive workout management system integrated with Supabase backend, featuring workout plans, exercise tracking, timers, and detailed statistics.

## 🏋️ Features

### 1. Workout Plans Management
- Create custom workout plans with exercises
- Set difficulty levels (Beginner, Intermediate, Advanced)
- Configure duration, days per week, and exercise details
- Add/remove exercises from plans
- Track plan progress and completion

### 2. Exercise Library
- Predefined exercise database with 20+ exercises
- Categories: Upper Body, Lower Body, Core, Cardio
- Exercise details: muscle groups, equipment, difficulty, instructions
- Filter exercises by category, difficulty, and muscle groups

### 3. Workout Timer
- Real-time workout session tracking
- Set-based exercise tracking with rest periods
- Automatic progression through workout plans
- Session logging with duration and calories

### 4. Running/Cardio Timer
- Multi-activity support (Running, Cycling, Walking, Swimming, Rowing)
- Distance tracking and pace calculation
- Lap timing functionality
- Real-time calorie estimation
- Heart rate tracking (optional)

### 5. Session Management
- Log completed workout sessions
- Track individual exercise sets and reps
- View detailed session history
- Session statistics and summaries

### 6. Statistics & Analytics
- Weekly, monthly, and yearly workout statistics
- Total minutes, calories burned, and sessions
- Activity breakdown and progress tracking
- Visual progress indicators

## 🗄️ Database Schema

The system uses 6 main tables:

1. **workout_plans** - User's custom workout plans
2. **exercises** - Predefined exercise library
3. **workout_sessions** - Completed workout sessions
4. **exercise_sets** - Individual sets within sessions
5. **workout_plan_exercises** - Exercises linked to workout plans
6. **cardio_sessions** - Cardio/running sessions

## 🚀 Setup Instructions

### 1. Database Setup
Run the SQL schema in your Supabase SQL editor:
```sql
-- Copy and paste the contents of workout_database_schema.sql
```

### 2. Environment Variables
Ensure your `.env` file has:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start Development Server
```bash
npm run dev
```

## 📱 Usage Guide

### Creating a Workout Plan
1. Navigate to Workout Management → Workout Plans
2. Click "Create New Plan"
3. Fill in plan details (name, description, difficulty, duration)
4. Add exercises to your plan with specific sets, reps, and weights
5. Save and activate your plan

### Starting a Workout
1. Go to Workout Timer tab
2. Select your workout plan
3. Click "Start Workout"
4. Follow the timer for each exercise
5. Complete sets and rest periods as indicated
6. Finish workout to save session data

### Running/Cardio Sessions
1. Navigate to Running Timer tab
2. Select activity type (Running, Cycling, etc.)
3. Click "Start [Activity]"
4. Use distance buttons to track progress
5. Add laps for interval training
6. Stop session to save data

### Viewing Statistics
1. Go to Statistics tab
2. Select time period (Week, Month, Year)
3. View comprehensive workout analytics
4. Track progress over time

## 🔧 Technical Details

### Components Structure
```
src/Components/
├── WorkoutManagement.jsx      # Main container component
├── WorkoutPlans.jsx          # Plan management
├── WorkoutPlanForm.jsx       # Plan creation/editing
├── ExerciseSelector.jsx      # Exercise selection modal
├── WorkoutTimer.jsx          # Workout session timer
├── RunningTimer.jsx          # Cardio/running timer
├── WorkoutSessions.jsx       # Session history
└── WorkoutStats.jsx          # Statistics dashboard
```

### Backend Services
```
src/lib/workouts.js           # All Supabase API calls
```

### Key Features
- **Real-time timers** with pause/resume functionality
- **Automatic session tracking** with duration and calorie estimation
- **Comprehensive exercise library** with filtering and search
- **Progress tracking** with visual indicators
- **Responsive design** for mobile and desktop
- **Row Level Security** for data privacy

## 🎯 Exercise Categories

### Upper Body
- Push-ups, Pull-ups, Bench Press
- Shoulder Press, Bicep Curls, Tricep Dips

### Lower Body
- Squats, Deadlifts, Lunges
- Leg Press, Calf Raises

### Core
- Plank, Crunches, Russian Twists
- Mountain Climbers

### Cardio
- Running, Cycling, Jumping Jacks
- Burpees

## 📊 Statistics Tracking

The system tracks:
- **Total workout minutes** per period
- **Calories burned** estimation
- **Number of sessions** completed
- **Average session duration**
- **Activity breakdown** (strength vs cardio)
- **Weekly progress** visualization

## 🔒 Security

- **Row Level Security (RLS)** enabled on all tables
- **User-specific data** - users can only access their own data
- **Secure API calls** through Supabase client
- **Input validation** and sanitization

## 🎨 UI/UX Features

- **Bootstrap 5** styling for responsive design
- **Tab-based navigation** for easy access
- **Modal dialogs** for forms and selections
- **Progress bars** and visual indicators
- **Real-time updates** during workouts
- **Mobile-friendly** interface

## 🚀 Future Enhancements

Potential additions:
- **Social features** - share workouts with friends
- **Workout templates** - community-shared plans
- **Advanced analytics** - charts and graphs
- **Integration** with fitness trackers
- **Nutrition tracking** integration
- **Workout reminders** and scheduling

## 📝 Notes

- All timers use JavaScript intervals for real-time updates
- Exercise data is stored as arrays for muscle groups
- Distance tracking supports both metric (meters) and imperial units
- Calorie calculations are estimates based on activity type and duration
- The system is designed to be extensible for additional exercise types

---

**Ready to start your fitness journey with FeelFlow!** 💪
