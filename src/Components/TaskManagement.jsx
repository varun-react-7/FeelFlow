import React, { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { tasksService, notificationService, taskUtils } from '../lib/tasks'
import { supabase } from '../lib/supabaseClient'

const TaskManagement = () => {
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [dueAt, setDueAt] = useState('')
  const [reminderMinutes, setReminderMinutes] = useState(10)
  const [now, setNow] = useState(Date.now())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [user, setUser] = useState(null)
  const [notificationPermission, setNotificationPermission] = useState('default')

  // Check authentication and load tasks
  useEffect(() => {
    const checkAuthAndLoadTasks = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          navigate('/auth')
          return
        }
        
        setUser(user)
        
        // Initialize service worker and request notification permission
        await notificationService.initializeServiceWorker()
        const permission = await notificationService.requestPermission()
        setNotificationPermission(permission)
        
        console.log('Final permission status:', permission)
        console.log('Browser notification permission:', Notification.permission)
        
        if (permission === 'denied') {
          setError('Notifications are disabled. Please enable them in your browser settings to receive task reminders.')
        } else if (permission === 'granted') {
          console.log('Notifications successfully enabled!')
          setError(null)
        }
        
        // Load tasks
        const userTasks = await tasksService.getTasks()
        setTasks(userTasks)
        
        // Store tasks in IndexedDB for offline access
        await notificationService.storeTasksInIndexedDB(userTasks)
        
        // Schedule background sync for mobile devices
        await notificationService.scheduleBackgroundSync()
        
        setLoading(false)
      } catch (error) {
        console.error('Error loading tasks:', error)
        setError('Failed to load tasks. Please try again.')
        setLoading(false)
      }
    }

    checkAuthAndLoadTasks()
  }, [navigate])

  // Tick every second for countdowns
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  // Trigger reminders
  useEffect(() => {
    const run = async () => {
      if (!user || tasks.length === 0) return

      setTasks((prev) => {
        const updated = prev.map(async (t) => {
          if (!t.due_at) return t
          const dueTs = new Date(t.due_at).getTime()
          const reminderMs = (t.reminder_minutes ?? 0) * 60 * 1000
          const reminderAt = dueTs - reminderMs

          // Reminder notification
          if (!t.reminder_sent && reminderMs > 0 && now >= reminderAt && now < dueTs) {
            // Use enhanced notification service for mobile devices
            await notificationService.sendPushNotification(
              'Task Reminder',
              `${t.title} in ${Math.max(0, Math.round((dueTs - now)/60000))} min`,
              t.id
            )
            
            // Update reminder status in database
            try {
              await tasksService.updateReminderStatus(t.id, true, undefined)
            } catch (error) {
              console.error('Error updating reminder status:', error)
            }
            
            return { ...t, reminder_sent: true }
          }

          // Due notification
          if (!t.due_notified && now >= dueTs) {
            // Use enhanced notification service for mobile devices
            await notificationService.sendPushNotification(
              'Task Due',
              `${t.title} is due now`,
              t.id
            )
            
            // Update due notification status in database
            try {
              await tasksService.updateReminderStatus(t.id, undefined, true)
            } catch (error) {
              console.error('Error updating due notification status:', error)
            }
            
            return { ...t, due_notified: true }
          }

          return t
        })
        
        // Wait for all async operations to complete
        Promise.all(updated).then(updatedTasks => {
          setTasks(updatedTasks)
        })
        
        return prev
      })
    }
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, user])

  const addTask = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    try {
      const newTask = await tasksService.addTask({
        title: title.trim(),
        notes: notes.trim(),
        dueAt: dueAt || null,
        reminderMinutes: Number.isFinite(Number(reminderMinutes)) ? Number(reminderMinutes) : 0
      })
      
      setTasks((prev) => [newTask, ...prev])
      setTitle('')
      setNotes('')
      setDueAt('')
      setReminderMinutes(10)
      setError(null)
    } catch (error) {
      console.error('Error adding task:', error)
      setError('Failed to add task. Please try again.')
    }
  }

  const toggleComplete = async (taskId) => {
    try {
      const task = tasks.find(t => t.id === taskId)
      if (!task) return

      const updatedTask = await tasksService.toggleTaskCompletion(taskId, !task.is_completed)
      setTasks((prev) => prev.map((t) => t.id === taskId ? updatedTask : t))
      setError(null)
    } catch (error) {
      console.error('Error toggling task completion:', error)
      setError('Failed to update task. Please try again.')
    }
  }
  
  const removeTask = async (taskId) => {
    try {
      await tasksService.deleteTask(taskId)
      setTasks((prev) => prev.filter((t) => t.id !== taskId))
      setError(null)
    } catch (error) {
      console.error('Error deleting task:', error)
      setError('Failed to delete task. Please try again.')
    }
  }

  const remainingFor = (task) => {
    if (!task.due_at) return null
    return new Date(task.due_at).getTime() - now
  }

  const sortedTasks = useMemo(() => {
    return taskUtils.sortTasksByDueDate(tasks)
  }, [tasks])

  // Show loading state
  if (loading) {
    return (
      <div className="container py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">Loading your tasks...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-4 position-relative" style={{ zIndex: 2 }}>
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

      <div className="d-flex align-items-center mb-4">
        <button 
          className="btn btn-outline-secondary me-3"
          onClick={() => window.history.back()}
          title="Back"
        >
          <i className="fas fa-arrow-left"></i>
        </button>
        <h2 className="mb-0 text-primary">Task Management</h2>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          {error}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setError(null)}
          ></button>
        </div>
      )}

      {/* Notification Permission Status */}
      {notificationPermission === 'denied' && (
        <div className="alert alert-warning alert-dismissible fade show" role="alert">
          <div className="d-flex align-items-center">
            <i className="fas fa-bell-slash me-2"></i>
            <div className="flex-grow-1">
              <strong>Notifications Disabled</strong>
              <p className="mb-0 small">To receive task reminders on your mobile device, please enable notifications in your browser settings.</p>
            </div>
            <button 
              type="button" 
              className="btn btn-sm btn-outline-warning"
              onClick={async () => {
                console.log('Manual permission request triggered')
                console.log('Current browser permission:', Notification.permission)
                
                const permission = await notificationService.requestPermission()
                console.log('Permission result:', permission)
                setNotificationPermission(permission)
                
                if (permission === 'granted') {
                  setError(null)
                  // Test notification immediately
                  notificationService.showNotification('Success!', 'Notifications are now enabled')
                } else {
                  setError('Failed to enable notifications. Please check your browser settings.')
                }
              }}
            >
              Enable Notifications
            </button>
          </div>
        </div>
      )}

      {notificationPermission === 'granted' && notificationService.isMobileDevice() && (
        <div className="alert alert-success alert-dismissible fade show" role="alert">
          <div className="d-flex align-items-center">
            <i className="fas fa-bell me-2"></i>
            <div className="flex-grow-1">
              <strong>Mobile Notifications Enabled</strong>
              <p className="mb-0 small">You'll receive task reminders even when the app is in the background.</p>
            </div>
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => setNotificationPermission('default')}
            ></button>
          </div>
        </div>
      )}

      {/* Debug Information */}
      <div className="alert alert-info alert-dismissible fade show" role="alert">
        <div className="d-flex align-items-center">
          <i className="fas fa-info-circle me-2"></i>
          <div className="flex-grow-1">
            <strong>Debug Information</strong>
            <p className="mb-0 small">
              Permission: {notificationPermission} | 
              Browser Support: {notificationService.isSupported() ? 'Yes' : 'No'} | 
              Service Worker: {'serviceWorker' in navigator ? 'Available' : 'Not Available'} |
              Current Permission: {Notification.permission}
            </p>
          </div>
          <button 
            type="button" 
            className="btn btn-sm btn-outline-info"
            onClick={async () => {
              console.log('=== NOTIFICATION DEBUG ===')
              console.log('Notification API available:', 'Notification' in window)
              console.log('Current permission:', Notification.permission)
              console.log('Service Worker available:', 'serviceWorker' in navigator)
              console.log('Is mobile device:', notificationService.isMobileDevice())
              
              // Test notification
              if (Notification.permission === 'granted') {
                notificationService.showNotification('Debug Test', 'This is a test notification')
              } else {
                console.log('Cannot test notification: permission not granted')
              }
            }}
            title="Debug notifications"
          >
            Debug
          </button>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12">
          <div className="card shadow-sm rounded-5 p-2">
            <div className="card-body">
              <h5 className="card-title text-primary mb-3">Add Task</h5>
              <form className="row g-3" onSubmit={addTask}>
                <div className="col-12 col-md-6">
                  <label className="form-label">Title</label>
                  <input 
                    className="form-control" 
                    placeholder="What do you need to do?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">Due Date & Time (optional)</label>
                  <div className="input-group">
                    <input 
                      type="datetime-local" 
                      className="form-control"
                      value={dueAt || ''}
                      onChange={(e) => setDueAt(e.target.value)}
                    />
                    <button 
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => {
                        // Set to current time + 1 hour
                        const now = new Date()
                        now.setHours(now.getHours() + 1)
                        setDueAt(now.toISOString().slice(0, 16))
                      }}
                      title="Set to 1 hour from now"
                    >
                      <i className="fas fa-clock"></i>
                    </button>
                  </div>
                </div>
                <div className="col-12 col-md-6">
                  <label className="form-label">Reminder (minutes before)</label>
                  <div className="input-group">
                    <input 
                      type="number" 
                      min="0"
                      className="form-control"
                      value={reminderMinutes}
                      onChange={(e) => setReminderMinutes(e.target.value)}
                    />
                    <button 
                      type="button"
                      className="btn btn-outline-info"
                      onClick={() => {
                        // Test notification on mobile
                        if (notificationService.isMobileDevice() && notificationPermission === 'granted') {
                          notificationService.showNotification(
                            'Test Notification',
                            'This is how your task reminders will appear on mobile',
                            { vibrate: [200, 100, 200] }
                          )
                        }
                      }}
                      title="Test notification"
                      disabled={notificationPermission !== 'granted'}
                    >
                      <i className="fas fa-bell"></i>
                    </button>
                  </div>
                </div>
                <div className="col-12">
                  <label className="form-label">Notes (optional)</label>
                  <textarea 
                    className="form-control"
                    rows="2"
                    placeholder="Add details, links, or context"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
                <div className="col-12">
                  <button className="btn btn-primary rounded-5">Add Task</button>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="card shadow-sm rounded-5 p-2">
            <div className="card-body">
              <h5 className="card-title mb-3 text-primary">Your Tasks</h5>
              {sortedTasks.length === 0 ? (
                <div className="text-muted">No tasks yet. Add your first task above.</div>
              ) : (
                <div className="list-group list-group-flush">
                  {sortedTasks.map((task) => {
                    const msRemaining = remainingFor(task)
                    const isPastDue = msRemaining !== null && msRemaining <= 0
                    const showTimer = msRemaining !== null
                    return (
                      <div key={task.id} className="list-group-item px-0">
                        <div className="d-flex align-items-start justify-content-between">
                          <div className="me-3 flex-grow-1">
                            <div className="d-flex align-items-center mb-1">
                              <input 
                                className="form-check-input me-2 mb-1 border-danger" 
                                type="checkbox" 
                                checked={task.is_completed}
                                onChange={() => toggleComplete(task.id)}
                              />
                              <span className={`fw-semibold ${task.is_completed ? 'text-decoration-line-through text-muted' : ''}`}>
                                {task.title}
                              </span>
                            </div>
                            {task.notes && (
                              <div className="text-muted small mb-1">{task.notes}</div>
                            )}
                            <div className="d-flex flex-wrap gap-3 align-items-center">
                              {task.due_at && (
                                <span className={`badge ${isPastDue ? 'bg-danger' : 'bg-secondary'}`}>
                                  Due: {new Date(task.due_at).toLocaleString('en-US', {
                                    year: 'numeric',
                                    month: '2-digit',
                                    day: '2-digit',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    hour12: false
                                  })}
                                </span>
                              )}
                              {typeof task.reminder_minutes === 'number' && task.reminder_minutes > 0 && (
                                <span className="badge bg-info text-dark">
                                  Reminder: {task.reminder_minutes} min before
                                </span>
                              )}
                              {showTimer && (
                                <span className={`badge ${isPastDue ? 'bg-danger' : 'bg-success'}`}>
                                  {isPastDue ? 'Overdue' : 'Time Left'}: {taskUtils.formatRemaining(Math.max(0, msRemaining))}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="d-flex align-items-center gap-2">
                            <button className="btn btn-outline-danger btn-sm" onClick={() => removeTask(task.id)}>
                              <i className="fas fa-trash"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskManagement


