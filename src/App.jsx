import { useState, useEffect } from 'react'
import Navbar from './Components/Navbar.jsx'
import Homepage from './Components/Homepage.jsx'
import Auth from './Components/Auth.jsx'
import { Routes, Route } from 'react-router-dom'
import { getCurrentUser, onAuthChange, signOut as supaSignOut } from './lib/auth'
import Dashboard from './Components/Dashboard.jsx'
import TaskManagement from './Components/TaskManagement.jsx'
import News from './Components/News.jsx'
import { fetchWeekHealthForUser, getCurrentWeekRange, mapWeekRowsToState, upsertTodayForUser } from './lib/health'
import AIAssistant from './Components/AIAssistant.jsx'
import WorkoutManagement from './Components/WorkoutManagement.jsx'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);

  // Shared health data state (initialized to zeros; filled from DB after login)
  const [healthData, setHealthData] = useState({
    waterIntake: 0,
    sleepHours: 0,
    workoutMinutes: 0,
    steps: 0
  });

  // Shared weekly health data (zeros, replaced from DB)
  const [weeklyHealthData, setWeeklyHealthData] = useState({
    water: [0, 0, 0, 0, 0, 0, 0],
    sleep: [0, 0, 0, 0, 0, 0, 0],
    workout: [0, 0, 0, 0, 0, 0, 0],
    steps: [0, 0, 0, 0, 0, 0, 0]
  });

  // Shared mood data (zeros, replaced from DB)
  const [moodData, setMoodData] = useState({
    currentMood: 0,
    weeklyMoods: [0, 0, 0, 0, 0, 0, 0],
    moodLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  });

  // Initialize auth from Supabase session and subscribe to changes
  useEffect(() => {
    (async () => {
      const u = await getCurrentUser();
      if (u) {
        const userData = {
          id: u.id,
          name: u.user_metadata?.full_name || u.email,
          email: u.email,
          avatar: null
        };
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('isAuthenticated', 'true');
        setIsAuthenticated(true);
        setUser(userData);
      }
    })();
    const sub = onAuthChange((session) => {
      const u = session?.user || null;
      if (u) {
        const userData = {
          id: u.id,
          name: u.user_metadata?.full_name || u.email,
          email: u.email,
          avatar: null
        };
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('isAuthenticated', 'true');
        setIsAuthenticated(true);
        setUser(userData);
      } else {
        localStorage.removeItem('user');
        localStorage.removeItem('isAuthenticated');
        setIsAuthenticated(false);
        setUser(null);
        // Clear UI state when logged out
        setHealthData({ waterIntake: 0, sleepHours: 0, workoutMinutes: 0, steps: 0 });
        setWeeklyHealthData({
          water: [0, 0, 0, 0, 0, 0, 0],
          sleep: [0, 0, 0, 0, 0, 0, 0],
          workout: [0, 0, 0, 0, 0, 0, 0],
          steps: [0, 0, 0, 0, 0, 0, 0]
        });
        setMoodData({ currentMood: 0, weeklyMoods: [0, 0, 0, 0, 0, 0, 0], moodLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] });
      }
    });
    return () => sub?.data?.subscription?.unsubscribe?.();
  }, []);

  // Load current week data whenever user logs in
  useEffect(() => {
    const loadWeek = async () => {
      try {
        if (!user?.id) return;
        const { startDateKey, endDateKey } = getCurrentWeekRange();
        const rows = await fetchWeekHealthForUser(user.id, startDateKey, endDateKey);
        const { healthData: hd, weeklyHealthData: whd, moodDataPatch } = mapWeekRowsToState(rows);
        setHealthData((prev) => ({ ...prev, ...hd }));
        setWeeklyHealthData(whd);
        setMoodData((prev) => ({ ...prev, ...moodDataPatch }));
      } catch (e) {
        console.error('Failed to load week data', e);
      }
    };
    loadWeek();
  }, [user?.id]);

  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    setShowAuth(false);
  };

  const handleLogout = async () => {
    await supaSignOut();
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('user');
    // Clear UI state when logged out
    setHealthData({ waterIntake: 0, sleepHours: 0, workoutMinutes: 0, steps: 0 });
    setWeeklyHealthData({
      water: [0, 0, 0, 0, 0, 0, 0],
      sleep: [0, 0, 0, 0, 0, 0, 0],
      workout: [0, 0, 0, 0, 0, 0, 0],
      steps: [0, 0, 0, 0, 0, 0, 0]
    });
    setMoodData({ currentMood: 0, weeklyMoods: [0, 0, 0, 0, 0, 0, 0], moodLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] });
  };

  const openAuth = () => {
    setShowAuth(true);
  };

  const closeAuth = () => {
    setShowAuth(false);
  };

  // Function to update health data
  const updateHealthData = async (type, value) => {
    setHealthData(prev => ({
      ...prev,
      [type]: value
    }));

    // Also update today's data in weekly trends
    const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
    const adjustedToday = today === 0 ? 6 : today - 1; // Convert to our array index (0 = Monday)
    
    setWeeklyHealthData(prev => {
      const newData = { ...prev };
      
      if (type === 'waterIntake') {
        newData.water[adjustedToday] = value;
      } else if (type === 'sleepHours') {
        newData.sleep[adjustedToday] = value;
      } else if (type === 'workoutMinutes') {
        newData.workout[adjustedToday] = value;
      } else if (type === 'steps') {
        newData.steps[adjustedToday] = value;
      }
      
      return newData;
    });

    // Persist to Supabase if logged in
    try {
      if (user?.id) {
        const payload = {};
        if (type === 'waterIntake') payload.water_glasses = value;
        if (type === 'sleepHours') payload.sleep_hours = value;
        if (type === 'workoutMinutes') payload.workout_minutes = value;
        if (type === 'steps') payload.steps = value;
        if (Object.keys(payload).length > 0) {
          await upsertTodayForUser(user.id, payload);
        }
      }
    } catch (e) {
      console.error('Failed to persist health update', e);
    }
  };

  // Function to update mood
  const updateMood = async (newMood) => {
    setMoodData(prev => {
      // Update current mood and also update today's mood in weekly data
      const today = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
      const adjustedToday = today === 0 ? 6 : today - 1; // Convert to our array index (0 = Monday)
      
      const newWeeklyMoods = [...prev.weeklyMoods];
      newWeeklyMoods[adjustedToday] = newMood;
      
      return {
        ...prev,
        currentMood: newMood,
        weeklyMoods: newWeeklyMoods
      };
    });

    try {
      if (user?.id) {
        await upsertTodayForUser(user.id, { mood: newMood });
      }
    } catch (e) {
      console.error('Failed to persist mood update', e);
    }
  };

  // If not authenticated, show only the Auth screen
  if (!isAuthenticated) {
    return (
      <>
        <Navbar 
          isAuthenticated={false}
          user={null}
          onLogin={() => setShowAuth(true)}
          onLogout={() => {}}
        />
        <div className="container py-4">
          <Auth onLogin={handleLogin} onClose={() => setShowAuth(false)} />
        </div>
      </>
    )
  }

  return (
    
    <>
      <Navbar 
        isAuthenticated={isAuthenticated}
        user={user}
        onLogin={openAuth}
        onLogout={handleLogout}
      />
      <Routes>
        <Route 
          path="/" 
          element={
            <Homepage 
              user={user}
              healthData={healthData}
              weeklyHealthData={weeklyHealthData}
              moodData={moodData}
              updateHealthData={updateHealthData}
              updateMood={updateMood}
            />
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            <Dashboard 
              healthData={healthData}
              weeklyHealthData={weeklyHealthData}
              moodData={moodData}
            />
          } 
        />
        <Route 
          path="/tasks" 
          element={<TaskManagement />} 
        />
        <Route 
          path="/news"
          element={<News />}
        />
        <Route 
          path="/assistant"
          element={<AIAssistant />}
        />
        <Route 
          path="/workouts"
          element={<WorkoutManagement user={user} />}
        />
      </Routes>
      {showAuth && (
        <Auth 
          onLogin={handleLogin}
          onClose={closeAuth}
        />
      )}
    </>
  )
}

export default App
