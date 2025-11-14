import React, { useState, useEffect, useRef } from 'react'
import { getPlanExercises, createExerciseSet, getExerciseSets } from '../lib/workouts'

const WorkoutTimer = ({ plans, onCreateSession, userId }) => {
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [planExercises, setPlanExercises] = useState([])
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0)
  const [currentSet, setCurrentSet] = useState(1)
  const [isActive, setIsActive] = useState(false)
  const [timeLeft, setTimeLeft] = useState(0)
  const [workoutStartTime, setWorkoutStartTime] = useState(null)
  const [sessionId, setSessionId] = useState(null)
  const [completedSets, setCompletedSets] = useState([])
  const [restTimeLeft, setRestTimeLeft] = useState(0)
  const [isResting, setIsResting] = useState(false)
  const [workoutNotes, setWorkoutNotes] = useState('')
  
  const intervalRef = useRef(null)
  const restIntervalRef = useRef(null)

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(time => time - 1)
      }, 1000)
    } else if (timeLeft === 0 && isActive) {
      handleSetComplete()
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isActive, timeLeft])

  useEffect(() => {
    if (isResting && restTimeLeft > 0) {
      restIntervalRef.current = setInterval(() => {
        setRestTimeLeft(time => time - 1)
      }, 1000)
    } else if (restTimeLeft === 0 && isResting) {
      setIsResting(false)
      setCurrentSet(prev => prev + 1)
    }

    return () => {
      if (restIntervalRef.current) {
        clearInterval(restIntervalRef.current)
      }
    }
  }, [isResting, restTimeLeft])

  const loadPlanExercises = async (planId) => {
    try {
      const exercises = await getPlanExercises(planId)
      setPlanExercises(exercises)
      setCurrentExerciseIndex(0)
      setCurrentSet(1)
    } catch (error) {
      console.error('Error loading plan exercises:', error)
    }
  }

  const startWorkout = async () => {
    if (!selectedPlan) return

    try {
      const sessionData = {
        workoutPlanId: selectedPlan.id,
        name: `${selectedPlan.name} - ${new Date().toLocaleDateString()}`,
        date: new Date().toISOString().split('T')[0],
        durationMinutes: 0,
        caloriesBurned: 0,
        notes: workoutNotes,
        status: 'in_progress'
      }

      const session = await onCreateSession(sessionData)
      setSessionId(session.id)
      setWorkoutStartTime(new Date())
      setIsActive(true)
    } catch (error) {
      console.error('Error starting workout:', error)
    }
  }

  const startExercise = (exercise) => {
    if (exercise.duration_seconds) {
      setTimeLeft(exercise.duration_seconds)
    } else {
      // Default 30 seconds for exercises without duration
      setTimeLeft(30)
    }
    setIsActive(true)
  }

  const pauseWorkout = () => {
    setIsActive(false)
  }

  const resumeWorkout = () => {
    setIsActive(true)
  }

  const handleSetComplete = async () => {
    if (!sessionId) return

    const currentExercise = planExercises[currentExerciseIndex]
    if (!currentExercise) return

    try {
      const setData = {
        setNumber: currentSet,
        reps: currentExercise.reps,
        weight: currentExercise.weight,
        durationSeconds: currentExercise.duration_seconds,
        restSeconds: currentExercise.rest_seconds,
        notes: ''
      }

      await createExerciseSet(sessionId, currentExercise.exercise_id, setData)
      
      setCompletedSets(prev => [...prev, {
        exerciseId: currentExercise.exercise_id,
        setNumber: currentSet,
        completedAt: new Date()
      }])

      // Start rest period if there are more sets
      if (currentSet < currentExercise.sets) {
        setRestTimeLeft(currentExercise.rest_seconds || 60)
        setIsResting(true)
      } else {
        // Move to next exercise
        if (currentExerciseIndex < planExercises.length - 1) {
          setCurrentExerciseIndex(prev => prev + 1)
          setCurrentSet(1)
        } else {
          // Workout complete
          finishWorkout()
        }
      }
    } catch (error) {
      console.error('Error completing set:', error)
    }
  }

  const finishWorkout = async () => {
    setIsActive(false)
    setIsResting(false)
    
    if (sessionId && workoutStartTime) {
      const duration = Math.floor((new Date() - workoutStartTime) / 1000 / 60)
      
      try {
        // Update session with completion data
        const updateData = {
          duration_minutes: duration,
          status: 'completed',
          notes: workoutNotes
        }
        
        // This would need to be implemented in the workouts.js file
        // await updateWorkoutSession(sessionId, updateData)
        
        alert(`Workout completed! Duration: ${duration} minutes`)
        
        // Reset state
        setSessionId(null)
        setWorkoutStartTime(null)
        setCompletedSets([])
        setCurrentExerciseIndex(0)
        setCurrentSet(1)
        setWorkoutNotes('')
      } catch (error) {
        console.error('Error finishing workout:', error)
      }
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const currentExercise = planExercises[currentExerciseIndex]

  return (
    <div>
      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h4 className="mb-0 text-white">Workout Timer</h4>
            </div>
            <div className="card-body">
              {!selectedPlan ? (
                <div>
                  <h5>Select a Workout Plan</h5>
                  <div className="row">
                    {plans.map(plan => (
                      <div key={plan.id} className="col-md-6 mb-3">
                        <div className="card">
                          <div className="card-body">
                            <h6 className="card-title text-primary">{plan.name}</h6>
                            <p className="card-text small text-muted">{plan.description}</p>
                            <button
                              className="btn btn-primary"
                              onClick={() => {
                                setSelectedPlan(plan)
                                loadPlanExercises(plan.id)
                              }}
                            >
                              Select Plan
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : !sessionId ? (
                <div>
                  <h5>Ready to Start: {selectedPlan.name}</h5>
                  <p>Exercises: {planExercises.length}</p>
                  
                  <div className="mb-3">
                    <label className="form-label">Workout Notes</label>
                    <textarea
                      className="form-control"
                      value={workoutNotes}
                      onChange={(e) => setWorkoutNotes(e.target.value)}
                      rows="3"
                      placeholder="Add any notes for this workout..."
                    />
                  </div>
                  
                  <button
                    className="btn btn-success btn-lg"
                    onClick={startWorkout}
                  >
                    Start Workout
                  </button>
                </div>
              ) : (
                <div>
                  <div className="text-center mb-4">
                    <h5>{currentExercise?.exercises?.name}</h5>
                    <p className="text-muted">
                      Set {currentSet} of {currentExercise?.sets}
                    </p>
                  </div>

                  {isResting ? (
                    <div className="text-center">
                      <h3 className="text-warning">Rest Time</h3>
                      <div className="display-1 text-warning">
                        {formatTime(restTimeLeft)}
                      </div>
                      <p className="text-muted">Get ready for the next set!</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="display-1 text-primary">
                        {formatTime(timeLeft)}
                      </div>
                      
                      <div className="mt-4">
                        {!isActive ? (
                          <button
                            className="btn btn-success btn-lg me-2"
                            onClick={resumeWorkout}
                          >
                            Resume
                          </button>
                        ) : (
                          <button
                            className="btn btn-warning btn-lg me-2"
                            onClick={pauseWorkout}
                          >
                            Pause
                          </button>
                        )}
                        
                        <button
                          className="btn btn-primary btn-lg"
                          onClick={handleSetComplete}
                        >
                          Complete Set
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-4">
                    <h6>Exercise Details:</h6>
                    <ul className="list-unstyled">
                      <li><strong>Sets:</strong> {currentExercise?.sets}</li>
                      <li><strong>Reps:</strong> {currentExercise?.reps}</li>
                      {currentExercise?.weight && (
                        <li><strong>Weight:</strong> {currentExercise.weight}kg</li>
                      )}
                      {currentExercise?.duration_seconds && (
                        <li><strong>Duration:</strong> {currentExercise.duration_seconds}s</li>
                      )}
                      <li><strong>Rest:</strong> {currentExercise?.rest_seconds || 60}s</li>
                    </ul>
                  </div>

                  <div className="mt-4">
                    <button
                      className="btn btn-danger"
                      onClick={finishWorkout}
                    >
                      Finish Workout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0 text-white">Workout Progress</h5>
            </div>
            <div className="card-body">
              {selectedPlan && (
                <div>
                  <div className="mb-3">
                    <strong>Plan:</strong> {selectedPlan.name}
                  </div>
                  
                  <div className="mb-3">
                    <strong>Progress:</strong>
                    <div className="progress mt-1">
                      <div 
                        className="progress-bar" 
                        style={{ 
                          width: `${planExercises.length > 0 ? ((currentExerciseIndex + 1) / planExercises.length) * 100 : 0}%` 
                        }}
                      ></div>
                    </div>
                    <small className="text-muted">
                      {currentExerciseIndex + 1} of {planExercises.length} exercises
                    </small>
                  </div>

                  <div className="mb-3">
                    <strong>Completed Sets:</strong> {completedSets.length}
                  </div>

                  {workoutStartTime && (
                    <div className="mb-3">
                      <strong>Duration:</strong> {Math.floor((new Date() - workoutStartTime) / 1000 / 60)} minutes
                    </div>
                  )}

                  <div>
                    <strong>Upcoming Exercises:</strong>
                    <div className="mt-2">
                      {planExercises.slice(currentExerciseIndex + 1, currentExerciseIndex + 4).map((exercise, index) => (
                        <div key={index} className="small text-muted mb-1">
                          {currentExerciseIndex + index + 2}. {exercise.exercises.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WorkoutTimer
