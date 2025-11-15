import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
)

const Dashboard = ({ healthData, weeklyHealthData, moodData }) => {
  const navigate = useNavigate()
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  // State for window size
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Get today's index for highlighting
  const today = new Date().getDay()
  const adjustedToday = today === 0 ? 6 : today - 1

  const stepsData = {
    labels: labels.map((day, index) => 
      index === adjustedToday ? `${day} (Today)` : day
    ),
    datasets: [
      {
        label: 'Steps',
        data: weeklyHealthData.steps,
        borderColor: 'rgba(54, 162, 235, 1)',
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        tension: 0.3,
        pointBackgroundColor: weeklyHealthData.steps.map((_, index) => 
          index === adjustedToday ? 'rgba(54, 162, 235, 1)' : 'rgba(54, 162, 235, 0.6)'
        ),
        pointBorderColor: weeklyHealthData.steps.map((_, index) => 
          index === adjustedToday ? 'rgba(54, 162, 235, 1)' : 'rgba(54, 162, 235, 0.6)'
        ),
        pointRadius: weeklyHealthData.steps.map((_, index) => 
          index === adjustedToday ? (windowSize.width < 768 ? 8 : 6) : (windowSize.width < 768 ? 6 : 4)
        ),
      }
    ]
  }

  const waterSleepWorkoutData = {
    labels: labels.map((day, index) => 
      index === adjustedToday ? `${day} (Today)` : day
    ),
    datasets: [
      {
        label: windowSize.width < 768 ? 'Water' : 'Water (glasses)',
        data: weeklyHealthData.water,
        backgroundColor: 'rgba(75, 192, 192, 0.6)'
      },
      {
        label: windowSize.width < 768 ? 'Sleep' : 'Sleep (hrs)',
        data: weeklyHealthData.sleep,
        backgroundColor: 'rgba(153, 102, 255, 0.6)'
      },
      {
        label: windowSize.width < 768 ? 'Workout' : 'Workout (mins)',
        data: weeklyHealthData.workout,
        backgroundColor: 'rgba(255, 159, 64, 0.6)'
      }
    ]
  }

  const moodChartData = {
    labels: labels.map((day, index) => 
      index === adjustedToday ? `${day} (Today)` : day
    ),
    datasets: [
      {
        label: 'Mood Level',
        data: moodData.weeklyMoods,
        borderColor: '#FBBF24', // Sunrise Yellow
        backgroundColor: 'rgba(251, 191, 36, 0.2)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: moodData.weeklyMoods.map((_, index) => 
          index === adjustedToday ? '#FBBF24' : 'rgba(251, 191, 36, 0.6)'
        ),
        pointBorderColor: moodData.weeklyMoods.map((_, index) => 
          index === adjustedToday ? '#FBBF24' : 'rgba(251, 191, 36, 0.6)'
        ),
        pointRadius: moodData.weeklyMoods.map((_, index) => 
          index === adjustedToday ? (windowSize.width < 768 ? 8 : 6) : (windowSize.width < 768 ? 6 : 4)
        ),
      },
    ],
  }

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'top',
        labels: {
          boxWidth: 12,
          padding: 10,
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      title: { display: false }
    },
    scales: {
      x: { 
        grid: { display: false },
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      y: { 
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      }
    }
  }

  const moodOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'top',
        labels: {
          boxWidth: 12,
          padding: 10,
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      title: { display: false }
    },
    scales: {
      x: { 
        grid: { display: false },
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      y: { 
        beginAtZero: true,
        max: 10,
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      }
    }
  }

  return (
    <div className="container py-4 position-relative" style={{ paddingLeft: windowSize.width < 768 ? '0.75rem' : '1rem', paddingRight: windowSize.width < 768 ? '0.75rem' : '1rem', zIndex: 2 }}>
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

      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center">
          <button 
            className="btn btn-outline-secondary me-3"
            onClick={() => navigate('/')}
            title="Back to Homepage"
            style={{ 
              padding: windowSize.width < 768 ? '0.375rem 0.5rem' : '0.375rem 0.75rem',
              fontSize: windowSize.width < 768 ? '0.875rem' : '1rem'
            }}
          >
            <i className="fas fa-arrow-left"></i>
          </button>
          <h2 className="mb-0 dashboard-title " style={{ fontSize: windowSize.width < 768 ? '1.5rem' : '2rem' }}>
            Dashboard
          </h2>
        </div>
        <div 
          className="text-muted d-none d-md-block" 
          style={{ fontSize: windowSize.width < 768 ? '0.875rem' : '1rem' }}
        >
          Weekly overview
        </div>
      </div>

      <div className="row " style={{ gap: windowSize.width < 768 ? '1rem' : '1.5rem' }}>
        <div className="col-12">
          <div className="card shadow-sm rounded-5">
            <div className="card-body ">
              <h5 className="card-title mb-3" style={{ fontSize: windowSize.width < 768 ? '1rem' : '1.25rem' }}>
                Steps
              </h5>
              <div className="chart-wrapper" style={{ height: windowSize.width < 768 ? '200px' : '250px' }}>
                <Line data={stepsData} options={commonOptions} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="card shadow-sm rounded-5">
            <div className="card-body">
              <h5 className="card-title mb-3" style={{ fontSize: windowSize.width < 768 ? '1rem' : '1.25rem' }}>
                Mood Tracking
              </h5>
              <div className="chart-wrapper" style={{ height: windowSize.width < 768 ? '200px' : '250px' }}>
                <Line data={moodChartData} options={moodOptions} />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="card shadow-sm rounded-5">
            <div className="card-body">
              <h5 className="card-title mb-3" style={{ fontSize: windowSize.width < 768 ? '1rem' : '1.25rem' }}>
                Water, Sleep, Workout
              </h5>
              <div className="chart-wrapper" style={{ height: windowSize.width < 768 ? '220px' : '280px' }}>
                <Bar data={waterSleepWorkoutData} options={commonOptions} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard


