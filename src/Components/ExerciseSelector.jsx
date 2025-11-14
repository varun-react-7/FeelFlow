import React, { useState, useEffect } from 'react'
import { getExercises, getPredefinedExercises } from '../lib/workouts'

const ExerciseSelector = ({ onAddExercise, planId }) => {
  const [showModal, setShowModal] = useState(false)
  const [exercises, setExercises] = useState([])
  const [filteredExercises, setFilteredExercises] = useState([])
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    muscleGroup: ''
  })
  const [selectedExercise, setSelectedExercise] = useState(null)
  const [exerciseData, setExerciseData] = useState({
    dayOfWeek: 1,
    orderInDay: 1,
    sets: 3,
    reps: 10,
    weight: null,
    durationSeconds: null,
    restSeconds: 60,
    notes: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadExercises()
  }, [])

  useEffect(() => {
    filterExercises()
  }, [exercises, filters])

  const loadExercises = async () => {
    setLoading(true)
    try {
      const predefinedExercises = getPredefinedExercises()
      setExercises(predefinedExercises)
    } catch (error) {
      console.error('Error loading exercises:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterExercises = () => {
    let filtered = exercises

    if (filters.category) {
      filtered = filtered.filter(exercise => exercise.category === filters.category)
    }
    if (filters.difficulty) {
      filtered = filtered.filter(exercise => exercise.difficulty === filters.difficulty)
    }
    if (filters.muscleGroup) {
      filtered = filtered.filter(exercise => 
        exercise.muscleGroups.some(group => 
          group.toLowerCase().includes(filters.muscleGroup.toLowerCase())
        )
      )
    }

    setFilteredExercises(filtered)
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleExerciseSelect = (exercise) => {
    setSelectedExercise(exercise)
  }

  const handleExerciseDataChange = (e) => {
    const { name, value } = e.target
    setExerciseData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAddExercise = () => {
    if (selectedExercise) {
      onAddExercise(selectedExercise.name, exerciseData)
      setShowModal(false)
      setSelectedExercise(null)
      setExerciseData({
        dayOfWeek: 1,
        orderInDay: 1,
        sets: 3,
        reps: 10,
        weight: null,
        durationSeconds: null,
        restSeconds: 60,
        notes: ''
      })
    }
  }

  const categories = [...new Set(exercises.map(ex => ex.category))]
  const difficulties = [...new Set(exercises.map(ex => ex.difficulty))]
  const muscleGroups = [...new Set(exercises.flatMap(ex => ex.muscleGroups))]

  return (
    <>
      <button
        className="btn btn-primary"
        onClick={() => setShowModal(true)}
      >
        + Add Exercise
      </button>

      {showModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-fullscreen w-100">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add Exercise to Plan</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="row g-4">
                  <div className="col-12 col-lg-6">
                    <h6>Select Exercise</h6>
                    
                    {/* Filters */}
                    <div className="mb-4">
                      <div className="row g-3">
                        <div className="col-12 col-md-4">
                          <label className="form-label">Category</label>
                          <select
                            className="form-select"
                            name="category"
                            value={filters.category}
                            onChange={handleFilterChange}
                          >
                            <option value="">All Categories</option>
                            {categories.map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>
                        <div className="col-12 col-md-4">
                          <label className="form-label">Difficulty</label>
                          <select
                            className="form-select"
                            name="difficulty"
                            value={filters.difficulty}
                            onChange={handleFilterChange}
                          >
                            <option value="">All Levels</option>
                            {difficulties.map(diff => (
                              <option key={diff} value={diff}>{diff}</option>
                            ))}
                          </select>
                        </div>
                        <div className="col-12 col-md-4">
                          <label className="form-label">Muscle Group</label>
                          <select
                            className="form-select"
                            name="muscleGroup"
                            value={filters.muscleGroup}
                            onChange={handleFilterChange}
                          >
                            <option value="">All Muscles</option>
                            {muscleGroups.map(muscle => (
                              <option key={muscle} value={muscle}>{muscle}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Exercise List */}
                    <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                      {loading ? (
                        <div className="text-center py-4">
                          <div className="spinner-border" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                        </div>
                      ) : (
                        <div className="list-group">
                          {filteredExercises.map((exercise, index) => (
                            <button
                              key={index}
                              className={`list-group-item list-group-item-action py-3 ${selectedExercise?.name === exercise.name ? 'active' : ''}`}
                              onClick={() => handleExerciseSelect(exercise)}
                            >
                              <div className="d-flex w-100 justify-content-between align-items-start">
                                <div className="flex-grow-1">
                                  <h6 className="mb-2">{exercise.name}</h6>
                                  <p className="mb-1 text-muted">{exercise.category}</p>
                                  <p className="mb-0">{exercise.muscleGroups.join(', ')}</p>
                                </div>
                                <span className={`badge fs-6 bg-${exercise.difficulty === 'Beginner' ? 'success' : exercise.difficulty === 'Intermediate' ? 'warning' : 'danger'}`}>
                                  {exercise.difficulty}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-12 col-lg-6">
                    <h6>Exercise Details</h6>
                    
                    {selectedExercise ? (
                      <div className="mb-4 p-3 bg-light rounded">
                        <h5 className="mb-2">{selectedExercise.name}</h5>
                        <p className="mb-1 text-muted">{selectedExercise.category}</p>
                        <p className="mb-1"><strong>Muscle Groups:</strong> {selectedExercise.muscleGroups.join(', ')}</p>
                        <p className="mb-0"><strong>Equipment:</strong> {selectedExercise.equipment}</p>
                      </div>
                    ) : (
                      <div className="mb-4 p-3 bg-light rounded text-center">
                        <p className="text-muted mb-0">Select an exercise to configure</p>
                      </div>
                    )}

                    <div className="row g-3">
                      <div className="col-12 col-sm-6">
                        <div className="mb-3">
                          <label className="form-label">Day of Week</label>
                          <input
                            type="number"
                            className="form-control"
                            name="dayOfWeek"
                            value={exerciseData.dayOfWeek}
                            onChange={handleExerciseDataChange}
                            min="1"
                            max="7"
                          />
                        </div>
                      </div>
                      <div className="col-12 col-sm-6">
                        <div className="mb-3">
                          <label className="form-label">Order in Day</label>
                          <input
                            type="number"
                            className="form-control"
                            name="orderInDay"
                            value={exerciseData.orderInDay}
                            onChange={handleExerciseDataChange}
                            min="1"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-12 col-sm-6">
                        <div className="mb-3">
                          <label className="form-label">Sets</label>
                          <input
                            type="number"
                            className="form-control"
                            name="sets"
                            value={exerciseData.sets}
                            onChange={handleExerciseDataChange}
                            min="1"
                          />
                        </div>
                      </div>
                      <div className="col-12 col-sm-6">
                        <div className="mb-3">
                          <label className="form-label">Reps</label>
                          <input
                            type="number"
                            className="form-control"
                            name="reps"
                            value={exerciseData.reps}
                            onChange={handleExerciseDataChange}
                            min="1"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-12 col-sm-6">
                        <div className="mb-3">
                          <label className="form-label">Weight (kg)</label>
                          <input
                            type="number"
                            className="form-control"
                            name="weight"
                            value={exerciseData.weight || ''}
                            onChange={handleExerciseDataChange}
                            min="0"
                            step="0.5"
                          />
                        </div>
                      </div>
                      <div className="col-12 col-sm-6">
                        <div className="mb-3">
                          <label className="form-label">Rest (seconds)</label>
                          <input
                            type="number"
                            className="form-control"
                            name="restSeconds"
                            value={exerciseData.restSeconds}
                            onChange={handleExerciseDataChange}
                            min="0"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Duration (seconds)</label>
                      <input
                        type="number"
                        className="form-control"
                        name="durationSeconds"
                        value={exerciseData.durationSeconds || ''}
                        onChange={handleExerciseDataChange}
                        min="0"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">Notes</label>
                      <textarea
                        className="form-control"
                        name="notes"
                        value={exerciseData.notes}
                        onChange={handleExerciseDataChange}
                        rows="3"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAddExercise}
                  disabled={!selectedExercise}
                >
                  Add Exercise
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ExerciseSelector
