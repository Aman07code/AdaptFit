import { useState, useEffect } from 'react'
import { Search, Plus, Pencil, Trash2, X, Check, Play, Pause, Eye } from 'lucide-react'
import ExerciseAnimator from '../components/ExerciseAnimator'

const API = import.meta.env.VITE_API_URL || localStorage.getItem('adaptfit_url') || 'http://localhost:8080'
const TYPES = ['ALL', 'LIGHT', 'STRENGTH', 'CARDIO', 'COMPACT', 'MOBILITY', 'MIXED']
const INTENSITIES = ['ALL', 'LOW', 'MODERATE', 'HIGH']

export default function Exercises() {
  const [exercises, setExercises] = useState([])
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [intensityFilter, setIntensityFilter] = useState('ALL')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [previewExercise, setPreviewExercise] = useState(null)
  const [previewPaused, setPreviewPaused] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', workoutType: 'STRENGTH', intensity: 'MODERATE', equipment: 'NONE', muscleGroup: '', durationMinutes: 12, caloriesEstimate: 100 })

  const token = localStorage.getItem('adaptfit_token')
  const headers = { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }

  const fetchExercises = async () => {
    try {
      const res = await fetch(`${API}/api/exercises`, { headers })
      const data = await res.json()
      setExercises(data)
    } catch (e) {}
  }

  useEffect(() => { fetchExercises() }, [])

  useEffect(() => {
    if (!previewExercise) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewExercise(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [previewExercise])

  const openPreview = (ex) => {
    setPreviewPaused(false)
    setPreviewExercise(ex)
  }

  const filtered = exercises.filter(ex => {
    const matchSearch = ex.name.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'ALL' || ex.workoutType === typeFilter
    const matchIntensity = intensityFilter === 'ALL' || ex.intensity === intensityFilter
    return matchSearch && matchType && matchIntensity
  })

  const save = async () => {
    try {
      const url = editing ? `${API}/api/exercises/${editing.id}` : `${API}/api/exercises`
      const method = editing ? 'PUT' : 'POST'
      await fetch(url, { method, headers, body: JSON.stringify(form) })
      fetchExercises()
      setShowForm(false)
      setEditing(null)
      setForm({ name: '', description: '', workoutType: 'STRENGTH', intensity: 'MODERATE', equipment: 'NONE', muscleGroup: '', durationMinutes: 12, caloriesEstimate: 100 })
    } catch (e) {}
  }

  const del = async (id) => {
    if (!confirm('Delete this exercise?')) return
    await fetch(`${API}/api/exercises/${id}`, { method: 'DELETE', headers })
    fetchExercises()
  }

  const startEdit = (ex) => {
    setEditing(ex)
    setForm({ name: ex.name, description: ex.description, workoutType: ex.workoutType, intensity: ex.intensity, equipment: ex.equipment, muscleGroup: ex.muscleGroup, durationMinutes: ex.durationMinutes, caloriesEstimate: ex.caloriesEstimate })
    setShowForm(true)
  }

  const intensityColor = (i) => i === 'LOW' ? 'text-green-400 bg-green-500/10 border-green-500/20' : i === 'MODERATE' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' : 'text-red-400 bg-red-500/10 border-red-500/20'

  return (
    <div className="p-4 sm:p-6 md:p-8 page-enter overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <p className="text-white/40 text-sm mb-1">Exercise library</p>
          <h1 className="text-[clamp(1.5rem,4vw,1.875rem)] md:text-3xl font-semibold">Exercises</h1>
        </div>
        <button onClick={() => { setShowForm(true); setEditing(null) }} className="w-full sm:w-auto min-h-[44px] flex items-center justify-center gap-2 theme-gradient-primary-bg hover:opacity-90 text-black font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 text-sm shadow-lg shadow-[var(--theme-primary)]/10">
          <Plus size={16} /> Add exercise
        </button>
      </div>

      {/* Search + Filters */}
      <div className="space-y-3 mb-6">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search exercises..." className="w-full min-h-[44px] bg-[#111] border border-white/5 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/20 outline-none focus:border-white/20 transition-all duration-200" />
        </div>
        <div className="flex gap-2 flex-wrap">
          {TYPES.map(t => (
            <button key={t} onClick={() => setTypeFilter(t)} 
              className="px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-medium transition-all duration-200"
              style={typeFilter === t ? { backgroundColor: 'var(--theme-primary)', color: 'black', fontWeight: 600 } : { backgroundColor: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)' }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {INTENSITIES.map(i => (
            <button key={i} onClick={() => setIntensityFilter(i)} 
              className="px-3.5 py-2 min-h-[44px] rounded-lg text-xs font-medium transition-all duration-200"
              style={intensityFilter === i ? { backgroundColor: 'var(--theme-secondary)', color: 'black', fontWeight: 600 } : { backgroundColor: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)' }}
            >
              {i}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise list */}
      <div className="space-y-2.5 sm:space-y-2">
        <p className="text-xs text-white/30 mb-3">{filtered.length} exercises</p>
        {filtered.map(ex => (
          <div
            key={ex.id}
            onClick={() => openPreview(ex)}
            className="glow-card shimmer rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 cursor-pointer"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center flex-wrap gap-2 mb-1">
                <p className="font-medium text-sm text-white break-words">{ex.name}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${intensityColor(ex.intensity)}`}>{ex.intensity}</span>
              </div>
              <p className="text-xs text-white/30 break-words">{ex.workoutType} · {ex.muscleGroup} · {ex.equipment} · {ex.durationMinutes}min · {ex.caloriesEstimate} cal</p>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); openPreview(ex) }}
                aria-label={`Preview form for ${ex.name}`}
                className="min-h-[44px] px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-white transition-colors border border-white/5"
              >
                <Eye size={14} style={{ color: 'var(--theme-primary)' }} />
                <span>Preview Form</span>
              </button>
              <button onClick={(e) => { e.stopPropagation(); startEdit(ex) }} aria-label={`Edit ${ex.name}`} className="w-11 h-11 sm:w-9 sm:h-9 min-h-[44px] min-w-[44px] bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors"><Pencil size={14} className="text-white/40" /></button>
              <button onClick={(e) => { e.stopPropagation(); del(ex.id) }} aria-label={`Delete ${ex.name}`} className="w-11 h-11 sm:w-9 sm:h-9 min-h-[44px] min-w-[44px] bg-white/5 hover:bg-red-500/10 rounded-lg flex items-center justify-center transition-colors"><Trash2 size={14} className="text-white/40 hover:text-red-400" /></button>
            </div>
          </div>
        ))}
      </div>

      {/* Form Preview Modal */}
      {previewExercise && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-exercise-title"
          onClick={() => setPreviewExercise(null)}
        >
          <div
            className="bg-theme-surface border border-white/10 rounded-2xl p-5 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto glow-card space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--theme-secondary)' }}>
                  Form Animation Preview
                </p>
                <h2 id="preview-exercise-title" className="text-lg font-semibold text-white break-words">
                  {previewExercise.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewExercise(null)}
                aria-label="Close form preview"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 -mt-1 rounded-xl hover:bg-white/5 text-white/50 hover:text-white transition-colors flex-shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className={`text-xs px-2.5 py-0.5 rounded-full border ${intensityColor(previewExercise.intensity)}`}>
                {previewExercise.intensity}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/60">
                {previewExercise.workoutType}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/60">
                {previewExercise.muscleGroup} · {previewExercise.equipment}
              </span>
            </div>

            <ExerciseAnimator
              exerciseName={previewExercise.name}
              category={previewExercise.workoutType}
              equipment={previewExercise.equipment}
              intensity={previewExercise.intensity}
              isResting={false}
              isPaused={previewPaused}
            />

            {previewExercise.description && (
              <p className="text-xs text-white/50 leading-relaxed">{previewExercise.description}</p>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPreviewPaused(prev => !prev)}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold border border-white/10 bg-white/5 hover:bg-white/10 text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                {previewPaused ? <Play size={14} style={{ color: 'var(--theme-primary)' }} /> : <Pause size={14} />}
                {previewPaused ? 'Resume Animation' : 'Pause Animation'}
              </button>
              <button
                type="button"
                onClick={() => setPreviewExercise(null)}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-semibold text-black theme-gradient-primary-bg hover:opacity-90 transition-opacity"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-theme-surface border border-white/10 rounded-2xl p-5 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto glow-card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-white">{editing ? 'Edit exercise' : 'Add exercise'}</h2>
              <button onClick={() => setShowForm(false)} aria-label="Close modal" className="min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 rounded-lg hover:bg-white/5"><X size={18} className="text-white/40" /></button>
            </div>
            <div className="space-y-3">
              {[['Name', 'name', 'text'], ['Muscle group', 'muscleGroup', 'text'], ['Equipment', 'equipment', 'text']].map(([label, key, type]) => (
                <div key={key}>
                  <p className="text-xs text-white/40 mb-1">{label}</p>
                  <input type={type} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="w-full min-h-[44px] bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-white/20 text-white" />
                </div>
              ))}
              <div>
                <p className="text-xs text-white/40 mb-1">Description</p>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className="w-full bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-white/20 resize-none text-white" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-white/40 mb-1">Type</p>
                  <select value={form.workoutType} onChange={e => setForm({ ...form, workoutType: e.target.value })} className="w-full min-h-[44px] bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 text-sm outline-none text-white bg-theme-surface">
                    {['LIGHT','STRENGTH','CARDIO','COMPACT','MOBILITY','MIXED'].map(t => <option key={t} value={t} className="bg-theme-surface">{t}</option>)}
                  </select>
                </div>
                <div>
                  <p className="text-xs text-white/40 mb-1">Intensity</p>
                  <select value={form.intensity} onChange={e => setForm({ ...form, intensity: e.target.value })} className="w-full min-h-[44px] bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 text-sm outline-none text-white bg-theme-surface">
                    {['LOW','MODERATE','HIGH'].map(i => <option key={i} value={i} className="bg-theme-surface">{i}</option>)}
                  </select>
                </div>
                <div>
                  <p className="text-xs text-white/40 mb-1">Minutes</p>
                  <input type="number" value={form.durationMinutes} onChange={e => setForm({ ...form, durationMinutes: Number(e.target.value) })} className="w-full min-h-[44px] bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 text-sm outline-none text-white" />
                </div>
                <div>
                  <p className="text-xs text-white/40 mb-1">Calories</p>
                  <input type="number" value={form.caloriesEstimate} onChange={e => setForm({ ...form, caloriesEstimate: Number(e.target.value) })} className="w-full min-h-[44px] bg-white/5 border border-white/5 rounded-xl px-3 py-2.5 text-sm outline-none text-white" />
                </div>
              </div>
            </div>
            <button onClick={save} className="w-full min-h-[44px] theme-gradient-primary-bg hover:opacity-90 text-black font-semibold py-3 rounded-xl mt-5 transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[var(--theme-primary)]/10">
              <Check size={16} /> {editing ? 'Save changes' : 'Add exercise'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}