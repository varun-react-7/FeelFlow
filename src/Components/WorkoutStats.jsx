import React, { useState, useEffect } from 'react'
import { getWorkoutStats, getCardioSessions } from '../lib/workouts'

const WorkoutStats = ({ stats, sessions, onRefresh, userId }) => {
  const [cardioSessions, setCardioSessions] = useState([])
  const [selectedPeriod, setSelectedPeriod] = useState('week')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadCardioSessions()
  }, [userId])

  const loadCardioSessions = async () => {
    try {
      const cardio = await getCardioSessions(userId)
      setCardioSessions(cardio)
    } catch (error) {
      console.error('Error loading cardio sessions:', error)
    }
  }

  const handlePeriodChange = async (period) => {
    setSelectedPeriod(period)
    setLoading(true)
    try {
      const newStats = await getWorkoutStats(userId, period)
      // Update stats in parent component
      onRefresh()
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
  }

  const getWeeklyData = () => {
    const last7Days = []
    const today = new Date()
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      const daySessions = sessions.filter(s => s.date === dateStr)
      const dayCardio = cardioSessions.filter(c => c.date === dateStr)
      
      last7Days.push({
        date: dateStr,
        displayDate: formatDate(dateStr),
        workoutMinutes: daySessions.reduce((sum, s) => sum + (s.duration_minutes || 0), 0),
        cardioMinutes: dayCardio.reduce((sum, c) => sum + (c.duration_minutes || 0), 0),
        calories: daySessions.reduce((sum, s) => sum + (s.calories_burned || 0), 0) + 
                 dayCardio.reduce((sum, c) => sum + (c.calories_burned || 0), 0),
        sessions: daySessions.length + dayCardio.length
      })
    }
    
    return last7Days
  }

  const weeklyData = getWeeklyData()

  if (loading) {
    return (
      <div className="d-flex justify-content-center">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="text-primary">Workout Statistics</h4>
        <div className="btn-group" role="group">
          <button
            className={`btn btn-outline-primary ${selectedPeriod === 'week' ? 'active' : ''}`}
            onClick={() => handlePeriodChange('week')}
          >
            Week
          </button>
          <button
            className={`btn btn-outline-primary ${selectedPeriod === 'month' ? 'active' : ''}`}
            onClick={() => handlePeriodChange('month')}
          >
            Month
          </button>
          <button
            className={`btn btn-outline-primary ${selectedPeriod === 'year' ? 'active' : ''}`}
            onClick={() => handlePeriodChange('year')}
          >
            Year
          </button>
        </div>
      </div>

      {stats && (
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title text-primary">{stats.totalMinutes}</h5>
                <p className="card-text">Total Minutes</p>
                <small className="text-muted">This {selectedPeriod}</small>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title text-success">{stats.totalCalories}</h5>
                <p className="card-text">Calories Burned</p>
                <small className="text-muted">This {selectedPeriod}</small>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title text-warning">{stats.totalSessions}</h5>
                <p className="card-text">Total Sessions</p>
                <small className="text-muted">This {selectedPeriod}</small>
              </div>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card text-center">
              <div className="card-body">
                <h5 className="card-title text-info">
                  {stats.totalSessions > 0 ? Math.round(stats.totalMinutes / stats.totalSessions) : 0}
                </h5>
                <p className="card-text">Avg Minutes/Session</p>
                <small className="text-muted">This {selectedPeriod}</small>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0 text-white">Weekly Activity</h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Workout</th>
                      <th>Cardio</th>
                      <th>Total</th>
                      <th>Calories</th>
                      <th>Sessions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weeklyData.map((day, index) => (
                      <tr key={index}>
                        <td>{day.displayDate}</td>
                        <td>{day.workoutMinutes}m</td>
                        <td>{day.cardioMinutes}m</td>
                        <td><strong>{day.workoutMinutes + day.cardioMinutes}m</strong></td>
                        <td>{day.calories}</td>
                        <td>{day.sessions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0 text-white">Activity Breakdown</h5>
            </div>
            <div className="card-body">
              {stats && (
                <div>
                  <div className="mb-3">
                    <div className="d-flex justify-content-between">
                      <span>Workout Sessions</span>
                      <span>{stats.workoutSessions}</span>
                    </div>
                    <div className="progress mt-1" style={{ height: '8px' }}>
                      <div 
                        className="progress-bar bg-primary" 
                        style={{ 
                          width: `${stats.totalSessions > 0 ? (stats.workoutSessions / stats.totalSessions) * 100 : 0}%` 
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="d-flex justify-content-between">
                      <span>Cardio Sessions</span>
                      <span>{stats.cardioSessions}</span>
                    </div>
                    <div className="progress mt-1" style={{ height: '8px' }}>
                      <div 
                        className="progress-bar bg-success" 
                        style={{ 
                          width: `${stats.totalSessions > 0 ? (stats.cardioSessions / stats.totalSessions) * 100 : 0}%` 
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="d-flex justify-content-between">
                      <span>Workout Minutes</span>
                      <span>{stats.totalWorkoutMinutes}m</span>
                    </div>
                    <div className="progress mt-1" style={{ height: '8px' }}>
                      <div 
                        className="progress-bar bg-warning" 
                        style={{ 
                          width: `${stats.totalMinutes > 0 ? (stats.totalWorkoutMinutes / stats.totalMinutes) * 100 : 0}%` 
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <div className="d-flex justify-content-between">
                      <span>Cardio Minutes</span>
                      <span>{stats.totalCardioMinutes}m</span>
                    </div>
                    <div className="progress mt-1" style={{ height: '8px' }}>
                      <div 
                        className="progress-bar bg-info" 
                        style={{ 
                          width: `${stats.totalMinutes > 0 ? (stats.totalCardioMinutes / stats.totalMinutes) * 100 : 0}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card mt-4">
            <div className="card-header">
              <h5 className="mb-0 text-white">Recent Sessions</h5>
            </div>
            <div className="card-body">
              {sessions.slice(0, 5).map(session => (
                <div key={session.id} className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <div className="small fw-bold">{session.name}</div>
                    <div className="small text-muted">{formatDate(session.date)}</div>
                  </div>
                  <div className="text-end">
                    <div className="small">{session.duration_minutes || 0}m</div>
                    <div className="small text-muted">{session.calories_burned || 0} cal</div>
                  </div>
                </div>
              ))}
              
              {cardioSessions.slice(0, 3).map(session => (
                <div key={session.id} className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <div className="small fw-bold">{session.activity_type}</div>
                    <div className="small text-muted">{formatDate(session.date)}</div>
                  </div>
                  <div className="text-end">
                    <div className="small">{session.duration_minutes || 0}m</div>
                    <div className="small text-muted">{session.calories_burned || 0} cal</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WorkoutStats
