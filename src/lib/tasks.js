import { supabase } from './supabaseClient'

// Tasks service functions for CRUD operations
export const tasksService = {
  // Get all tasks for the current user
  async getTasks() {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching tasks:', error)
      throw error
    }
  },

  // Add a new task
  async addTask(taskData) {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('User not authenticated')

      // Convert datetime-local input to proper ISO string with timezone
      const dueAt = taskUtils.datetimeLocalToIso(taskData.dueAt)

      const { data, error } = await supabase
        .from('tasks')
        .insert({
          user_id: user.id,
          title: taskData.title,
          notes: taskData.notes || null,
          due_at: dueAt,
          reminder_minutes: taskData.reminderMinutes || 0,
          is_completed: false,
          reminder_sent: false,
          due_notified: false
        })
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error adding task:', error)
      throw error
    }
  },

  // Update a task
  async updateTask(taskId, updates) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', taskId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error updating task:', error)
      throw error
    }
  },

  // Toggle task completion status
  async toggleTaskCompletion(taskId, isCompleted) {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .update({ is_completed: isCompleted })
        .eq('id', taskId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error toggling task completion:', error)
      throw error
    }
  },

  // Delete a task
  async deleteTask(taskId) {
    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)

      if (error) throw error
      return true
    } catch (error) {
      console.error('Error deleting task:', error)
      throw error
    }
  },

  // Update reminder status
  async updateReminderStatus(taskId, reminderSent, dueNotified) {
    try {
      const updates = {}
      if (reminderSent !== undefined) updates.reminder_sent = reminderSent
      if (dueNotified !== undefined) updates.due_notified = dueNotified

      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', taskId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error updating reminder status:', error)
      throw error
    }
  }
}

