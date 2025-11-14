import React, { useState } from 'react'
import { getPlanExercises, addExerciseToPlan, removeExerciseFromPlan } from '../lib/workouts'
import WorkoutPlanForm from './WorkoutPlanForm'
import ExerciseSelector from './ExerciseSelector'

const WorkoutPlans = ({ plans, onCreatePlan, onUpdatePlan, onDeletePlan, userId }) => {
  const [showForm, setShowForm] = useState(false)
  const [editingPlan, setEditingPlan] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [planExercises, setPlanExercises] = useState([])
  const [loading, setLoading] = useState(false)

  const handleCreatePlan = async (planData) => {
    try {
      await onCreatePlan(planData)
      setShowForm(false)
    } catch (error) {
      console.error('Error creating plan:', error)
    }
  }

  const handleEditPlan = (plan) => {
    setEditingPlan(plan)
    setShowForm(true)
  }

  const handleUpdatePlan = async (planData) => {
    try {
      await onUpdatePlan(editingPlan.id, planData)
      setShowForm(false)
      setEditingPlan(null)
    } catch (error) {
      console.error('Error updating plan:', error)
    }
  }

  const handleDeletePlan = async (planId) => {
    if (window.confirm('Are you sure you want to delete this workout plan?')) {
      try {
        await onDeletePlan(planId)
      } catch (error) {
        console.error('Error deleting plan:', error)
      }
    }
  }

  const handleViewPlan = async (plan) => {
    setSelectedPlan(plan)
    setLoading(true)
    try {
      const exercises = await getPlanExercises(plan.id)
      setPlanExercises(exercises)
    } catch (error) {
      console.error('Error loading plan exercises:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddExercise = async (exerciseId, exerciseData) => {
    try {
      await addExerciseToPlan(selectedPlan.id, exerciseId, exerciseData)
      // Refresh plan exercises
      const exercises = await getPlanExercises(selectedPlan.id)
      setPlanExercises(exercises)
    } catch (error) {
      console.error('Error adding exercise to plan:', error)
    }
  }

  const handleRemoveExercise = async (planExerciseId) => {
    try {
      await removeExerciseFromPlan(planExerciseId)
      // Refresh plan exercises
      const exercises = await getPlanExercises(selectedPlan.id)
      setPlanExercises(exercises)
    } catch (error) {
      console.error('Error removing exercise from plan:', error)
    }
  }

  const closePlanView = () => {
    setSelectedPlan(null)
    setPlanExercises([])
  }

  if (showForm) {
    return (
      <WorkoutPlanForm
        plan={editingPlan}
        onSubmit={editingPlan ? handleUpdatePlan : handleCreatePlan}
        onCancel={() => {
          setShowForm(false)
          setEditingPlan(null)
        }}
      />
    )
  }

  if (selectedPlan) {
    return (
      <div>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4>{selectedPlan.name}</h4>
          <button 
            className="btn btn-outline-secondary"
            onClick={closePlanView}
          >
            ← Back to Plans
          </button>
        </div>
        
        <div className="row">
          <div className="col-12">
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Plan Details</h5>
              </div>
              <div className="card-body">
                <p><strong>Description:</strong> {selectedPlan.description}</p>
                <p><strong>Difficulty:</strong> <span className={`badge bg-${selectedPlan.difficulty === 'Beginner' ? 'success' : selectedPlan.difficulty === 'Intermediate' ? 'warning' : 'danger'}`}>{selectedPlan.difficulty}</span></p>
                <p><strong>Duration:</strong> {selectedPlan.duration_weeks} weeks</p>
                <p><strong>Days per week:</strong> {selectedPlan.days_per_week}</p>
                <p><strong>Status:</strong> <span className={`badge bg-${selectedPlan.is_active ? 'success' : 'secondary'}`}>{selectedPlan.is_active ? 'Active' : 'Inactive'}</span></p>
              </div>
            </div>

            <div className="card mb-4 h-100">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Exercises</h5>
                <ExerciseSelector
                  onAddExercise={handleAddExercise}
                  planId={selectedPlan.id}
                />
              </div>
              <div className="card-body">
                {loading ? (
                  <div className="text-center">
                    <div className="spinner-border" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : planExercises.length === 0 ? (
                  <p className="text-muted">No exercises added to this plan yet.</p>
                ) : (
                  <div className="row">
                    {planExercises.map((planExercise, index) => (
                      <div key={planExercise.id} className="col-md-6 mb-3">
                        <div className="card">
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start">
                              <div>
                                <h6 className="card-title">{planExercise.exercises.name}</h6>
                                <p className="card-text small text-muted">
                                  {planExercise.exercises.category} • Day {planExercise.day_of_week}
                                </p>
                                <div className="small">
                                  <span className="badge bg-primary me-1">{planExercise.sets} sets</span>
                                  {planExercise.reps && <span className="badge bg-info me-1">{planExercise.reps} reps</span>}
                                  {planExercise.weight && <span className="badge bg-warning me-1">{planExercise.weight}kg</span>}
                                  {planExercise.duration_seconds && <span className="badge bg-success me-1">{Math.floor(planExercise.duration_seconds / 60)}min</span>}
                                </div>
                              </div>
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleRemoveExercise(planExercise.id)}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Quick Actions</h5>
              </div>
              <div className="card-body">
                <div className="row g-2">
                  <div className="col-12 col-sm-6">
                    <button
                      className="btn btn-primary w-100"
                      onClick={() => handleEditPlan(selectedPlan)}
                    >
                      Edit Plan
                    </button>
                  </div>
                  <div className="col-12 col-sm-6">
                    <button
                      className="btn btn-danger w-100"
                      onClick={() => handleDeletePlan(selectedPlan.id)}
                    >
                      Delete Plan
                    </button>
                  </div>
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
        <h4>Workout Plans</h4>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(true)}
        >
          + Create New Plan
        </button>
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-5">
          <div className="mb-4">
            <i className="fas fa-dumbbell fa-3x text-muted"></i>
          </div>
          <h5 className="text-muted">No workout plans yet</h5>
          <p className="text-muted">Create your first workout plan to get started!</p>
          <button
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            Create Your First Plan
          </button>
        </div>
      ) : (
        <div className="row">
          {plans.map(plan => (
            <div key={plan.id} className="col-md-6 col-lg-4 mb-4">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title text-primary">{plan.name}</h5>
                  <p className="card-text text-muted">{plan.description}</p>
                  <div className="mb-3">
                    <span className={`badge bg-${plan.difficulty === 'Beginner' ? 'success' : plan.difficulty === 'Intermediate' ? 'warning' : 'danger'} me-2`}>
                      {plan.difficulty}
                    </span>
                    <span className={`badge bg-${plan.is_active ? 'success' : 'secondary'}`}>
                      {plan.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="small text-muted mb-3">
                    <div>Duration: {plan.duration_weeks} weeks</div>
                    <div>Days per week: {plan.days_per_week}</div>
                  </div>
                </div>
                <div className="card-footer">
                  <div className="btn-group w-100" role="group">
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => handleViewPlan(plan)}
                    >
                      View
                    </button>
                    <button
                      className="btn btn-outline-secondary"
                      onClick={() => handleEditPlan(plan)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-outline-danger"
                      onClick={() => handleDeletePlan(plan.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default WorkoutPlans
