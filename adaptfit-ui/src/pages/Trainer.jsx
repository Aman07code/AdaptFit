import { useState, useEffect, useRef, useCallback } from 'react'
import { Zap, Clock, Flame, Loader, AlertTriangle, Target, X, Play, Pause, Award, ClipboardList, CheckCircle2, SkipForward, Timer } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import ExerciseAnimator from '../components/ExerciseAnimator'

const API = import.meta.env.VITE_API_URL || localStorage.getItem('adaptfit_url') || 'http://localhost:8080'
const MIN_WORKOUT_SECONDS = 60
const MIN_GENERATED_DURATION_RATIO = 0.3
const MIN_COMPLETED_EXERCISES = 1
const GOALS = ['FAT_LOSS', 'MUSCLE_GAIN', 'ENDURANCE', 'FLEXIBILITY', 'GENERAL_FITNESS']
const EQUIPMENT = ['NONE', 'DUMBBELLS', 'JUMP_ROPE', 'RESISTANCE_BAND', 'KETTLEBELL']
const MUSCLE_GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Full Body', 'Cardio']

const LevelBtn = ({ label, active, onClick }) => (
  <button onClick={onClick}
    className={`px-4 py-2 min-h-[44px] rounded-xl text-sm font-medium transition-all duration-200 ${
      active 
        ? 'theme-gradient-primary-bg text-black font-semibold shadow-lg shadow-[var(--theme-primary)]/10' 
        : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'
    }`}
  >
    {label}
  </button>
)

const playVictorySound = () => {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    const ctx = new AudioContextClass()

    const notes = [
      { note: 'C4', freq: 261.63, delay: 0.0 },
      { note: 'E4', freq: 329.63, delay: 0.15 },
      { note: 'G4', freq: 392.00, delay: 0.30 },
      { note: 'C5', freq: 523.25, delay: 0.45 },
    ]

    const destination = ctx.destination

    notes.forEach(({ freq, delay }) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      // Set oscillator type: a triangle oscillator gives a smooth marimba/bell chime like sound
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay)

      // Apply ADSR (Attack, Decay, Sustain, Release) envelope
      const now = ctx.currentTime + delay
      gain.gain.setValueAtTime(0, now)
      // Attack: quick ramp up to full volume
      gain.gain.linearRampToValueAtTime(0.25, now + 0.04)
      // Decay / Release: slow decay to 0
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2)

      osc.connect(gain)
      gain.connect(destination)

      osc.start(now)
      osc.stop(now + 1.5)
    })
  } catch (e) {
    console.warn("Web Audio API not supported or user gesture needed", e)
  }
}

function ConfettiParticles() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrameId

    // Set canvas sizing
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const colors = [
      '#f59e0b', // gold/yellow
      '#10b981', // green
      '#3b82f6', // blue
      '#ec4899', // pink
      '#8b5cf6', // purple
      '#f43f5e', // rose
      '#06b6d4', // cyan
    ]

    // Create particles
    const particleCount = 150
    const particles = []

    for (let i = 0; i < particleCount; i++) {
      const isLeft = i % 2 === 0
      particles.push({
        x: isLeft ? 0 : canvas.width,
        y: canvas.height,
        radius: Math.random() * 5 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        // Shoot towards the center and up
        vx: isLeft ? (Math.random() * 12 + 6) : -(Math.random() * 12 + 6),
        vy: -(Math.random() * 15 + 10),
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        opacity: 1,
        gravity: 0.3,
        decay: 0.985,
        width: Math.random() * 8 + 4,
        height: Math.random() * 12 + 6,
      })
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      let active = false

      particles.forEach((p) => {
        if (p.opacity <= 0) return
        active = true

        // Update physics
        p.vx *= p.decay
        p.vy += p.gravity
        p.vy *= p.decay
        p.x += p.vx
        p.y += p.vy
        p.rotation += p.rotationSpeed
        p.opacity -= 0.006 // gradual fade

        // Draw particle (rotating rectangle)
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rotation * Math.PI) / 180)
        ctx.globalAlpha = Math.max(0, p.opacity)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height)
        ctx.restore()
      })

      if (active) {
        animationFrameId = requestAnimationFrame(render)
      }
    }

    render()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0 animate-fade-in"
      style={{ width: '100%', height: '100%' }}
    />
  )
}

export default function Trainer() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('adaptfit_user') || '{"id":1,"name":"User"}')

  // Recommendation Settings
  const [energy, setEnergy] = useState('HIGH')
  const [recovery, setRecovery] = useState('HIGH')
  const [goal, setGoal] = useState('MUSCLE_GAIN')
  const [equipment, setEquipment] = useState(['NONE', 'DUMBBELLS'])
  const [time, setTime] = useState(35)
  const [injuries, setInjuries] = useState([])
  const [targetMuscles, setTargetMuscles] = useState([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  // Active Workout Mode States
  const [activeWorkout, setActiveWorkout] = useState(false)
  const [sessionStartTime, setSessionStartTime] = useState(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [timerPaused, setTimerPaused] = useState(false)
  const [completedExercises, setCompletedExercises] = useState([])
  const [skippedExercises, setSkippedExercises] = useState([])
  const [workoutFeedback, setWorkoutFeedback] = useState('')
  const [workoutNotes, setWorkoutNotes] = useState('')
  const [actualDuration, setActualDuration] = useState(1)
  const [loggingProgress, setLoggingProgress] = useState(false)
  const [celebration, setCelebration] = useState(false)
  const [showEarlyFinishConfirm, setShowEarlyFinishConfirm] = useState(false)
  const [restSecondsRemaining, setRestSecondsRemaining] = useState(0)

  const accumulatedMsRef = useRef(0)
  const lastResumedAtRef = useRef(null)
  const durationManuallyEditedRef = useRef(false)

  const computeActiveElapsedSeconds = useCallback(() => {
    const runningMs = !timerPaused && lastResumedAtRef.current
      ? Math.max(0, Date.now() - lastResumedAtRef.current)
      : 0
    return Math.floor((accumulatedMsRef.current + runningMs) / 1000)
  }, [timerPaused])

  // Timer interval loop backed by Date.now() timestamps
  useEffect(() => {
    if (!activeWorkout || timerPaused) return
    const interval = setInterval(() => {
      const nextSeconds = computeActiveElapsedSeconds()
      setElapsedSeconds(nextSeconds)
      if (!durationManuallyEditedRef.current) {
        setActualDuration(Math.max(1, Math.round(nextSeconds / 60)))
      }
    }, 250)
    return () => clearInterval(interval)
  }, [activeWorkout, timerPaused, computeActiveElapsedSeconds])

  const hasRestTimer = restSecondsRemaining > 0
  useEffect(() => {
    if (!activeWorkout || timerPaused || !hasRestTimer) return
    const interval = setInterval(() => {
      setRestSecondsRemaining(prev => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(interval)
  }, [activeWorkout, timerPaused, hasRestTimer])

  const toggleEquipment = (e) => setEquipment(prev =>
    prev.includes(e) ? prev.filter(x => x !== e) : [...prev, e])

  const toggleInjury = (muscle) => {
    setInjuries(prev => prev.includes(muscle) ? prev.filter(x => x !== muscle) : [...prev, muscle])
    setTargetMuscles(prev => prev.filter(x => x !== muscle))
  }

  const toggleTarget = (muscle) => {
    setTargetMuscles(prev => prev.includes(muscle) ? prev.filter(x => x !== muscle) : [...prev, muscle])
    setInjuries(prev => prev.filter(x => x !== muscle))
  }

  const generate = async () => {
    setLoading(true); setError(''); setResult(null)
    try {
      const token = localStorage.getItem('adaptfit_token')
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 25000)

      const res = await fetch(`${API}/api/recommendations/workouts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        signal: controller.signal,
        body: JSON.stringify({
          energyLevel: energy,
          recoveryLevel: recovery,
          goal,
          availableEquipment: equipment,
          availableTimeMinutes: time,
          injuredMuscleGroups: injuries,
          targetMuscleGroups: targetMuscles
        })
      })
      clearTimeout(timeoutId)
      const data = await res.json()
      if (data.message) setError(data.message)
      else setResult(data)
    } catch (e) {
      const isTimeout = e.name === 'AbortError'
      setError(isTimeout
        ? '⏳ Connection timed out. The Render backend server or Aiven database is sleeping. Please ensure your Aiven database is running at console.aiven.io and try again!'
        : 'Could not connect to backend. Make sure it is running.'
      )
    }
    setLoading(false)
  }

  const getMuscleStatus = (muscle) => {
    if (injuries.includes(muscle)) return 'injured'
    if (targetMuscles.includes(muscle)) return 'target'
    return 'none'
  }

  const startWorkout = () => {
    const now = Date.now()
    setSessionStartTime(now)
    accumulatedMsRef.current = 0
    lastResumedAtRef.current = now
    durationManuallyEditedRef.current = false
    setActiveWorkout(true)
    setElapsedSeconds(0)
    setTimerPaused(false)
    setCompletedExercises([])
    setSkippedExercises([])
    setWorkoutFeedback('')
    setWorkoutNotes('')
    setActualDuration(1)
    setError('')
    setShowEarlyFinishConfirm(false)
    setRestSecondsRemaining(0)
  }

  const toggleTimerPause = () => {
    if (timerPaused) {
      lastResumedAtRef.current = Date.now()
      setTimerPaused(false)
    } else {
      if (lastResumedAtRef.current) {
        accumulatedMsRef.current += Math.max(0, Date.now() - lastResumedAtRef.current)
        lastResumedAtRef.current = null
      }
      setElapsedSeconds(Math.floor(accumulatedMsRef.current / 1000))
      setTimerPaused(true)
    }
  }

  const toggleExerciseComplete = (id) => {
    if (skippedExercises.includes(id)) {
      setSkippedExercises(prev => prev.filter(x => x !== id))
      setRestSecondsRemaining(0)
      return
    }
    const alreadyCompleted = completedExercises.includes(id)
    const nextCompleted = alreadyCompleted
      ? completedExercises.filter(x => x !== id)
      : [...completedExercises, id]
    setCompletedExercises(nextCompleted)

    if (!alreadyCompleted) {
      const hasNextRemaining = (result?.exercises || []).some(
        ex => !nextCompleted.includes(ex.id) && !skippedExercises.includes(ex.id)
      )
      setRestSecondsRemaining(hasNextRemaining ? 15 : 0)
    }
  }

  const skipCurrentExercise = () => {
    if (!currentActiveExerciseId) return
    setCompletedExercises(prev => prev.filter(x => x !== currentActiveExerciseId))
    setSkippedExercises(prev =>
      prev.includes(currentActiveExerciseId) ? prev : [...prev, currentActiveExerciseId]
    )
    setRestSecondsRemaining(0)
  }

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const logWorkout = async (submittedDurationSeconds = computeActiveElapsedSeconds()) => {
    setLoggingProgress(true)
    setError('')
    try {
      const token = localStorage.getItem('adaptfit_token')
      const safeMinutes = Math.min(
        240,
        Math.max(1, Number(actualDuration) || Math.round(submittedDurationSeconds / 60) || 1)
      )
      const skippedExerciseList = (result.exercises || [])
        .filter(ex => skippedExercises.includes(ex.id))
        .map(ex => ex.name)
      const res = await fetch(`${API}/api/workout-history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          userId: user.id,
          workoutName: result.recommendationName,
          goal: result.goal,
          workoutType: result.workoutType,
          exerciseIds: result.exercises.map(ex => ex.id),
          actualDurationMinutes: safeMinutes,
          durationSeconds: submittedDurationSeconds,
          completedExercises: totalCompletedCount,
          completedSets: totalCompletedCount,
          skippedExercises: skippedExerciseList.length,
          skippedExerciseNames: skippedExerciseList,
          anyExerciseSkipped: skippedExerciseList.length > 0,
          energyLevel: energy,
          recoveryLevel: recovery,
          performedAt: new Date().toISOString().slice(0, 19),
          feedback: workoutFeedback,
          notes: workoutNotes
        })
      })

      if (res.status === 201 || res.status === 200) {
        setCelebration(true)
        playVictorySound()
      } else {
        let errorMessage = 'Could not save workout log.'
        try {
          const err = await res.json()
          if (err?.validationErrors && Object.keys(err.validationErrors).length > 0) {
            errorMessage = Object.values(err.validationErrors)[0]
          } else if (err?.message) {
            errorMessage = err.message
          }
        } catch {
          // Keep default error message if body is not valid JSON
        }
        setError(errorMessage)
      }
    } catch {
      setError('Connection to backend failed. Log was not saved.')
    }
    setLoggingProgress(false)
  }

  const handleFinishClick = () => {
    const currentElapsed = computeActiveElapsedSeconds()
    setElapsedSeconds(currentElapsed)

    if (totalCompletedCount < MIN_COMPLETED_EXERCISES || currentElapsed < requiredWorkoutSeconds) {
      return
    }

    if (totalCompletedCount < totalExercises) {
      setShowEarlyFinishConfirm(true)
      return
    }

    logWorkout(currentElapsed)
  }

  const cancelWorkout = () => {
    if (confirm('Cancel this active workout? Timer and progress will be lost.')) {
      setActiveWorkout(false)
      setSessionStartTime(null)
      accumulatedMsRef.current = 0
      lastResumedAtRef.current = null
      durationManuallyEditedRef.current = false
      setElapsedSeconds(0)
      setCompletedExercises([])
      setSkippedExercises([])
      setShowEarlyFinishConfirm(false)
      setRestSecondsRemaining(0)
      setError('')
    }
  }

  // Active workout checklist details
  const totalExercises = result?.exercises?.length || 0
  const totalCompletedCount = completedExercises.length
  const totalSkippedCount = skippedExercises.length
  const anyExerciseSkipped = totalSkippedCount > 0
  const skippedExerciseNames = result?.exercises
    ?.filter(ex => skippedExercises.includes(ex.id))
    ?.map(ex => ex.name) || []
  const generatedDurationMinutes = result?.estimatedDurationMinutes || result?.availableTimeMinutes || time || 1
  const requiredWorkoutSeconds = Math.max(
    MIN_WORKOUT_SECONDS,
    Math.ceil(generatedDurationMinutes * 60 * MIN_GENERATED_DURATION_RATIO)
  )
  const hasCompletedExercise = totalCompletedCount >= MIN_COMPLETED_EXERCISES
  const hasMinDuration = elapsedSeconds >= requiredWorkoutSeconds
  const canFinishWorkout = hasCompletedExercise && hasMinDuration
  const remainingSeconds = Math.max(0, requiredWorkoutSeconds - elapsedSeconds)
  const progressPercent = totalExercises > 0 ? Math.round((totalCompletedCount / totalExercises) * 100) : 0
  const estimatedCaloriesBurned = result?.exercises
    ?.filter(ex => completedExercises.includes(ex.id))
    ?.reduce((sum, ex) => sum + (ex.caloriesEstimate || 0), 0) || 0

  // Identify next active exercise (neither completed nor skipped)
  const currentActiveExercise = result?.exercises?.find(
    ex => !completedExercises.includes(ex.id) && !skippedExercises.includes(ex.id)
  )
  const currentActiveExerciseId = currentActiveExercise?.id
  const isResting = restSecondsRemaining > 0 && Boolean(currentActiveExercise)

  // Active Workout Mode UI Cockpit
  if (activeWorkout) {
    return (
      <div className="p-4 sm:p-6 md:p-8 page-enter relative min-h-screen overflow-x-hidden">
        {/* Victory Celebration Modal */}
        {celebration && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 page-enter">
            <ConfettiParticles />
            <div className="bg-theme-surface border border-white/10 rounded-3xl p-5 sm:p-8 max-w-md w-full max-h-[90vh] overflow-y-auto text-center glow-card flex flex-col items-center relative z-10 animate-scale-up">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-yellow-500/10 flex items-center justify-center mb-5 sm:mb-6 border border-yellow-500/20 float">
                <Award size={38} className="text-yellow-400" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Workout Crushed! 🎉</h2>
              <p className="text-white/40 text-sm mb-6">Fantastic job, {user.name}! Your activity details have been securely logged to your history profile.</p>

              <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full mb-6 sm:mb-8">
                <div className="bg-white/2 border border-white/5 rounded-2xl p-3 sm:p-4">
                  <Clock size={18} style={{ color: 'var(--theme-primary)' }} className="mx-auto mb-2" />
                  <p className="font-semibold text-base sm:text-lg text-white">{actualDuration}m</p>
                  <p className="text-[10px] text-white/30 uppercase tracking-wider">Minutes</p>
                </div>
                <div className="bg-white/2 border border-white/5 rounded-2xl p-3 sm:p-4">
                  <CheckCircle2 size={18} style={{ color: 'var(--theme-secondary)' }} className="mx-auto mb-2" />
                  <p className="font-semibold text-base sm:text-lg text-white">{totalCompletedCount}</p>
                  <p className="text-[10px] text-white/30 uppercase tracking-wider">Exercises</p>
                </div>
                <div className="bg-white/2 border border-white/5 rounded-2xl p-3 sm:p-4">
                  <Flame size={18} className="text-orange-400 mx-auto mb-2" />
                  <p className="font-semibold text-base sm:text-lg text-white">{estimatedCaloriesBurned}</p>
                  <p className="text-[10px] text-white/30 uppercase tracking-wider">Calories</p>
                </div>
              </div>

              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500/10 border border-orange-500/20 mb-4">
                <span className="text-orange-400 text-sm font-semibold">Streak maintained! 🔥</span>
              </div>

              {anyExerciseSkipped && (
                <p className="text-xs text-amber-300/80 mb-4">
                  Skipped exercises tracked: {totalSkippedCount} ({skippedExerciseNames.join(', ')})
                </p>
              )}

              <button 
                onClick={() => {
                  setCelebration(false)
                  setActiveWorkout(false)
                  setSessionStartTime(null)
                  accumulatedMsRef.current = 0
                  lastResumedAtRef.current = null
                  durationManuallyEditedRef.current = false
                  setSkippedExercises([])
                  setResult(null)
                  navigate('/')
                }}
                className="w-full min-h-[44px] theme-gradient-primary-bg text-black font-bold py-3.5 rounded-2xl transition-all duration-200 shadow-lg shadow-[var(--theme-primary)]/10 hover:opacity-90 text-sm"
              >
                Awesome, back to Dashboard!
              </button>
            </div>
          </div>
        )}

        {/* Early Finish Confirmation Dialog */}
        {showEarlyFinishConfirm && (
          <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 page-enter"
            role="dialog"
            aria-modal="true"
            aria-labelledby="early-finish-title"
          >
            <div className="bg-theme-surface border border-white/10 rounded-3xl p-5 sm:p-6 max-w-md w-full max-h-[90vh] overflow-y-auto glow-card space-y-5">
              <div className="flex items-start gap-3">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 border"
                  style={{
                    backgroundColor: 'rgba(var(--theme-primary-rgb), 0.1)',
                    borderColor: 'rgba(var(--theme-primary-rgb), 0.2)',
                    color: 'var(--theme-primary)',
                  }}
                >
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <h3 id="early-finish-title" className="text-lg font-bold text-white">
                    Finish Workout Early?
                  </h3>
                  <p className="text-sm text-white/60 mt-1">
                    You&apos;ve only completed {totalCompletedCount} of {totalExercises} exercises
                    {anyExerciseSkipped ? ` (${totalSkippedCount} skipped)` : ''}. Are you sure you want to finish early?
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowEarlyFinishConfirm(false)}
                  className="flex-1 min-h-[44px] bg-white/5 hover:bg-white/10 text-white font-semibold py-3 rounded-xl transition-all duration-200 border border-white/10 text-sm"
                >
                  Keep Training
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEarlyFinishConfirm(false)
                    logWorkout(computeActiveElapsedSeconds())
                  }}
                  className="flex-1 min-h-[44px] theme-gradient-primary-bg text-black font-semibold py-3 rounded-xl transition-all duration-200 hover:opacity-90 text-sm"
                >
                  Finish Early
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8 border-b border-white/5 pb-5 sm:pb-6">
          <div className="min-w-0 flex-1">
            <p className="text-theme-primary text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-1 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-theme-primary animate-ping" />
              Active workout session
            </p>
            <h1 className="text-[clamp(1.25rem,3.5vw,1.5rem)] md:text-2xl font-bold text-white break-words sm:truncate sm:max-w-md">{result.recommendationName}</h1>
          </div>
          <button 
            onClick={cancelWorkout}
            className="w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-1.5 bg-red-500/5 hover:bg-red-500/10 text-red-400 border border-red-500/10 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex-shrink-0"
          >
            <X size={15} /> Cancel session
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls Panel */}
          <div className="space-y-4 lg:col-span-1">
            {/* Session Timer Card */}
            <div className="bg-theme-surface border border-white/5 rounded-2xl p-4 sm:p-6 glow-card flex flex-col items-center">
              <p className="text-xs text-white/30 uppercase tracking-wider mb-1">Elapsed time</p>
              {sessionStartTime && (
                <p className="text-[11px] text-white/25 mb-2 text-center">
                  Started at {new Date(sessionStartTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Min target {formatTimer(requiredWorkoutSeconds)}
                </p>
              )}
              <p className="text-[clamp(2.25rem,10vw,3rem)] sm:text-5xl font-mono font-bold text-white tracking-widest mb-6 transition-all duration-200 tabular-nums" style={{ color: timerPaused ? 'rgba(255,255,255,0.3)' : 'var(--theme-primary)' }}>
                {formatTimer(elapsedSeconds)}
              </p>
              <div className="flex gap-3 w-full">
                <button 
                  onClick={toggleTimerPause}
                  className="flex-1 min-h-[44px] flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white font-semibold py-3 rounded-xl transition-all duration-200 border border-white/5"
                >
                  {timerPaused ? <Play size={16} className="text-theme-primary" /> : <Pause size={16} />}
                  {timerPaused ? 'Resume' : 'Pause'}
                </button>
              </div>
            </div>

            {/* Session Progress Card */}
            <div className="bg-theme-surface border border-white/5 rounded-2xl p-4 sm:p-6 glow-card">
              <p className="text-xs text-white/30 uppercase tracking-wider mb-3">Session Progress</p>
              <div className="flex items-end justify-between mb-1.5">
                <span className="text-sm font-semibold text-white">{progressPercent}% done</span>
                <span className="text-xs text-white/40">{totalCompletedCount} of {totalExercises} exercises</span>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden mb-4">
                <div className="h-full bg-theme-primary rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
              </div>

              <div className="flex items-center gap-3 bg-white/2 border border-white/5 rounded-xl p-3">
                <Flame size={16} className="text-orange-400" />
                <div>
                  <p className="text-xs text-white/30">Est. Calories Burned</p>
                  <p className="text-sm font-bold text-white">{estimatedCaloriesBurned} kcal</p>
                </div>
              </div>

              {anyExerciseSkipped && (
                <div className="mt-3 rounded-xl p-3 border border-amber-500/20 bg-amber-500/5 text-xs">
                  <p className="text-amber-300 font-medium">
                    Skipped ({totalSkippedCount}): {skippedExerciseNames.join(', ')}
                  </p>
                </div>
              )}
            </div>

            {/* Logger / Form Card */}
            <div className="bg-theme-surface border border-white/5 rounded-2xl p-4 sm:p-6 glow-card space-y-4">
              <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                <ClipboardList size={16} style={{ color: 'var(--theme-primary)' }} />
                <h3 className="font-semibold text-sm text-white">Log Actual Metrics</h3>
              </div>
              <div>
                <p className="text-xs text-white/40 mb-1">Actual Duration (minutes)</p>
                <input 
                  type="number" 
                  value={actualDuration}
                  onChange={e => {
                    durationManuallyEditedRef.current = true
                    setActualDuration(Number(e.target.value))
                  }}
                  min="1" max="240"
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 text-sm outline-none text-white focus:border-white/20"
                />
              </div>
              <div>
                <p className="text-xs text-white/40 mb-1">Feedback / Performance Review</p>
                <textarea 
                  value={workoutFeedback}
                  onChange={e => setWorkoutFeedback(e.target.value)}
                  placeholder="How did you feel? Was it too heavy or light?"
                  rows={2}
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-3 py-2 text-sm outline-none text-white focus:border-white/20 resize-none placeholder-white/10"
                />
              </div>
              <div>
                <p className="text-xs text-white/40 mb-1">Training Notes</p>
                <textarea 
                  value={workoutNotes}
                  onChange={e => setWorkoutNotes(e.target.value)}
                  placeholder="e.g. Increase dumbbells to 15kg next week."
                  rows={2}
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-3 py-2 text-sm outline-none text-white focus:border-white/20 resize-none placeholder-white/10"
                />
              </div>

              <button 
                type="button"
                onClick={handleFinishClick} 
                disabled={loggingProgress || !canFinishWorkout}
                title={!canFinishWorkout ? `Complete at least 1 exercise and train for at least 30% of the generated workout (${formatTimer(requiredWorkoutSeconds)}) to finish` : undefined}
                className={`w-full min-h-[48px] theme-gradient-primary-bg text-black font-semibold py-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 mt-2 text-sm ${
                  canFinishWorkout && !loggingProgress
                    ? 'pulse-glow shimmer hover:opacity-90 cursor-pointer'
                    : 'opacity-40 cursor-not-allowed'
                }`}
              >
                {loggingProgress ? <Loader size={16} className="animate-spin" /> : '🏁 Finish & Log Workout'}
              </button>
              {!canFinishWorkout && (
                <div
                  role="status"
                  className="rounded-xl p-3 text-xs space-y-1.5 border"
                  style={{
                    backgroundColor: 'rgba(var(--theme-primary-rgb), 0.04)',
                    borderColor: 'var(--theme-border)',
                  }}
                >
                  <p className="text-white/60 font-medium">
                    Complete at least 1 exercise and train for at least 30% of the {generatedDurationMinutes}m workout ({formatTimer(requiredWorkoutSeconds)}) to finish.
                  </p>
                  <div className="flex flex-col gap-1 text-[11px]">
                    <span className={hasCompletedExercise ? 'text-green-400' : 'text-white/40'}>
                      {hasCompletedExercise ? '✓' : '○'} Exercises completed: {totalCompletedCount} (need at least {MIN_COMPLETED_EXERCISES})
                    </span>
                    <span className={hasMinDuration ? 'text-green-400' : 'text-white/40'}>
                      {hasMinDuration ? '✓' : '○'} Active time: {formatTimer(elapsedSeconds)} / {formatTimer(requiredWorkoutSeconds)}
                      {!hasMinDuration && ` (${remainingSeconds}s remaining)`}
                    </span>
                  </div>
                </div>
              )}
              {error && (
                <div role="alert" className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-center gap-2 text-red-400 text-xs">
                  <AlertTriangle size={14} className="flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Exercise List Column */}
          <div className="lg:col-span-2 space-y-4 min-w-0">
            {/* Active Exercise Spotlight + Biomechanical Animation Card */}
            {currentActiveExercise && (
              <div
                className="bg-theme-surface rounded-2xl p-4 sm:p-5 border glow-card"
                style={{
                  borderColor: isResting ? 'var(--theme-secondary)' : 'var(--theme-primary)',
                  boxShadow: 'var(--theme-glow-hover)',
                }}
              >
                <div className="flex flex-col md:flex-row gap-4 sm:gap-5 items-stretch md:items-center">
                  {/* Animation Panel: full-width above controls on mobile (<768px), side-by-side on desktop */}
                  <div className="w-full md:w-[260px] lg:w-[280px] flex-shrink-0">
                    <ExerciseAnimator
                      exerciseName={currentActiveExercise.name}
                      category={currentActiveExercise.workoutType}
                      equipment={currentActiveExercise.equipment}
                      intensity={currentActiveExercise.intensity}
                      isResting={isResting}
                      isPaused={timerPaused}
                    />
                  </div>

                  {/* Active Exercise Controls & Guidance */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center flex-wrap gap-2 mb-2">
                        <span
                          className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
                          style={{
                            backgroundColor: isResting
                              ? 'rgba(var(--theme-secondary-rgb), 0.14)'
                              : 'rgba(var(--theme-primary-rgb), 0.14)',
                            color: isResting ? 'var(--theme-secondary)' : 'var(--theme-primary)',
                          }}
                        >
                          {isResting ? `Rest Countdown · ${restSecondsRemaining}s` : 'Active Exercise'}
                        </span>
                        <span className="text-xs text-white/40">
                          {currentActiveExercise.muscleGroup} · {currentActiveExercise.equipment}
                        </span>
                      </div>

                      <h2 className="text-lg sm:text-xl font-bold text-white break-words">
                        {isResting ? `Up next: ${currentActiveExercise.name}` : currentActiveExercise.name}
                      </h2>

                      <p className="text-xs text-white/40 mt-1">
                        {currentActiveExercise.durationMinutes} min · {currentActiveExercise.caloriesEstimate} cal · {currentActiveExercise.intensity}
                      </p>

                      {currentActiveExercise.description && (
                        <p className="text-xs text-white/50 mt-2.5 leading-relaxed">
                          {currentActiveExercise.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-1">
                      {isResting ? (
                        <button
                          type="button"
                          onClick={() => setRestSecondsRemaining(0)}
                          className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold text-black theme-gradient-primary-bg hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                        >
                          <Play size={14} /> Skip Rest & Start Next
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => toggleExerciseComplete(currentActiveExercise.id)}
                            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold text-black theme-gradient-primary-bg hover:opacity-90 transition-all flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 size={15} /> Complete Exercise
                          </button>
                          <button
                            type="button"
                            onClick={() => setRestSecondsRemaining(15)}
                            className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-white/10 bg-white/5 hover:bg-white/10 text-white/80 transition-all flex items-center justify-center gap-1.5"
                          >
                            <Timer size={14} style={{ color: 'var(--theme-secondary)' }} /> Rest 15s
                          </button>
                          <button
                            type="button"
                            onClick={skipCurrentExercise}
                            className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-amber-500/20 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 transition-all flex items-center justify-center gap-1.5"
                          >
                            <SkipForward size={14} /> Skip
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-1 px-1">
              <p className="text-xs text-white/40 uppercase tracking-wider">Exercise Checklist</p>
              <button
                type="button"
                onClick={skipCurrentExercise}
                disabled={!currentActiveExercise}
                className="w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 border border-amber-500/20 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 disabled:cursor-not-allowed max-w-full"
              >
                <SkipForward size={14} className="flex-shrink-0" />
                <span className="truncate">{currentActiveExercise ? `Skip: ${currentActiveExercise.name}` : 'All exercises reviewed'}</span>
              </button>
            </div>
            {result.exercises?.map((ex, i) => {
              const isCompleted = completedExercises.includes(ex.id)
              const isSkipped = skippedExercises.includes(ex.id)
              const isActive = ex.id === currentActiveExerciseId

              return (
                <div 
                  key={ex.id}
                  onClick={() => toggleExerciseComplete(ex.id)}
                  className="glow-card shimmer rounded-2xl p-4 sm:p-5 flex items-start sm:items-center gap-3 sm:gap-4 cursor-pointer transition-all duration-300 min-h-[44px]"
                  style={{
                    opacity: isCompleted ? 0.35 : isSkipped ? 0.55 : 1,
                    borderColor: isCompleted 
                      ? 'rgba(255,255,255,0.05)' 
                      : isSkipped
                        ? 'rgba(245, 158, 11, 0.3)'
                        : isActive 
                          ? 'var(--theme-primary)' 
                          : 'var(--theme-border)',
                    boxShadow: isActive ? 'var(--theme-glow-hover)' : 'var(--theme-glow)'
                  }}
                >
                  <div 
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-semibold transition-all duration-300 flex-shrink-0"
                    style={{
                      backgroundColor: isCompleted
                        ? 'rgba(255,255,255,0.05)'
                        : isSkipped
                          ? 'rgba(245, 158, 11, 0.12)'
                          : 'rgba(var(--theme-primary-rgb), 0.1)',
                      color: isCompleted
                        ? 'rgba(255,255,255,0.2)'
                        : isSkipped
                          ? '#fcd34d'
                          : 'var(--theme-primary)',
                      border: isCompleted
                        ? '1px solid rgba(255,255,255,0.1)'
                        : isSkipped
                          ? '1px solid rgba(245, 158, 11, 0.25)'
                          : '1px solid rgba(var(--theme-primary-rgb), 0.2)'
                    }}
                  >
                    {isCompleted ? '✓' : isSkipped ? <SkipForward size={15} /> : i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <p className="font-semibold text-sm text-white break-words sm:truncate">{ex.name}</p>
                      {isActive && (
                        <span className="text-[9px] font-bold text-black uppercase tracking-wider theme-gradient-primary-bg px-2 py-0.5 rounded-full animate-pulse">
                          Current Focus
                        </span>
                      )}
                      {isSkipped && (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/20">
                          Skipped · Click to restore
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white/40 break-words sm:truncate">{ex.muscleGroup} · {ex.equipment} · {ex.durationMinutes}min · {ex.caloriesEstimate} cal</p>
                    <p className="text-xs text-white/30 mt-2 leading-relaxed italic">{ex.description}</p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full flex-shrink-0 border font-medium ${
                    ex.intensity === 'LOW' ? 'bg-green-500/5 text-green-400 border-green-500/10' :
                    ex.intensity === 'MODERATE' ? 'bg-yellow-500/5 text-yellow-400 border-yellow-500/10' :
                    'bg-red-500/5 text-red-400 border-red-500/10'
                  }`}>
                    {ex.intensity}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 page-enter overflow-x-hidden">
      <div className="mb-6 sm:mb-8">
        <p className="text-white/40 text-sm mb-1">Adaptive trainer</p>
        <h1 className="text-[clamp(1.5rem,4vw,1.875rem)] md:text-3xl font-semibold">Generate <span className="gradient-text">workout</span></h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4 min-w-0">

          {/* Energy */}
          <div className="glow-card rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-white/40 mb-3 uppercase tracking-wider">Energy level</p>
            <div className="flex flex-wrap gap-2">
              {['LOW', 'MEDIUM', 'HIGH'].map(l => <LevelBtn key={l} label={l} active={energy === l} onClick={() => setEnergy(l)} />)}
            </div>
          </div>

          {/* Recovery */}
          <div className="glow-card rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-white/40 mb-3 uppercase tracking-wider">Recovery level</p>
            <div className="flex flex-wrap gap-2">
              {['LOW', 'MEDIUM', 'HIGH'].map(l => <LevelBtn key={l} label={l} active={recovery === l} onClick={() => setRecovery(l)} />)}
            </div>
          </div>

          {/* Goal */}
          <div className="glow-card rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-white/40 mb-3 uppercase tracking-wider">Goal</p>
            <div className="flex flex-wrap gap-2">
              {GOALS.map(g => <LevelBtn key={g} label={g.replace(/_/g, ' ')} active={goal === g} onClick={() => setGoal(g)} />)}
            </div>
          </div>

          {/* Equipment */}
          <div className="glow-card rounded-2xl p-4 sm:p-5">
            <p className="text-xs text-white/40 mb-3 uppercase tracking-wider">Equipment</p>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT.map(e => <LevelBtn key={e} label={e.replace(/_/g, ' ')} active={equipment.includes(e)} onClick={() => toggleEquipment(e)} />)}
            </div>
          </div>

          {/* Muscle Group Selector */}
          <div className="rounded-2xl p-4 sm:p-5 glow-card" 
            style={{ 
              borderColor: 'rgba(var(--theme-secondary-rgb), 0.2)', 
              boxShadow: '0 0 20px rgba(var(--theme-secondary-rgb), 0.05)' 
            }}>
            <div className="flex items-center gap-2 mb-1">
              <Target size={14} style={{ color: 'var(--theme-secondary)' }} />
              <p className="text-xs text-white/40 uppercase tracking-wider">Muscle focus & injuries</p>
            </div>
            <p className="text-xs text-white/20 mb-3">Tap once to target 🎯, tap again to mark as injured 🚫, tap again to clear</p>
            <div className="flex flex-wrap gap-2">
              {MUSCLE_GROUPS.map(muscle => {
                const status = getMuscleStatus(muscle)
                return (
                  <button key={muscle}
                    onClick={() => {
                      if (status === 'none') toggleTarget(muscle)
                      else if (status === 'target') { setTargetMuscles(p => p.filter(x => x !== muscle)); setInjuries(p => [...p, muscle]) }
                      else { setInjuries(p => p.filter(x => x !== muscle)) }
                    }}
                    className="px-3 py-2 min-h-[44px] rounded-xl text-xs font-medium transition-all duration-200 border"
                    style={{
                      backgroundColor: status === 'target' ? 'rgba(var(--theme-secondary-rgb), 0.15)' : status === 'injured' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255,255,255,0.02)',
                      color: status === 'target' ? 'var(--theme-secondary)' : status === 'injured' ? '#f87171' : 'rgba(255,255,255,0.4)',
                      borderColor: status === 'target' ? 'rgba(var(--theme-secondary-rgb), 0.3)' : status === 'injured' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.05)'
                    }}>
                    {status === 'target' ? '🎯 ' : status === 'injured' ? '🚫 ' : ''}{muscle}
                  </button>
                )
              })}
            </div>
            <div className="flex flex-wrap gap-3 sm:gap-4 mt-3">
              {targetMuscles.length > 0 && (
                <p className="text-xs" style={{ color: 'var(--theme-secondary)' }}>🎯 Targeting: {targetMuscles.join(', ')}</p>
              )}
              {injuries.length > 0 && (
                <p className="text-xs text-red-400/70">🚫 Avoiding: {injuries.join(', ')}</p>
              )}
            </div>
            {(targetMuscles.length > 0 || injuries.length > 0) && (
              <button onClick={() => { setTargetMuscles([]); setInjuries([]) }}
                className="text-xs text-white/20 hover:text-white/50 mt-2 min-h-[44px] px-2 flex items-center gap-1 transition-colors duration-200">
                <X size={10} /> Clear all
              </button>
            )}
          </div>

          {/* Time */}
          <div className="glow-card rounded-2xl p-4 sm:p-5">
            <div className="flex justify-between mb-3">
              <p className="text-xs text-white/40 uppercase tracking-wider">Available time</p>
              <p className="text-sm font-medium" style={{ color: 'var(--theme-primary)' }}>{time} min</p>
            </div>
            <input type="range" min="10" max="90" step="5" value={time}
              onChange={e => setTime(Number(e.target.value))} 
              className="w-full cursor-pointer" 
              style={{ accentColor: 'var(--theme-primary)' }}
            />
            <div className="flex justify-between text-xs text-white/20 mt-1">
              <span>10 min</span><span>90 min</span>
            </div>
          </div>

          <button onClick={generate} disabled={loading}
            className="w-full min-h-[48px] theme-gradient-primary-bg text-black font-semibold py-4 rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 pulse-glow shimmer disabled:opacity-50 hover:opacity-90">
            {loading ? <Loader size={18} className="animate-spin" /> : <Zap size={18} />}
            {loading ? 'Generating...' : 'Generate workout'}
          </button>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
              <p className="text-red-400 text-sm text-center">{error}</p>
            </div>
          )}
        </div>

        {/* Result */}
        <div className="min-w-0">
          {!result && !loading && (
            <div className="glow-card rounded-2xl p-6 sm:p-8 h-full flex flex-col items-center justify-center text-center min-h-[260px] sm:min-h-[300px]">
              <div className="float">
                <Zap size={48} style={{ color: 'var(--theme-primary)', opacity: 0.2 }} className="mb-4" />
              </div>
              <p className="text-white/20 text-sm">Your personalized workout will appear here</p>
              {targetMuscles.length > 0 && <p className="text-xs mt-2" style={{ color: 'rgba(var(--theme-secondary-rgb), 0.6)' }}>🎯 Focus: {targetMuscles.join(', ')}</p>}
              {injuries.length > 0 && <p className="text-red-400/50 text-xs mt-1">🚫 Avoiding: {injuries.join(', ')}</p>}
            </div>
          )}

          {result && (
            <div className="gradient-border rounded-2xl p-4 sm:p-6 space-y-5">
              <div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="text-xs px-3 py-1 rounded-full border font-medium"
                    style={{ 
                      backgroundColor: 'rgba(var(--theme-primary-rgb), 0.08)', 
                      color: 'var(--theme-primary)',
                      borderColor: 'rgba(var(--theme-primary-rgb), 0.2)'
                    }}>
                    {result.workoutType}
                  </span>
                  <span className="text-xs px-3 py-1 rounded-full border font-medium"
                    style={{ 
                      backgroundColor: 'rgba(var(--theme-secondary-rgb), 0.08)', 
                      color: 'var(--theme-secondary)',
                      borderColor: 'rgba(var(--theme-secondary-rgb), 0.2)'
                    }}>
                    {result.goal?.replace(/_/g, ' ')}
                  </span>
                  {targetMuscles.length > 0 && (
                    <span className="text-xs px-3 py-1 rounded-full border font-medium"
                      style={{ 
                        backgroundColor: 'rgba(var(--theme-secondary-rgb), 0.08)', 
                        color: 'var(--theme-secondary)',
                        borderColor: 'rgba(var(--theme-secondary-rgb), 0.2)'
                      }}>
                      🎯 {targetMuscles.join(', ')}
                    </span>
                  )}
                  {injuries.length > 0 && (
                    <span className="text-xs bg-red-500/10 text-red-400 px-3 py-1 rounded-full border border-red-500/20 font-medium">🚫 {injuries.length} avoided</span>
                  )}
                </div>
                <h2 className="text-lg sm:text-xl font-semibold break-words">{result.recommendationName}</h2>
                <p className="text-white/40 text-sm mt-2">{result.recommendationReason}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {[[Clock, `${result.estimatedDurationMinutes}m`, 'Duration'], [Zap, result.intensity, 'Intensity'], [Flame, result.exercises?.length, 'Exercises']].map(([Icon, val, label]) => (
                  <div key={label} className="bg-white/2 rounded-xl p-3 text-center border border-white/5">
                    <Icon size={16} className="text-white/40 mx-auto mb-1" />
                    <p className="font-semibold text-sm sm:text-base">{val}</p>
                    <p className="text-xs text-white/40">{label}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <p className="text-xs text-white/40 uppercase tracking-wider">Exercises</p>
                {result.exercises?.map((ex, i) => (
                  <div key={ex.id} className="glow-card shimmer rounded-xl p-3.5 sm:p-4 flex items-start sm:items-center gap-3 sm:gap-4">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold text-black flex-shrink-0 theme-gradient-primary-bg">{i + 1}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-white break-words">{ex.name}</p>
                      <p className="text-xs text-white/40 break-words">{ex.muscleGroup} · {ex.equipment} · {ex.durationMinutes}min · {ex.caloriesEstimate} cal</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${
                      ex.intensity === 'LOW' ? 'bg-green-500/10 text-green-400' :
                      ex.intensity === 'MODERATE' ? 'bg-yellow-500/10 text-yellow-400' :
                      'bg-red-500/10 text-red-400'}`}>
                      {ex.intensity}
                    </span>
                  </div>
                ))}
              </div>

              <div>
                <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Equipment used</p>
                <div className="flex flex-wrap gap-2">
                  {result.equipmentUsed?.map(eq => (
                    <span key={eq} className="text-xs bg-white/5 border border-white/10 px-3 py-1 rounded-full text-white/50">{eq}</span>
                  ))}
                </div>
              </div>

              {/* Start Workout Button */}
              <button 
                onClick={startWorkout}
                className="w-full min-h-[48px] theme-gradient-primary-bg text-black font-bold py-4 rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 pulse-glow shadow-lg shadow-[var(--theme-primary)]/10 hover:opacity-90 text-sm mt-4"
              >
                🚀 Start Workout Session
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