// Enhanced notification service for mobile browser notifications
export const notificationService = {
  // Initialize service worker
  async initializeServiceWorker() {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js')
        console.log('Service Worker registered:', registration)
        
        // Handle service worker updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker available, notify user
              this.showUpdateNotification()
            }
          })
        })
        
        return registration
      } catch (error) {
        console.error('Service Worker registration failed:', error)
        return null
      }
    }
    return null
  },

  // Request notification permission with enhanced mobile support
  async requestPermission() {
    console.log('Checking notification permission...')
    console.log('Notification API available:', 'Notification' in window)
    console.log('Current permission:', Notification.permission)
    
    if (!('Notification' in window)) {
      console.warn('Notifications not supported in this browser')
      return 'denied'
    }

    // If already granted, initialize service worker and return
    if (Notification.permission === 'granted') {
      console.log('Notifications already granted, initializing service worker...')
      await this.initializeServiceWorker()
      return 'granted'
    }

    // If not denied, request permission
    if (Notification.permission !== 'denied') {
      try {
        console.log('Requesting notification permission...')
        const result = await Notification.requestPermission()
        console.log('Permission result:', result)
        
        // For mobile devices, also request service worker registration
        if (result === 'granted' && 'serviceWorker' in navigator) {
          await this.initializeServiceWorker()
        }
        
        return result
      } catch (error) {
        console.error('Error requesting notification permission:', error)
        return 'denied'
      }
    }

    console.log('Notifications denied by user')
    return 'denied'
  },

  // Show notification with mobile-optimized features
  showNotification(title, body, options = {}) {
    console.log('Attempting to show notification:', title, body)
    console.log('Notification permission:', Notification.permission)
    
    if (Notification.permission === 'granted') {
      try {
        const mobileOptions = {
          body,
          icon: '/logofeelflow.jpg',
          badge: '/logofeelflow.jpg',
          tag: 'task-reminder',
          requireInteraction: true,
          vibrate: [200, 100, 200], // Vibration pattern for mobile
          silent: false,
          ...options
        }

        const notification = new Notification(title, mobileOptions)
        console.log('Notification created successfully:', notification)

        // Handle notification click
        notification.onclick = () => {
          window.focus()
          notification.close()
        }

        // Auto-close notification after 15 seconds (longer for mobile)
        setTimeout(() => {
          notification.close()
        }, 15000)

        return notification
      } catch (error) {
        console.error('Error showing notification:', error)
      }
    } else {
      console.warn('Cannot show notification: permission not granted')
    }
  },

  // Send push notification through service worker
  async sendPushNotification(title, body, taskId) {
    console.log('Sending push notification:', title, body, taskId)
    
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({
          type: 'SHOW_NOTIFICATION',
          data: { title, body, taskId }
        })
        console.log('Push notification sent via service worker')
      } catch (error) {
        console.error('Error sending push notification:', error)
        // Fallback to regular notification
        this.showNotification(title, body)
      }
    } else {
      console.log('Service worker not available, using fallback notification')
      // Fallback to regular notification
      this.showNotification(title, body)
    }
  },

  // Schedule background sync for mobile devices
  async scheduleBackgroundSync() {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      try {
        const registration = await navigator.serviceWorker.ready
        await registration.sync.register('task-reminder-sync')
        console.log('Background sync scheduled')
      } catch (error) {
        console.error('Background sync failed:', error)
      }
    }
  },

  // Store tasks in IndexedDB for offline access
  async storeTasksInIndexedDB(tasks) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('FeelFlowTasks', 1)
      
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        const db = request.result
        const transaction = db.transaction(['tasks'], 'readwrite')
        const store = transaction.objectStore('tasks')
        
        // Clear existing tasks
        store.clear()
        
        // Add new tasks
        tasks.forEach(task => {
          store.add(task)
        })
        
        transaction.oncomplete = () => resolve()
        transaction.onerror = () => reject(transaction.error)
      }
      
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains('tasks')) {
          db.createObjectStore('tasks', { keyPath: 'id' })
        }
      }
    })
  },

  // Check if notifications are supported
  isSupported() {
    return 'Notification' in window
  },

  // Get current permission status
  getPermissionStatus() {
    if (!this.isSupported()) return 'denied'
    return Notification.permission
  },

  // Show update notification
  showUpdateNotification() {
    if (Notification.permission === 'granted') {
      const notification = new Notification('FeelFlow Update Available', {
        body: 'A new version is available. Please refresh the page.',
        icon: '/logofeelflow.jpg',
        tag: 'app-update',
        requireInteraction: true
      })
      
      notification.onclick = () => {
        window.location.reload()
        notification.close()
      }
    }
  },

  // Check if device is mobile
  isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  },

  // Get mobile-specific notification settings
  getMobileNotificationSettings() {
    return {
      vibrate: this.isMobileDevice() ? [200, 100, 200] : undefined,
      requireInteraction: true,
      silent: false,
      badge: '/logofeelflow.jpg'
    }
  }
}

// Utility functions
export const taskUtils = {
  // Format remaining time
  formatRemaining(msRemaining) {
    if (msRemaining <= 0) return '00:00:00'
    const totalSeconds = Math.floor(msRemaining / 1000)
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    const pad = (n) => n.toString().padStart(2, '0')
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  },

  // Calculate remaining time for a task
  getRemainingTime(task) {
    if (!task.due_at) return null
    return new Date(task.due_at).getTime() - Date.now()
  },

  // Check if task is past due
  isPastDue(task) {
    const remaining = this.getRemainingTime(task)
    return remaining !== null && remaining <= 0
  },

  // Sort tasks by due date
  sortTasksByDueDate(tasks) {
    return [...tasks].sort((a, b) => {
      const aDue = a.due_at ? new Date(a.due_at).getTime() : Infinity
      const bDue = b.due_at ? new Date(b.due_at).getTime() : Infinity
      return aDue - bDue
    })
  },

  // Convert ISO string to datetime-local format for input fields
  isoToDatetimeLocal(isoString) {
    if (!isoString) return ''
    const date = new Date(isoString)
    // Get local timezone offset and adjust
    const offset = date.getTimezoneOffset()
    const localDate = new Date(date.getTime() - (offset * 60000))
    return localDate.toISOString().slice(0, 16)
  },

  // Convert datetime-local input to proper ISO string
  datetimeLocalToIso(datetimeLocal) {
    if (!datetimeLocal) return null
    // datetime-local gives us "YYYY-MM-DDTHH:MM" format
    // Create a Date object which will be in local timezone
    const date = new Date(datetimeLocal)
    return date.toISOString()
  }
}
