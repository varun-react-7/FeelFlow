import React, { useState, useEffect, useRef } from 'react'
import { createCardioSession } from '../lib/workouts'

const RunningTimer = ({ onCreateSession, userId }) => {
  const [isRunning, setIsRunning] = useState(false)
  const [time, setTime] = useState(0)
  const [distance, setDistance] = useState(0)
  const [pace, setPace] = useState(0)
  const [calories, setCalories] = useState(0)
  const [activityType, setActivityType] = useState('Running')
  const [notes, setNotes] = useState('')
  const [sessionId, setSessionId] = useState(null)
  const [startTime, setStartTime] = useState(null)
  const [lapTimes, setLapTimes] = useState([])
  const [currentLap, setCurrentLap] = useState(0)
  
  const intervalRef = useRef(null)

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTime(prevTime => {
          const newTime = prevTime + 1
          // Update pace every 10 seconds
          if (newTime % 10 === 0 && distance > 0) {
            setPace(Math.round((newTime / 60) / (distance / 1000) * 100) / 100) // minutes per km
          }
          // Estimate calories (rough calculation: 1 calorie per minute for running)
          setCalories(Math.round(newTime / 60 * 10))
          return newTime
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }

    return () => clearInterval(intervalRef.current)
  }, [isRunning, distance])

  const startTimer = async () => {
    try {
      const sessionData = {
        name: `${activityType} - ${new Date().toLocaleDateString()}`,
        activityType: activityType,
        durationMinutes: 0,
        distance: 0,
        caloriesBurned: 0,
        averagePace: 0,
        date: new Date().toISOString().split('T')[0],
        notes: notes,
        status: 'in_progress'
      }

      const session = await onCreateSession(sessionData)
      setSessionId(session.id)
      setStartTime(new Date())
      setIsRunning(true)
    } catch (error) {
      console.error('Error starting cardio session:', error)
    }
  }

  const pauseTimer = () => {
    setIsRunning(false)
  }

  const resumeTimer = () => {
    setIsRunning(true)
  }

  const stopTimer = async () => {
    setIsRunning(false)
    
    if (sessionId && startTime) {
      const duration = Math.floor((new Date() - startTime) / 1000 / 60)
      
      try {
        const sessionData = {
          activityType: activityType,
          durationMinutes: duration,
          distance: distance,
          caloriesBurned: calories,
          averagePace: pace,
          date: new Date().toISOString().split('T')[0],
          notes: notes
        }

        // Update the session with final data
        // This would need to be implemented in workouts.js
        // await updateCardioSession(sessionId, sessionData)
        
        alert(`Session completed! Duration: ${duration} minutes, Distance: ${distance}m, Calories: ${calories}`)
        
        // Reset state
        setSessionId(null)
        setStartTime(null)
        setTime(0)
        setDistance(0)
        setPace(0)
        setCalories(0)
        setLapTimes([])
        setCurrentLap(0)
        setNotes('')
      } catch (error) {
        console.error('Error stopping cardio session:', error)
      }
    }
  }

  const addLap = () => {
    if (isRunning) {
      setLapTimes(prev => [...prev, time])
      setCurrentLap(prev => prev + 1)
    }
  }

  const addDistance = (meters) => {
    setDistance(prev => prev + meters)
  }

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const formatDistance = (meters) => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(2)} km`
    }
    return `${meters} m`
  }

  return (
    <div>
      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h4 className="mb-0 text-white">Running Timer</h4>
            </div>
            <div className="card-body">
              {!sessionId ? (
                <div>
                  <div className="row mb-3">
                    <div className="col-md-6">
                      <label className="form-label">Activity Type</label>
                      <select
                        className="form-select"
                        value={activityType}
                        onChange={(e) => setActivityType(e.target.value)}
                      >
                        <option value="Running">Running</option>
                        <option value="Cycling">Cycling</option>
                        <option value="Walking">Walking</option>
                        <option value="Swimming">Swimming</option>
                        <option value="Rowing">Rowing</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Notes</label>
                    <textarea
                      className="form-control"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows="3"
                      placeholder="Add any notes for this session..."
                    />
                  </div>

                  <button
                    className="btn btn-success btn-lg"
                    onClick={startTimer}
                  >
                    Start {activityType}
                  </button>
                </div>
              ) : (
                <div>
                  {/* Main Timer Display */}
                  <div className="text-center mb-4">
                    <div className="display-1 text-primary">
                      {formatTime(time)}
                    </div>
                    <h5 className="text-muted">{activityType}</h5>
                  </div>

                  {/* Stats Display */}
                  <div className="row text-center mb-4">
                    <div className="col-3">
                      <div className="card">
                        <div className="card-body">
                          <h6 className="card-title">Distance</h6>
                          <h4 className="text-primary">{formatDistance(distance)}</h4>
                        </div>
                      </div>
                    </div>
                    <div className="col-3">
                      <div className="card">
                        <div className="card-body">
                          <h6 className="card-title">Pace</h6>
                          <h4 className="text-success">{pace > 0 ? `${pace} min/km` : '--'}</h4>
                        </div>
                      </div>
                    </div>
                    <div className="col-3">
                      <div className="card">
                        <div className="card-body">
                          <h6 className="card-title">Calories</h6>
                          <h4 className="text-warning">{calories}</h4>
                        </div>
                      </div>
                    </div>
                    <div className="col-3">
                      <div className="card">
                        <div className="card-body">
                          <h6 className="card-title">Laps</h6>
                          <h4 className="text-info">{currentLap}</h4>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Control Buttons */}
                  <div className="text-center mb-4">
                    {!isRunning ? (
                      <button
                        className="btn btn-success btn-lg me-2"
                        onClick={resumeTimer}
                      >
                        Resume
                      </button>
                    ) : (
                      <button
                        className="btn btn-warning btn-lg me-2"
                        onClick={pauseTimer}
                      >
                        Pause
                      </button>
                    )}
                    
                    <button
                      className="btn btn-info btn-lg me-2"
                      onClick={addLap}
                      disabled={!isRunning}
                    >
                      Lap
                    </button>
                    
                    <button
                      className="btn btn-danger btn-lg"
                      onClick={stopTimer}
                    >
                      Stop
                    </button>
                  </div>

                  {/* Distance Controls */}
                  <div className="row mb-4">
                    <div className="col-12">
                      <h6>Add Distance</h6>
                      <div className="btn-group" role="group">
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => addDistance(100)}
                          disabled={!isRunning}
                        >
                          +100m
                        </button>
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => addDistance(500)}
                          disabled={!isRunning}
                        >
                          +500m
                        </button>
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => addDistance(1000)}
                          disabled={!isRunning}
                        >
                          +1km
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Lap Times */}
                  {lapTimes.length > 0 && (
                    <div>
                      <h6>Lap Times</h6>
                      <div className="table-responsive">
                        <table className="table table-sm">
                          <thead>
                            <tr>
                              <th>Lap</th>
                              <th>Time</th>
                              <th>Split</th>
                            </tr>
                          </thead>
                          <tbody>
                            {lapTimes.map((lapTime, index) => (
                              <tr key={index}>
                                <td>{index + 1}</td>
                                <td>{formatTime(lapTime)}</td>
                                <td>
                                  {index === 0 
                                    ? formatTime(lapTime)
                                    : formatTime(lapTime - lapTimes[index - 1])
                                  }
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0 text-white">Session Info</h5>
            </div>
            <div className="card-body">
              {sessionId ? (
                <div>
                  <div className="mb-3">
                    <strong>Activity:</strong> {activityType}
                  </div>
                  
                  <div className="mb-3">
                    <strong>Started:</strong> {startTime?.toLocaleTimeString()}
                  </div>

                  <div className="mb-3">
                    <strong>Status:</strong> 
                    <span className={`badge bg-${isRunning ? 'success' : 'warning'} ms-2`}>
                      {isRunning ? 'Running' : 'Paused'}
                    </span>
                  </div>

                  {notes && (
                    <div className="mb-3">
                      <strong>Notes:</strong>
                      <p className="small text-muted">{notes}</p>
                    </div>
                  )}

                  <div className="mt-4">
                    <h6>Quick Stats</h6>
                    <ul className="list-unstyled small">
                      <li>Average Speed: {pace > 0 ? `${(60 / pace).toFixed(1)} km/h` : '--'}</li>
                      <li>Calories/min: {time > 0 ? (calories / (time / 60)).toFixed(1) : '--'}</li>
                      <li>Distance/min: {time > 0 ? (distance / (time / 60)).toFixed(1) : '--'} m/min</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted">
                  <i className="fas fa-stopwatch fa-3x mb-3"></i>
                  <p>Start a session to see details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RunningTimer
