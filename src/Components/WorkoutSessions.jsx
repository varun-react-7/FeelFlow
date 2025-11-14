import React, { useState, useEffect } from 'react'
import { getExerciseSets } from '../lib/workouts'

const WorkoutSessions = ({ sessions, plans, onCreateSession, userId }) => {
  const [showForm, setShowForm] = useState(false)
  const [selectedSession, setSelectedSession] = useState(null)
  const [sessionExercises, setSessionExercises] = useState([])
  const [loading, setLoading] = useState(false)

  const handleViewSession = async (session) => {
    setSelectedSession(session)
    setLoading(true)
    try {
      const exercises = await getExerciseSets(session.id)
      setSessionExercises(exercises)
    } catch (error) {
      console.error('Error loading session exercises:', error)
    } finally {
      setLoading(false)
    }
  }

  const closeSessionView = () => {
    setSelectedSession(null)
    setSessionExercises([])
  }

  const handleCreateSession = async (sessionData) => {
    try {
      await onCreateSession(sessionData)
      setShowForm(false)
    } catch (error) {
      console.error('Error creating session:', error)
    }
  }

  const getPlanName = (planId) => {
    const plan = plans.find(p => p.id === planId)
    return plan ? plan.name : 'Unknown Plan'
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDuration = (minutes) => {
    if (minutes < 60) {
      return `${minutes}m`
    }
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  if (selectedSession) {
    return (
      <div>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4>{selectedSession.name}</h4>
          <button 
            className="btn btn-outline-secondary"
            onClick={closeSessionView}
          >
            ← Back to Sessions
          </button>
        </div>
        
        <div className="row">
          <div className="col-md-8">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Session Details</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6">
                    <p><strong>Date:</strong> {formatDate(selectedSession.date)}</p>
                    <p><strong>Plan:</strong> {getPlanName(selectedSession.workout_plan_id)}</p>
                    <p><strong>Duration:</strong> {formatDuration(selectedSession.duration_minutes || 0)}</p>
                  </div>
                  <div className="col-md-6">
                    <p><strong>Calories:</strong> {selectedSession.calories_burned || 0}</p>
                    <p><strong>Status:</strong> 
                      <span className={`badge bg-${selectedSession.status === 'completed' ? 'success' : selectedSession.status === 'in_progress' ? 'warning' : 'secondary'} ms-2`}>
                        {selectedSession.status}
                      </span>
                    </p>
                  </div>
                </div>
                
                {selectedSession.notes && (
                  <div className="mt-3">
                    <strong>Notes:</strong>
                    <p className="text-muted">{selectedSession.notes}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="card mt-4">
              <div className="card-header">
                <h5 className="mb-0">Exercises Performed</h5>
              </div>
              <div className="card-body">
                {loading ? (
                  <div className="text-center">
                    <div className="spinner-border" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : sessionExercises.length === 0 ? (
                  <p className="text-muted">No exercises recorded for this session.</p>
                ) : (
                  <div>
                    {sessionExercises.map((exercise, index) => (
                      <div key={index} className="card mb-3">
                        <div className="card-body">
                          <h6 className="card-title text-primary">{exercise.exercises.name}</h6>
                          <p className="card-text small text-muted">
                            {exercise.exercises.category} • {exercise.exercises.muscle_groups?.join(', ')}
                          </p>
                          
                          <div className="row">
                            <div className="col-md-3">
                              <strong>Set {exercise.set_number}</strong>
                            </div>
                            <div className="col-md-9">
                              <div className="d-flex gap-3">
                                {exercise.reps && (
                                  <span className="badge bg-primary">{exercise.reps} reps</span>
                                )}
                                {exercise.weight && (
                                  <span className="badge bg-info">{exercise.weight}kg</span>
                                )}
                                {exercise.duration_seconds && (
                                  <span className="badge bg-success">{Math.floor(exercise.duration_seconds / 60)}min</span>
                                )}
                                {exercise.distance && (
                                  <span className="badge bg-warning">{exercise.distance}m</span>
                                )}
                                {exercise.rest_seconds && (
                                  <span className="badge bg-secondary">{exercise.rest_seconds}s rest</span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {exercise.notes && (
                            <div className="mt-2">
                              <small className="text-muted">{exercise.notes}</small>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="col-md-4">
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Session Summary</h5>
              </div>
              <div className="card-body">
                <div className="mb-3">
                  <strong>Total Sets:</strong> {sessionExercises.length}
                </div>
                <div className="mb-3">
                  <strong>Unique Exercises:</strong> {new Set(sessionExercises.map(e => e.exercise_id)).size}
                </div>
                <div className="mb-3">
                  <strong>Total Weight Lifted:</strong> {sessionExercises.reduce((sum, e) => sum + (e.weight * e.reps || 0), 0)}kg
                </div>
                <div className="mb-3">
                  <strong>Average Rest:</strong> {sessionExercises.length > 0 ? Math.round(sessionExercises.reduce((sum, e) => sum + (e.rest_seconds || 0), 0) / sessionExercises.length) : 0}s
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4>Workout Sessions</h4>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          + Log Session
        </button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Log New Session</h5>
          </div>
          <div className="card-body">
            <SessionForm
              plans={plans}
              onSubmit={handleCreateSession}
              onCancel={() => setShowForm(false)}
            />
          </div>
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="text-center py-5">
          <div className="mb-4">
            <i className="fas fa-dumbbell fa-3x text-muted"></i>
          </div>
          <h5 className="text-muted">No workout sessions yet</h5>
          <p className="text-muted">Start logging your workouts to track your progress!</p>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            Log Your First Session
          </button>
        </div>
      ) : (
        <div className="row">
          {sessions.map(session => (
            <div key={session.id} className="col-md-6 col-lg-4 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title text-primary">{session.name}</h5>
                  <p className="card-text text-muted">{getPlanName(session.workout_plan_id)}</p>
                  
                  <div className="mb-3">
                    <span className={`badge bg-${session.status === 'completed' ? 'success' : session.status === 'in_progress' ? 'warning' : 'secondary'} me-2`}>
                      {session.status}
                    </span>
                    <span className="badge bg-info">{formatDate(session.date)}</span>
                  </div>
                  
                  <div className="small text-muted mb-3">
                    <div>Duration: {formatDuration(session.duration_minutes || 0)}</div>
                    <div>Calories: {session.calories_burned || 0}</div>
                  </div>
                </div>
                <div className="card-footer">
                  <button
                    className="btn btn-outline-primary w-100"
                    onClick={() => handleViewSession(session)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Session Form Component
const SessionForm = ({ plans, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    workoutPlanId: '',
    name: '',
    date: new Date().toISOString().split('T')[0],
    durationMinutes: 0,
    caloriesBurned: 0,
    notes: '',
    status: 'completed'
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="row">
        <div className="col-md-6">
          <div className="mb-3">
            <label htmlFor="workoutPlanId" className="form-label">Workout Plan</label>
            <select
              className="form-select"
              id="workoutPlanId"
              name="workoutPlanId"
              value={formData.workoutPlanId}
              onChange={handleChange}
              required
            >
              <option value="">Select a plan</option>
              {plans.map(plan => (
                <option key={plan.id} value={plan.id}>{plan.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="col-md-6">
          <div className="mb-3">
            <label htmlFor="name" className="form-label">Session Name</label>
            <input
              type="text"
              className="form-control"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g., Morning Workout"
            />
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-4">
          <div className="mb-3">
            <label htmlFor="date" className="form-label">Date</label>
            <input
              type="date"
              className="form-control"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div className="col-md-4">
          <div className="mb-3">
            <label htmlFor="durationMinutes" className="form-label">Duration (minutes)</label>
            <input
              type="number"
              className="form-control"
              id="durationMinutes"
              name="durationMinutes"
              value={formData.durationMinutes}
              onChange={handleChange}
              min="0"
            />
          </div>
        </div>
        <div className="col-md-4">
          <div className="mb-3">
            <label htmlFor="caloriesBurned" className="form-label">Calories Burned</label>
            <input
              type="number"
              className="form-control"
              id="caloriesBurned"
              name="caloriesBurned"
              value={formData.caloriesBurned}
              onChange={handleChange}
              min="0"
            />
          </div>
        </div>
      </div>

      <div className="mb-3">
        <label htmlFor="notes" className="form-label">Notes</label>
        <textarea
          className="form-control"
          id="notes"
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows="3"
          placeholder="How did the workout feel? Any notes..."
        />
      </div>

      <div className="d-flex justify-content-end gap-2">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
        >
          Log Session
        </button>
      </div>
    </form>
  )
}

export default WorkoutSessions
