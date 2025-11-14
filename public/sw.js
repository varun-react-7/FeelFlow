// Service Worker for FeelFlow Task Management
// This enables background notifications on mobile devices

const CACHE_NAME = 'feelflow-v1'
const NOTIFICATION_TAG = 'task-reminder'

// Install event
self.addEventListener('install', (event) => {
  console.log('Service Worker installing...')
  self.skipWaiting()
})

// Activate event
self.addEventListener('activate', (event) => {
  console.log('Service Worker activating...')
  event.waitUntil(self.clients.claim())
})

// Handle background sync for notifications
self.addEventListener('sync', (event) => {
  if (event.tag === 'task-reminder-sync') {
    event.waitUntil(handleTaskReminders())
  }
})

// Handle push notifications
self.addEventListener('push', (event) => {
  console.log('Push event received:', event)
  
  if (event.data) {
    const data = event.data.json()
    const options = {
      body: data.body,
      icon: '/logofeelflow.jpg',
      badge: '/logofeelflow.jpg',
      tag: NOTIFICATION_TAG,
      requireInteraction: true,
      vibrate: [200, 100, 200], // Vibration pattern for mobile
      actions: [
        {
          action: 'view',
          title: 'View Task',
          icon: '/logofeelflow.jpg'
        },
        {
          action: 'dismiss',
          title: 'Dismiss',
          icon: '/logofeelflow.jpg'
        }
      ]
    }

    event.waitUntil(
      self.registration.showNotification(data.title, options)
    )
  }
})

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event)
  
  event.notification.close()

  if (event.action === 'dismiss') {
    return
  }

  // Open the app
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      // If app is already open, focus it
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus()
        }
      }
      // Otherwise open new window
      if (clients.openWindow) {
        return clients.openWindow('/')
      }
    })
  )
})

// Handle task reminders in background
async function handleTaskReminders() {
  try {
    // Get tasks from IndexedDB or make API call
    const tasks = await getTasksFromStorage()
    const now = Date.now()

    for (const task of tasks) {
      if (!task.due_at || task.reminder_sent) continue

      const dueTs = new Date(task.due_at).getTime()
      const reminderMs = (task.reminder_minutes || 0) * 60 * 1000
      const reminderAt = dueTs - reminderMs

      // Check if it's time for reminder
      if (reminderMs > 0 && now >= reminderAt && now < dueTs) {
        await showBackgroundNotification(
          'Task Reminder',
          `${task.title} in ${Math.max(0, Math.round((dueTs - now) / 60000))} min`,
          task.id
        )
        
        // Mark reminder as sent
        await updateTaskReminderStatus(task.id, true)
      }

      // Check if task is due
      if (!task.due_notified && now >= dueTs) {
        await showBackgroundNotification(
          'Task Due',
          `${task.title} is due now`,
          task.id
        )
        
        // Mark due notification as sent
        await updateTaskDueStatus(task.id, true)
      }
    }
  } catch (error) {
    console.error('Error handling task reminders:', error)
  }
}

// Handle messages from main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
    const { title, body, taskId } = event.data.data
    showBackgroundNotification(title, body, taskId)
  }
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
  
  if (event.data && event.data.type === 'SYNC_TASKS') {
    event.waitUntil(handleTaskReminders())
  }
})

// Show notification from service worker
async function showBackgroundNotification(title, body, taskId) {
  const options = {
    body,
    icon: '/logofeelflow.jpg',
    badge: '/logofeelflow.jpg',
    tag: `${NOTIFICATION_TAG}-${taskId}`,
    requireInteraction: true,
    vibrate: [200, 100, 200],
    data: { taskId }
  }

  return self.registration.showNotification(title, options)
}

// Get tasks from IndexedDB
async function getTasksFromStorage() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('FeelFlowTasks', 1)
    
    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction(['tasks'], 'readonly')
      const store = transaction.objectStore('tasks')
      const getAllRequest = store.getAll()
      
      getAllRequest.onsuccess = () => resolve(getAllRequest.result)
      getAllRequest.onerror = () => reject(getAllRequest.error)
    }
    
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('tasks')) {
        db.createObjectStore('tasks', { keyPath: 'id' })
      }
    }
  })
}

// Update task reminder status
async function updateTaskReminderStatus(taskId, reminderSent) {
  try {
    // Store in IndexedDB for offline capability
    const request = indexedDB.open('FeelFlowTasks', 1)
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction(['tasks'], 'readwrite')
      const store = transaction.objectStore('tasks')
      store.get(taskId).onsuccess = (e) => {
        const task = e.result
        if (task) {
          task.reminder_sent = reminderSent
          store.put(task)
        }
      }
    }
  } catch (error) {
    console.error('Error updating reminder status:', error)
  }
}

// Update task due status
async function updateTaskDueStatus(taskId, dueNotified) {
  try {
    const request = indexedDB.open('FeelFlowTasks', 1)
    request.onsuccess = () => {
      const db = request.result
      const transaction = db.transaction(['tasks'], 'readwrite')
      const store = transaction.objectStore('tasks')
      store.get(taskId).onsuccess = (e) => {
        const task = e.result
        if (task) {
          task.due_notified = dueNotified
          store.put(task)
        }
      }
    }
  } catch (error) {
    console.error('Error updating due status:', error)
  }
}

