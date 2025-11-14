import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Homepage = ({ user, healthData, weeklyHealthData, moodData, updateHealthData, updateMood }) => {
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
  const today = new Date().getDay();
  const adjustedToday = today === 0 ? 6 : today - 1;

  // Mood chart data
  const moodChartData = {
    labels: moodData.moodLabels.map((day, index) => 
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
          index === adjustedToday ? 6 : 4
        ),
      },
    ],
  };

  // Health progress chart data - dynamically updates with healthData
  const healthChartData = {
    labels: ['Water', 'Sleep', 'Workout', 'Steps'],
    datasets: [
      {
        label: 'Today\'s Progress (%)',
        data: [
          (healthData.waterIntake / 8) * 100, // 8 glasses target
          (healthData.sleepHours / 8) * 100, // 8 hours target
          (healthData.workoutMinutes / 60) * 100, // 60 minutes target
          (healthData.steps / 10000) * 100 // 10k steps target
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',   // Serenity Blue
          'rgba(139, 92, 246, 0.8)',   // Lavender Purple
          'rgba(16, 185, 129, 0.8)',   // Wellness Green
          'rgba(20, 184, 166, 0.8)',   // Soft Teal
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',     // Serenity Blue
          'rgba(139, 92, 246, 1)',     // Lavender Purple
          'rgba(16, 185, 129, 1)',     // Wellness Green
          'rgba(20, 184, 166, 1)',     // Soft Teal
        ],
        borderWidth: 2,
      },
      {
        label: 'Actual Values',
        data: [
          healthData.waterIntake, // actual glasses
          healthData.sleepHours, // actual hours
          healthData.workoutMinutes, // actual minutes
          healthData.steps / 1000 // actual steps in thousands
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.4)',   // Serenity Blue
          'rgba(139, 92, 246, 0.4)',   // Lavender Purple
          'rgba(16, 185, 129, 0.4)',   // Wellness Green
          'rgba(20, 184, 166, 0.4)',   // Soft Teal
        ],
        borderColor: [
          'rgba(59, 130, 246, 0.8)',   // Serenity Blue
          'rgba(139, 92, 246, 0.8)',   // Lavender Purple
          'rgba(16, 185, 129, 0.8)',   // Wellness Green
          'rgba(20, 184, 166, 0.8)',   // Soft Teal
        ],
        borderWidth: 1,
        yAxisID: 'y1',
      },
    ],
  };

  // Weekly health trends
  const weeklyTrendsData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => 
      index === adjustedToday ? `${day} (Today)` : day
    ),
    datasets: [
      {
        label: 'Water (glasses)',
        data: weeklyHealthData.water,
        borderColor: '#3B82F6', // Serenity Blue
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        yAxisID: 'y',
        pointBackgroundColor: weeklyHealthData.water.map((_, index) => 
          index === adjustedToday ? '#3B82F6' : 'rgba(59, 130, 246, 0.6)'
        ),
        pointBorderColor: weeklyHealthData.water.map((_, index) => 
          index === adjustedToday ? '#3B82F6' : 'rgba(59, 130, 246, 0.6)'
        ),
        pointRadius: weeklyHealthData.water.map((_, index) => 
          index === adjustedToday ? 6 : 4
        ),
      },
      {
        label: 'Sleep (hours)',
        data: weeklyHealthData.sleep,
        borderColor: '#8B5CF6', // Lavender Purple
        backgroundColor: 'rgba(139, 92, 246, 0.2)',
        yAxisID: 'y1',
        pointBackgroundColor: weeklyHealthData.sleep.map((_, index) => 
          index === adjustedToday ? '#8B5CF6' : 'rgba(139, 92, 246, 0.6)'
        ),
        pointBorderColor: weeklyHealthData.sleep.map((_, index) => 
          index === adjustedToday ? '#8B5CF6' : 'rgba(139, 92, 246, 0.6)'
        ),
        pointRadius: weeklyHealthData.sleep.map((_, index) => 
          index === adjustedToday ? 6 : 4
        ),
      },
      {
        label: 'Workout (min)',
        data: weeklyHealthData.workout,
        borderColor: '#10B981', // Wellness Green
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        yAxisID: 'y2',
        pointBackgroundColor: weeklyHealthData.workout.map((_, index) => 
          index === adjustedToday ? '#10B981' : 'rgba(16, 185, 129, 0.6)'
        ),
        pointBorderColor: weeklyHealthData.workout.map((_, index) => 
          index === adjustedToday ? '#10B981' : 'rgba(16, 185, 129, 0.6)'
        ),
        pointRadius: weeklyHealthData.workout.map((_, index) => 
          index === adjustedToday ? 6 : 4
        ),
      },
    ],
  };

  const chartOptions = {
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
      title: {
        display: true,
        text: 'Weekly Health Trends',
        font: {
          size: windowSize.width < 768 ? 14 : 16
        }
      },
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'Water (glasses)',
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        },
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      y1: {
        type: 'linear',
        display: windowSize.width >= 768,
        position: 'right',
        title: {
          display: windowSize.width >= 768,
          text: 'Sleep (hours)',
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      y2: {
        type: 'linear',
        display: false,
      },
    },
  };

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
      title: {
        display: true,
        text: 'Weekly Mood Tracking',
        font: {
          size: windowSize.width < 768 ? 14 : 16
        }
      },
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      y: {
        beginAtZero: true,
        max: 10,
        title: {
          display: true,
          text: 'Mood Level (1-10)',
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        },
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
    },
  };

  const healthOptions = {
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
      title: {
        display: true,
        text: 'Today\'s Health Progress',
        font: {
          size: windowSize.width < 768 ? 14 : 16
        }
      },
    },
    scales: {
      x: {
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Progress (%)',
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        },
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
      y1: {
        type: 'linear',
        display: windowSize.width >= 768,
        position: 'right',
        beginAtZero: true,
        title: {
          display: windowSize.width >= 768,
          text: 'Actual Values',
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          font: {
            size: windowSize.width < 768 ? 10 : 12
          }
        }
      },
    },
  };


  return (
    <div className="homepage-container p-2 position-relative">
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

      {/* Hero Section */}
      <div className="hero-section text-center py-5 mb-5 mt-3 rounded-5 position-relative">
        <div className="container">
          <h1 className="display-4 fw-bold mb-3">Welcome to FeelFlow{user?.name ? `, ${user.name}` : ''}</h1>
          <p className="lead fw-bold text-white">Track your mood, monitor your health, and improve your well-being</p>
        </div>
      </div>

      <div className="container-fluid position-relative" style={{ zIndex: 2 }}>
        {/* Current Status Row */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card status-card rounded-5">
              <div className="card-body">
                <h5 className="card-title">Today's Overview</h5>
                <div className="row text-center">
                  <div className="col-md-3 col-6 mb-3">
                    <div className="status-item">
                      <div className="status-icon mood-icon">
                        <i className="fas fa-smile"></i>
                      </div>
                      <h6>Mood</h6>
                      <span className="status-value">{moodData.currentMood}/10</span>
                    </div>
                  </div>
                  <div className="col-md-3 col-6 mb-3">
                    <div className="status-item">
                      <div className="status-icon water-icon">
                        <i className="fas fa-tint"></i>
                      </div>
                      <h6>Water</h6>
                      <span className="status-value">{healthData.waterIntake} glasses</span>
                    </div>
                  </div>
                  <div className="col-md-3 col-6 mb-3">
                    <div className="status-item">
                      <div className="status-icon sleep-icon">
                        <i className="fas fa-bed"></i>
                      </div>
                      <h6>Sleep</h6>
                      <span className="status-value">{healthData.sleepHours}h</span>
                    </div>
                  </div>
                  <div className="col-md-3 col-6 mb-3">
                    <div className="status-item">
                      <div className="status-icon workout-icon">
                        <i className="fas fa-dumbbell"></i>
                      </div>
                      <h6>Workout</h6>
                      <span className="status-value">{healthData.workoutMinutes}min</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mood Tracker Section */}
        <div className="row mb-4">
          <div className="col-lg-8 mb-4">
            <div className="card rounded-5">
              <div className="card-header p-3">
                <h5 className="card-title mb-0">Mood Tracker</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  <div className="col-md-6">
                    <h6>How are you feeling today?</h6>
                    <div className="mood-selector">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((mood) => (
                        <button
                          key={mood}
                          className={`btn mood-btn ${moodData.currentMood === mood ? 'active' : ''}`}
                          onClick={() => updateMood(mood)}
                        >
                          {mood}
                        </button>
                      ))}
                    </div>
                    <div className="mood-labels d-flex justify-content-between mt-2">
                      <small className="text-muted">Very Low</small>
                      <small className="text-muted">Very High</small>
                    </div>

                    {/* Added: direct mood input controls */}
                    <div className="mt-3">
                      <label className="form-label mb-1">Set mood (1-10)</label>
                      <div className="d-flex align-items-center" style={{ gap: '0.75rem' }}>
                        <input
                          type="range"
                          min={1}
                          max={10}
                          value={moodData.currentMood || 1}
                          onChange={(e) => {
                            const v = Math.max(1, Math.min(10, parseInt(e.target.value || '1', 10)));
                            updateMood(v);
                          }}
                          className="form-range"
                          style={{ flex: 1 }}
                        />
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={moodData.currentMood || 1}
                          onChange={(e) => {
                            const v = Math.max(1, Math.min(10, parseInt(e.target.value || '1', 10)));
                            updateMood(v);
                          }}
                          className="form-control"
                          style={{ width: '80px' }}
                        />
                      </div>
                    </div>
                  </div>
                                     <div className="col-md-6">
                     <div className="chart-wrapper">
                       <Line data={moodChartData} options={moodOptions} />
                     </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-4 mb-4">
            <div className="card rounded-5">
              <div className="card-header p-3">
                <h5 className="card-title mb-0">Health Progress</h5>
              </div>
                             <div className="card-body">
                 <div className="chart-wrapper">
                   <Bar data={healthChartData} options={healthOptions} />
                 </div>
               </div>
            </div>
          </div>
        </div>

        {/* Health Monitoring Section */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card rounded-5">
              <div className="card-header p-3">
                <h5 className="card-title mb-0">Health Monitoring</h5>
              </div>
              <div className="card-body">
                <div className="row">
                                     {/* Water Intake Tracker */}
                  <div className="col-lg-3 col-md-6 mb-4">
                    <div className="health-tracker rounded-5 ">
                      <div className="tracker-header">
                        <i className="fas fa-tint" style={{color: 'var(--serenity-blue)'}}></i>
                        <h6>Water Intake</h6>
                      </div>
                      <div className="tracker-content">
                        <div className="progress mb-3">
                          <div 
                            className="progress-bar" 
                            style={{
                              width: `${(healthData.waterIntake / 8) * 100}%`,
                              backgroundColor: 'var(--serenity-blue)'
                            }}
                          ></div>
                        </div>
                        <div className="tracker-controls">
                          <button 
                            className="btn btn-sm"
                            style={{
                              borderColor: 'var(--serenity-blue)',
                              color: 'var(--serenity-blue)',
                              backgroundColor: 'transparent'
                            }}
                            onClick={() => updateHealthData('waterIntake', Math.max(0, healthData.waterIntake - 1))}
                          >
                            -
                          </button>
                          <span className="mx-3">{healthData.waterIntake}/8 glasses</span>
                          <button 
                            className="btn btn-sm"
                            style={{
                              borderColor: 'var(--serenity-blue)',
                              color: 'var(--serenity-blue)',
                              backgroundColor: 'transparent'
                            }}
                            onClick={() => updateHealthData('waterIntake', Math.min(8, healthData.waterIntake + 1))}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                 {/* Sleep Tracker */}
                  <div className="col-lg-3 col-md-6 mb-4">
                    <div className="health-tracker rounded-5">
                      <div className="tracker-header">
                        <i className="fas fa-bed" style={{color: 'var(--lavender-purple)'}}></i>
                        <h6>Sleep Hours</h6>
                      </div>
                      <div className="tracker-content">
                        <div className="progress mb-3">
                          <div 
                            className="progress-bar" 
                            style={{
                              width: `${(healthData.sleepHours / 8) * 100}%`,
                              backgroundColor: 'var(--lavender-purple)'
                            }}
                          ></div>
                        </div>
                        <div className="tracker-controls">
                          <button 
                            className="btn btn-sm"
                            style={{
                              borderColor: 'var(--lavender-purple)',
                              color: 'var(--lavender-purple)',
                              backgroundColor: 'transparent'
                            }}
                            onClick={() => updateHealthData('sleepHours', Math.max(0, healthData.sleepHours - 0.5))}
                          >
                            -
                          </button>
                          <span className="mx-3">{healthData.sleepHours}h</span>
                          <button 
                            className="btn btn-sm"
                            style={{
                              borderColor: 'var(--lavender-purple)',
                              color: 'var(--lavender-purple)',
                              backgroundColor: 'transparent'
                            }}
                            onClick={() => updateHealthData('sleepHours', Math.min(12, healthData.sleepHours + 0.5))}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Workout Tracker */}
                  <div className="col-lg-3 col-md-6 mb-4">
                    <div className="health-tracker rounded-5">
                      <div className="tracker-header">
                        <i className="fas fa-dumbbell" style={{color: 'var(--wellness-green)'}}></i>
                        <h6>Workout</h6>
                      </div>
                      <div className="tracker-content">
                        <div className="progress mb-3">
                          <div 
                            className="progress-bar" 
                            style={{
                              width: `${(healthData.workoutMinutes / 60) * 100}%`,
                              backgroundColor: 'var(--wellness-green)'
                            }}
                          ></div>
                        </div>
                        <div className="tracker-controls">
                          <button 
                            className="btn btn-sm"
                            style={{
                              borderColor: 'var(--wellness-green)',
                              color: 'var(--wellness-green)',
                              backgroundColor: 'transparent'
                            }}
                            onClick={() => updateHealthData('workoutMinutes', Math.max(0, healthData.workoutMinutes - 5))}
                          >
                            -
                          </button>
                          <span className="mx-3">{healthData.workoutMinutes}min</span>
                          <button 
                            className="btn btn-sm"
                            style={{
                              borderColor: 'var(--wellness-green)',
                              color: 'var(--wellness-green)',
                              backgroundColor: 'transparent'
                            }}
                            onClick={() => updateHealthData('workoutMinutes', Math.min(180, healthData.workoutMinutes + 5))}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Steps Tracker */}
                  <div className="col-lg-3 col-md-6 mb-4">
                    <div className="health-tracker rounded-5">
                      <div className="tracker-header">
                        <i className="fas fa-walking" style={{color: 'var(--soft-teal)'}}></i>
                        <h6>Steps</h6>
                      </div>
                      <div className="tracker-content">
                        <div className="progress mb-3">
                          <div 
                            className="progress-bar" 
                            style={{
                              width: `${(healthData.steps / 10000) * 100}%`,
                              backgroundColor: 'var(--soft-teal)'
                            }}
                          ></div>
                        </div>
                        <div className="tracker-controls">
                          <button 
                            className="btn btn-sm"
                            style={{
                              borderColor: 'var(--soft-teal)',
                              color: 'var(--soft-teal)',
                              backgroundColor: 'transparent'
                            }}
                            onClick={() => updateHealthData('steps', Math.max(0, healthData.steps - 500))}
                          >
                            -
                          </button>
                          <span className="mx-3">{healthData.steps.toLocaleString()}</span>
                          <button 
                            className="btn btn-sm"
                            style={{
                              borderColor: 'var(--soft-teal)',
                              color: 'var(--soft-teal)',
                              backgroundColor: 'transparent'
                            }}
                            onClick={() => updateHealthData('steps', Math.min(20000, healthData.steps + 500))}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Trends Chart */}
        <div className="row">
          <div className="col-12">
            <div className="card rounded-5">
              <div className="card-header p-3">
                <h5 className="card-title mb-0">Weekly Health Trends</h5>
              </div>
                             <div className="card-body">
                 <div className="chart-wrapper">
                   <Line data={weeklyTrendsData} options={chartOptions} />
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Homepage;
