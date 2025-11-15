import React, { useState, useEffect } from 'react'
import { 
  getWorkoutPlans, 
  createWorkoutPlan, 
  updateWorkoutPlan, 
  deleteWorkoutPlan,
  getWorkoutSessions,
  createWorkoutSession,
  getWorkoutStats,
  getPredefinedExercises
} from '../lib/workouts'
import WorkoutPlans from './WorkoutPlans'
import WorkoutSessions from './WorkoutSessions'
import WorkoutTimer from './WorkoutTimer'
import RunningTimer from './RunningTimer'
import WorkoutStats from './WorkoutStats'

const WorkoutManagement = ({ user }) => {
  const [activeTab, setActiveTab] = useState('plans')
  const [workoutPlans, setWorkoutPlans] = useState([])
  const [workoutSessions, setWorkoutSessions] = useState([])
  const [workoutStats, setWorkoutStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user?.id) {
      loadWorkoutData()
    }
  }, [user?.id])

  const loadWorkoutData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [plans, sessions, stats] = await Promise.all([
        getWorkoutPlans(user.id),
        getWorkoutSessions(user.id),
        getWorkoutStats(user.id, 'week')
      ])
      
      setWorkoutPlans(plans)
      setWorkoutSessions(sessions)
      setWorkoutStats(stats)
    } catch (err) {
      setError('Failed to load workout data: ' + err.message)
      console.error('Error loading workout data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePlan = async (planData) => {
    try {
      const newPlan = await createWorkoutPlan(user.id, planData)
      setWorkoutPlans(prev => [newPlan, ...prev])
      return newPlan
    } catch (err) {
      setError('Failed to create workout plan: ' + err.message)
      throw err
    }
  }

  const handleUpdatePlan = async (planId, updates) => {
    try {
      const updatedPlan = await updateWorkoutPlan(planId, updates)
      setWorkoutPlans(prev => 
        prev.map(plan => plan.id === planId ? updatedPlan : plan)
      )
      return updatedPlan
    } catch (err) {
      setError('Failed to update workout plan: ' + err.message)
      throw err
    }
  }

  const handleDeletePlan = async (planId) => {
    try {
      await deleteWorkoutPlan(planId)
      setWorkoutPlans(prev => prev.filter(plan => plan.id !== planId))
    } catch (err) {
      setError('Failed to delete workout plan: ' + err.message)
      throw err
    }
  }

  const handleCreateSession = async (sessionData) => {
    try {
      const newSession = await createWorkoutSession(user.id, sessionData)
      setWorkoutSessions(prev => [newSession, ...prev])
      
      // Update stats
      const updatedStats = await getWorkoutStats(user.id, 'week')
      setWorkoutStats(updatedStats)
      
      return newSession
    } catch (err) {
      setError('Failed to create workout session: ' + err.message)
      throw err
    }
  }

  const refreshStats = async () => {
    try {
      const stats = await getWorkoutStats(user.id, 'week')
      setWorkoutStats(stats)
    } catch (err) {
      console.error('Error refreshing stats:', err)
    }
  }

  const tabs = [
    { id: 'plans', label: 'Workout Plans', icon: '📋' },
    { id: 'sessions', label: 'Sessions', icon: '🏋️' },
    { id: 'timer', label: 'Workout Timer', icon: '⏱️' },
    { id: 'running', label: 'Running Timer', icon: '🏃' },
    { id: 'stats', label: 'Statistics', icon: '📊' }
  ]

  if (loading) {
    return (
      <div className="container py-4 animate__animated animate__fadeIn">
        <div className="d-flex justify-content-center">
          <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
        <div className="text-center mt-3">
          <p className="text-muted animate__animated animate__pulse animate__infinite">Loading your workout data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-4 position-relative animate__animated animate__fadeIn" style={{ zIndex: 1 }}>
      {/* Animated Background */}
      <div className="animated-background">
        <div className="gradient-overlay"></div>
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
          <div className="shape shape-5"></div>
        </div>
      </div>

      <div className="row position-relative z-2">
            <button 
              className="btn btn-outline-secondary me-3 animate__animated animate__slideInDown"
              onClick={() => window.history.back()}
              title="Go back"
            >
              <i className="fas fa-arrow-left me-1"></i>
              Back
            </button>
        <div className="col-12">
          <div className="d-flex align-items-center mb-4">
            <h2 className="mb-0 animate__animated animate__slideInDown text-primary mt-4"> Workout Management</h2>
          </div>
          
          {error && (
            <div className="alert alert-danger animate__animated animate__slideInDown animate__faster" role="alert">
              {error}
              <button 
                type="button" 
                className="btn-close" 
                onClick={() => setError(null)}
                aria-label="Close"
              ></button>
            </div>
          )}

          {/* Tab Navigation */}
          <ul className="nav nav-tabs mb-4 animate__animated animate__slideInUp" role="tablist">
            {tabs.map((tab, index) => (
              <li className="nav-item" key={tab.id}>
                <button
                  className={`nav-link transition-all workout-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                  style={{
                    animationDelay: `${index * 0.1}s`,
                    transition: 'all 0.3s ease-in-out',
                    transform: activeTab === tab.id ? 'scale(1.05)' : 'scale(1)',
                    boxShadow: activeTab === tab.id ? '0 4px 8px rgba(0,0,0,0.1)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (activeTab !== tab.id) {
                      e.target.style.transform = 'scale(1.02)'
                      e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (activeTab !== tab.id) {
                      e.target.style.transform = 'scale(1)'
                      e.target.style.boxShadow = 'none'
                    }
                  }}
                >
                  <span className="me-2" style={{ transition: 'transform 0.2s ease' }}>{tab.icon}</span>
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>

          {/* Tab Content */}
          <div className="tab-content">
            <div 
              key={activeTab}
              className="animate__animated animate__fadeIn animate__faster"
              style={{ animationDuration: '0.4s' }}
            >
              {activeTab === 'plans' && (
                <WorkoutPlans
                  plans={workoutPlans}
                  onCreatePlan={handleCreatePlan}
                  onUpdatePlan={handleUpdatePlan}
                  onDeletePlan={handleDeletePlan}
                  userId={user.id}
                />
              )}
              
              {activeTab === 'sessions' && (
                <WorkoutSessions
                  sessions={workoutSessions}
                  plans={workoutPlans}
                  onCreateSession={handleCreateSession}
                  userId={user.id}
                />
              )}
              
              {activeTab === 'timer' && (
                <WorkoutTimer
                  plans={workoutPlans}
                  onCreateSession={handleCreateSession}
                  userId={user.id}
                />
              )}
              
              {activeTab === 'running' && (
                <RunningTimer
                  onCreateSession={handleCreateSession}
                  userId={user.id}
                />
              )}
              
              {activeTab === 'stats' && (
                <WorkoutStats
                  stats={workoutStats}
                  sessions={workoutSessions}
                  onRefresh={refreshStats}
                  userId={user.id}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WorkoutManagement
