import { useMemo } from 'react'

const INTENSITY_DURATIONS = {
  LOW: '3.5s',
  MODERATE: '2.5s',
  HIGH: '1.6s',
}

function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
}

function resolveEquipment(name, equipment) {
  const eq = String(equipment || 'NONE').toUpperCase().trim()
  if (name.includes('kettlebell') || eq === 'KETTLEBELL') return 'KETTLEBELL'
  if (name.includes('dumbbell') || eq === 'DUMBBELLS') return 'DUMBBELLS'
  if (name.includes('band') || eq === 'RESISTANCE_BAND') return 'RESISTANCE_BAND'
  if (name.includes('jump rope') || eq === 'JUMP_ROPE') return 'JUMP_ROPE'
  return 'NONE'
}

/**
 * Resolve exerciseName + equipment into a specific biomechanical rig, variant, and phase cue.
 */
function resolveRigConfig(exerciseName, equipment, category = '') {
  const name = normalizeText(exerciseName)
  const eq = resolveEquipment(name, equipment)
  const cat = String(category || '').toUpperCase().trim()

  // 1. Push-Up & Dip Rig
  if (name.includes('tricep dip') || (name.includes('dip') && !name.includes('push'))) {
    return { rig: 'pushup_dip', variant: 'dip', equipment: 'NONE', label: 'Tricep Dip', cue: 'Eccentric • Lower → Hold → Press' }
  }
  if (name.includes('pike push') || name.includes('pike')) {
    return { rig: 'pushup_dip', variant: 'pike', equipment: 'NONE', label: 'Pike Push-Up', cue: 'Eccentric • Lower → Hold → Press' }
  }
  if (name.includes('decline push')) {
    return { rig: 'pushup_dip', variant: 'decline', equipment: 'NONE', label: 'Decline Push-Up', cue: 'Eccentric • Lower → Hold → Press' }
  }
  if (name.includes('incline push')) {
    return { rig: 'pushup_dip', variant: 'incline', equipment: 'NONE', label: 'Incline Push-Up', cue: 'Eccentric • Lower → Hold → Press' }
  }
  if (name.includes('diamond push')) {
    return { rig: 'pushup_dip', variant: 'diamond', equipment: 'NONE', label: 'Diamond Push-Up', cue: 'Eccentric • Lower → Hold → Press' }
  }
  if (name.includes('wide push')) {
    return { rig: 'pushup_dip', variant: 'wide', equipment: 'NONE', label: 'Wide Push-Up', cue: 'Eccentric • Lower → Hold → Press' }
  }
  if (name.includes('push up') || name.includes('pushup')) {
    return { rig: 'pushup_dip', variant: 'standard', equipment: 'NONE', label: 'Push-Up', cue: 'Eccentric • Lower → Hold → Press' }
  }

  // 2. Squat & Wall Sit Rig
  if (name.includes('wall sit')) {
    return { rig: 'squat', variant: 'wall_sit', equipment: 'NONE', label: 'Wall Sit', cue: 'Isometric • Brace & Breathe' }
  }
  if (name.includes('calf raise')) {
    return { rig: 'squat', variant: 'calf_raise', equipment: eq, label: 'Calf Raise', cue: 'Eccentric • Lower → Hold → Drive' }
  }
  if (name.includes('jump squat')) {
    return { rig: 'squat', variant: 'jump', equipment: 'NONE', label: 'Jump Squat', cue: 'Explosive • Load → Drive → Land' }
  }
  if (name.includes('goblet squat')) {
    const gobletEq = eq === 'KETTLEBELL' ? 'KETTLEBELL' : 'DUMBBELLS'
    return { rig: 'squat', variant: 'goblet', equipment: gobletEq, label: 'Goblet Squat', cue: 'Eccentric • Lower → Hold → Drive' }
  }
  if (name.includes('band squat')) {
    return { rig: 'squat', variant: 'band', equipment: 'RESISTANCE_BAND', label: 'Band Squat', cue: 'Eccentric • Lower → Hold → Drive' }
  }
  if (name.includes('squat')) {
    return {
      rig: 'squat',
      variant: eq === 'RESISTANCE_BAND' ? 'band' : eq !== 'NONE' ? 'goblet' : 'standard',
      equipment: eq,
      label: 'Squat',
      cue: 'Eccentric • Lower → Hold → Drive',
    }
  }

  // 3. Lunge & Step-Up Rig
  if (name.includes('lateral walk')) {
    return { rig: 'lunge', variant: 'lateral_walk', equipment: 'RESISTANCE_BAND', label: 'Band Lateral Walk', cue: 'Constant Tension • Step & Control' }
  }
  if (name.includes('kickback')) {
    return { rig: 'lunge', variant: 'kickback', equipment: 'RESISTANCE_BAND', label: 'Glute Kickback', cue: 'Eccentric • Lower → Hold → Drive' }
  }
  if (name.includes('step up') || name.includes('stepup')) {
    return { rig: 'lunge', variant: 'step_up', equipment: eq, label: 'Step-Up', cue: 'Eccentric • Lower → Hold → Drive' }
  }
  if (name.includes('lunge')) {
    return { rig: 'lunge', variant: 'lunge', equipment: eq, label: 'Lunge', cue: 'Eccentric • Lower → Hold → Drive' }
  }

  // 4. Hinge, Deadlift & Kettlebell Rig
  if (name.includes('turkish get up') || name.includes('get up')) {
    return { rig: 'hinge', variant: 'tgu', equipment: 'KETTLEBELL', label: 'Turkish Get-Up', cue: 'Controlled • Stack & Stabilize' }
  }
  if (name.includes('kettlebell clean') || (name.includes('clean') && eq === 'KETTLEBELL')) {
    return { rig: 'hinge', variant: 'clean', equipment: 'KETTLEBELL', label: 'Kettlebell Clean', cue: 'Explosive • Hinge → Pull → Rack' }
  }
  if (name.includes('swing')) {
    return { rig: 'hinge', variant: 'swing', equipment: 'KETTLEBELL', label: 'Kettlebell Swing', cue: 'Ballistic • Hinge → Snap → Float' }
  }
  if (name.includes('single leg deadlift') || name.includes('single leg rdl')) {
    return { rig: 'hinge', variant: 'single_leg', equipment: eq, label: 'Single Leg Deadlift', cue: 'Eccentric • Hinge → Balance → Drive' }
  }
  if (name.includes('romanian deadlift') || name.includes('rdl')) {
    return { rig: 'hinge', variant: 'rdl', equipment: eq === 'NONE' ? 'DUMBBELLS' : eq, label: 'Romanian Deadlift', cue: 'Eccentric • Hinge → Hold → Drive' }
  }
  if (name.includes('deadlift')) {
    return { rig: 'hinge', variant: 'deadlift', equipment: eq === 'NONE' ? 'KETTLEBELL' : eq, label: 'Deadlift', cue: 'Eccentric • Lower → Brace → Drive' }
  }

  // 5. Row, Pull & Back Rig
  if (name.includes('doorframe row')) {
    return { rig: 'row_back', variant: 'doorframe', equipment: 'NONE', label: 'Doorframe Row', cue: 'Eccentric • Lower → Squeeze → Pull' }
  }
  if (name.includes('face pull')) {
    return { rig: 'row_back', variant: 'face_pull', equipment: 'RESISTANCE_BAND', label: 'Band Face Pull', cue: 'Controlled • Pull → Squeeze → Return' }
  }
  if (name.includes('pull apart')) {
    return { rig: 'row_back', variant: 'pull_apart', equipment: 'RESISTANCE_BAND', label: 'Band Pull Apart', cue: 'Controlled • Open → Squeeze → Return' }
  }
  if (name.includes('bent over row')) {
    return { rig: 'row_back', variant: 'bent_row', equipment: eq === 'NONE' ? 'DUMBBELLS' : eq, label: 'Bent Over Row', cue: 'Eccentric • Lower → Hold → Drive' }
  }
  if (name.includes('band row') || (name.includes('row') && eq === 'RESISTANCE_BAND')) {
    return { rig: 'row_back', variant: 'band_row', equipment: 'RESISTANCE_BAND', label: 'Band Row', cue: 'Controlled • Pull → Hold → Return' }
  }
  if (name.includes('row')) {
    return { rig: 'row_back', variant: 'single_row', equipment: eq === 'NONE' ? 'DUMBBELLS' : eq, label: 'Row', cue: 'Eccentric • Lower → Hold → Drive' }
  }
  if (name.includes('shrug')) {
    return { rig: 'row_back', variant: 'shrug', equipment: eq === 'NONE' ? 'DUMBBELLS' : eq, label: 'Shrug', cue: 'Controlled • Elevate → Hold → Lower' }
  }
  if (name.includes('superman')) {
    return { rig: 'row_back', variant: 'superman', equipment: 'NONE', label: 'Superman Hold', cue: 'Isometric • Lift → Hold → Lower' }
  }
  if (name.includes('reverse snow angel') || name.includes('snow angel')) {
    return { rig: 'row_back', variant: 'snow_angel', equipment: 'NONE', label: 'Reverse Snow Angel', cue: 'Inhale • Sweep & Mobilize' }
  }

  // 7. Core & Floor Rig (checked before generic raise/press matches)
  if (name.includes('side plank')) {
    return { rig: 'core_floor', variant: 'side_plank', equipment: 'NONE', label: 'Side Plank', cue: 'Isometric • Brace & Breathe' }
  }
  if (name.includes('plank')) {
    return { rig: 'core_floor', variant: 'plank', equipment: 'NONE', label: 'Plank Hold', cue: 'Isometric • Brace & Breathe' }
  }
  if (name.includes('bicycle crunch')) {
    return { rig: 'core_floor', variant: 'bicycle', equipment: 'NONE', label: 'Bicycle Crunch', cue: 'Steady Cadence • Rotate & Reach' }
  }
  if (name.includes('crunch')) {
    return { rig: 'core_floor', variant: 'crunch', equipment: 'NONE', label: 'Crunch', cue: 'Controlled • Curl → Squeeze → Lower' }
  }
  if (name.includes('leg raise')) {
    return { rig: 'core_floor', variant: 'leg_raise', equipment: 'NONE', label: 'Leg Raise', cue: 'Eccentric • Lower → Brace → Lift' }
  }
  if (name.includes('mountain climber')) {
    return { rig: 'core_floor', variant: 'mountain_climber', equipment: 'NONE', label: 'Mountain Climbers', cue: 'Steady Cadence • Pace' }
  }
  if (name.includes('russian twist')) {
    return { rig: 'core_floor', variant: 'russian_twist', equipment: 'NONE', label: 'Russian Twists', cue: 'Controlled • Rotate & Stabilize' }
  }
  if (name.includes('dead bug')) {
    return { rig: 'core_floor', variant: 'dead_bug', equipment: 'NONE', label: 'Dead Bug', cue: 'Controlled • Extend & Brace' }
  }
  if (name.includes('glute bridge') || name.includes('bridge')) {
    return { rig: 'core_floor', variant: 'glute_bridge', equipment: 'NONE', label: 'Glute Bridge', cue: 'Eccentric • Lower → Squeeze → Drive' }
  }

  // 8. Jump Rope & Cardio/HIIT Rig
  if (name.includes('double under')) {
    return { rig: 'cardio_hiit', variant: 'jump_rope_double', equipment: 'JUMP_ROPE', label: 'Double Unders', cue: 'Steady Cadence • Fast Snap' }
  }
  if (name.includes('single leg') && name.includes('jump rope')) {
    return { rig: 'cardio_hiit', variant: 'jump_rope_single', equipment: 'JUMP_ROPE', label: 'Single Leg Jump Rope', cue: 'Steady Cadence • Balance & Pace' }
  }
  if (name.includes('boxer step')) {
    return { rig: 'cardio_hiit', variant: 'jump_rope_boxer', equipment: 'JUMP_ROPE', label: 'Boxer Step Rope', cue: 'Steady Cadence • Rhythm & Pace' }
  }
  if (name.includes('jump rope')) {
    return { rig: 'cardio_hiit', variant: 'jump_rope', equipment: 'JUMP_ROPE', label: 'Jump Rope', cue: 'Steady Cadence • Pace' }
  }
  if (name.includes('burpee')) {
    return { rig: 'cardio_hiit', variant: 'burpee', equipment: 'NONE', label: 'Burpees', cue: 'Explosive • Drop → Snap → Jump' }
  }
  if (name.includes('high knee')) {
    return { rig: 'cardio_hiit', variant: 'high_knees', equipment: 'NONE', label: 'High Knees', cue: 'Steady Cadence • Pace' }
  }
  if (name.includes('jumping jack')) {
    return { rig: 'cardio_hiit', variant: 'jumping_jacks', equipment: 'NONE', label: 'Jumping Jacks', cue: 'Steady Cadence • Pace' }
  }
  if (name.includes('box jump')) {
    return { rig: 'cardio_hiit', variant: 'box_jump', equipment: 'NONE', label: 'Box Jumps', cue: 'Explosive • Load → Drive → Land' }
  }
  if (name.includes('shadow box')) {
    return { rig: 'cardio_hiit', variant: 'shadow_boxing', equipment: 'NONE', label: 'Shadow Boxing', cue: 'Steady Cadence • Snap & Guard' }
  }
  if (name.includes('bear crawl')) {
    return { rig: 'cardio_hiit', variant: 'bear_crawl', equipment: 'NONE', label: 'Bear Crawls', cue: 'Steady Cadence • Brace & Crawl' }
  }
  if (name.includes('hiit') || name.includes('circuit')) {
    return { rig: 'cardio_hiit', variant: 'hiit', equipment: 'NONE', label: 'HIIT Circuit', cue: 'Steady Cadence • Pace' }
  }
  if (name.includes('walking') || name.includes('walk')) {
    return { rig: 'cardio_hiit', variant: 'walking', equipment: 'NONE', label: 'Walking Intervals', cue: 'Steady Cadence • Pace' }
  }

  // 9. Mobility, Stretch & Recovery Rig (checked before shoulder press)
  if (name.includes('shoulder mobility')) {
    return { rig: 'mobility_stretch', variant: 'shoulder_flow', equipment: 'NONE', label: 'Shoulder Mobility Flow', cue: 'Inhale • Deepen Stretch' }
  }
  if (name.includes('light stretch')) {
    return { rig: 'mobility_stretch', variant: 'light_stretch', equipment: 'NONE', label: 'Light Stretch Routine', cue: 'Inhale • Deepen Stretch' }
  }
  if (name.includes('yoga')) {
    return { rig: 'mobility_stretch', variant: 'yoga', equipment: 'NONE', label: 'Yoga Flow', cue: 'Inhale • Flow & Lengthen' }
  }
  if (name.includes('hip flexor')) {
    return { rig: 'mobility_stretch', variant: 'hip_flexor', equipment: 'NONE', label: 'Hip Flexor Stretch', cue: 'Inhale • Deepen Stretch' }
  }
  if (name.includes('hamstring')) {
    return { rig: 'mobility_stretch', variant: 'hamstring', equipment: 'NONE', label: 'Hamstring Stretch', cue: 'Inhale • Deepen Stretch' }
  }
  if (name.includes('thoracic')) {
    return { rig: 'mobility_stretch', variant: 'thoracic', equipment: 'NONE', label: 'Thoracic Rotation', cue: 'Inhale • Open & Rotate' }
  }
  if (name.includes('pigeon')) {
    return { rig: 'mobility_stretch', variant: 'pigeon', equipment: 'NONE', label: 'Pigeon Pose', cue: 'Inhale • Deepen Stretch' }
  }
  if (name.includes('cat cow') || name.includes('cat-cow')) {
    return { rig: 'mobility_stretch', variant: 'cat_cow', equipment: 'NONE', label: 'Cat Cow Stretch', cue: 'Inhale • Arch & Release' }
  }
  if (name.includes('child pose') || name.includes('childs pose')) {
    return { rig: 'mobility_stretch', variant: 'child_pose', equipment: 'NONE', label: 'Child Pose Flow', cue: 'Inhale • Deepen Stretch' }
  }
  if (name.includes('neck')) {
    return { rig: 'mobility_stretch', variant: 'neck', equipment: 'NONE', label: 'Neck Mobility', cue: 'Inhale • Release Tension' }
  }
  if (name.includes('wrist') || name.includes('ankle')) {
    return { rig: 'mobility_stretch', variant: 'wrist_ankle', equipment: 'NONE', label: 'Wrist & Ankle Circles', cue: 'Smooth • Full Joint Range' }
  }
  if (name.includes('foam roll')) {
    return { rig: 'mobility_stretch', variant: 'foam_roll', equipment: 'NONE', label: 'Foam Roll Recovery', cue: 'Slow Roll • Release Tightness' }
  }

  // 6. Press, Fly, Raise & Arm Isolation Rig
  if (name.includes('chest fly') || name.includes('fly')) {
    return { rig: 'press_arm', variant: 'chest_fly', equipment: eq === 'NONE' ? 'DUMBBELLS' : eq, label: 'Chest Fly', cue: 'Eccentric • Open → Hold → Squeeze' }
  }
  if (name.includes('chest press')) {
    return { rig: 'press_arm', variant: 'chest_press', equipment: eq === 'NONE' ? 'RESISTANCE_BAND' : eq, label: 'Chest Press', cue: 'Eccentric • Return → Hold → Press' }
  }
  if (name.includes('shoulder press') || name.includes('press')) {
    return {
      rig: 'press_arm',
      variant: eq === 'RESISTANCE_BAND' ? 'band_press' : 'overhead_press',
      equipment: eq === 'NONE' ? 'DUMBBELLS' : eq,
      label: 'Overhead Press',
      cue: 'Eccentric • Lower → Hold → Drive',
    }
  }
  if (name.includes('lateral raise')) {
    return { rig: 'press_arm', variant: 'lateral_raise', equipment: eq === 'NONE' ? 'DUMBBELLS' : eq, label: 'Lateral Raise', cue: 'Eccentric • Lower → Hold → Lift' }
  }
  if (name.includes('front raise')) {
    return { rig: 'press_arm', variant: 'front_raise', equipment: eq === 'NONE' ? 'DUMBBELLS' : eq, label: 'Front Raise', cue: 'Eccentric • Lower → Hold → Lift' }
  }
  if (name.includes('halo')) {
    return { rig: 'press_arm', variant: 'halo', equipment: 'KETTLEBELL', label: 'Kettlebell Halo', cue: 'Controlled • Orbit & Stabilize' }
  }
  if (name.includes('arm circle')) {
    return { rig: 'press_arm', variant: 'arm_circles', equipment: 'NONE', label: 'Arm Circles', cue: 'Inhale • Smooth Full Circles' }
  }
  if (name.includes('hammer curl')) {
    return { rig: 'press_arm', variant: 'hammer_curl', equipment: 'DUMBBELLS', label: 'Hammer Curl', cue: 'Eccentric • Lower → Hold → Curl' }
  }
  if (name.includes('bicep curl') || name.includes('curl')) {
    return {
      rig: 'press_arm',
      variant: eq === 'RESISTANCE_BAND' ? 'band_curl' : 'bicep_curl',
      equipment: eq === 'NONE' ? 'DUMBBELLS' : eq,
      label: 'Bicep Curl',
      cue: 'Eccentric • Lower → Hold → Curl',
    }
  }
  if (name.includes('tricep pushdown') || name.includes('pushdown')) {
    return { rig: 'press_arm', variant: 'tricep_pushdown', equipment: 'RESISTANCE_BAND', label: 'Tricep Pushdown', cue: 'Eccentric • Return → Hold → Press' }
  }
  if (name.includes('tricep extension') || name.includes('tricep')) {
    return { rig: 'press_arm', variant: 'tricep_extension', equipment: eq === 'NONE' ? 'DUMBBELLS' : eq, label: 'Tricep Extension', cue: 'Eccentric • Lower → Hold → Drive' }
  }

  const fallbackCue =
    cat === 'CARDIO'
      ? 'Steady Cadence • Pace'
      : cat === 'MOBILITY' || cat === 'LIGHT'
        ? 'Inhale • Deepen Stretch'
        : 'Eccentric • Lower → Hold → Drive'

  return { rig: 'fallback', variant: 'default', equipment: eq, label: exerciseName || 'Adaptive Movement', cue: fallbackCue }
}

const ANIMATOR_CSS = `
  .ea-root {
    --ea-dur: 2.5s;
    --ea-state: running;
  }
  .ea-piv {
    transform-box: view-box;
  }
  .ea-anim {
    animation-duration: var(--ea-dur, 2.5s);
    animation-iteration-count: infinite;
    animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1);
    animation-play-state: var(--ea-state, running);
  }
  .ea-anim-linear {
    animation-duration: var(--ea-dur, 2.5s);
    animation-iteration-count: infinite;
    animation-timing-function: linear;
    animation-play-state: var(--ea-state, running);
  }

  /* 1. Push-Up & Dip Keyframes */
  @keyframes ea-pushup-body {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(10deg); }
  }
  @keyframes ea-pushup-upperarm {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(42deg); }
  }
  @keyframes ea-pushup-forearm {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-28deg); }
  }
  @keyframes ea-pike-torso {
    0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
    45%, 55% { transform: translate(10px, 16px) rotate(10deg); }
  }
  @keyframes ea-pike-arm {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-36deg); }
  }
  @keyframes ea-dip-body {
    0%, 100% { transform: translateY(0px); }
    45%, 55% { transform: translateY(20px); }
  }
  @keyframes ea-dip-arm {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-34deg); }
  }

  /* 2. Squat & Wall Sit Keyframes */
  @keyframes ea-squat-hip {
    0%, 100% { transform: translate(0px, 0px); }
    45%, 55% { transform: translate(-18px, 32px); }
  }
  @keyframes ea-squat-torso {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(22deg); }
  }
  @keyframes ea-squat-knee {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(16deg); }
  }
  @keyframes ea-squat-arm {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-68deg); }
  }
  @keyframes ea-jump-squat-whole {
    0%, 100% { transform: translateY(0px); }
    30% { transform: translateY(4px); }
    55% { transform: translateY(-24px); }
    80% { transform: translateY(2px); }
  }
  @keyframes ea-jump-squat-hip {
    0%, 100% { transform: translate(0px, 0px); }
    30% { transform: translate(-16px, 28px); }
    55% { transform: translate(0px, -2px); }
    80% { transform: translate(-12px, 20px); }
  }
  @keyframes ea-wallsit-pulse {
    0%, 100% { transform: scale(1); opacity: 0.35; }
    50% { transform: scale(1.18); opacity: 0.9; }
  }
  @keyframes ea-wallsit-breath {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(1.5px); }
  }
  @keyframes ea-calf-raise {
    0%, 100% { transform: translateY(0px); }
    45%, 55% { transform: translateY(-13px); }
  }
  @keyframes ea-calf-foot {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-22deg); }
  }

  /* 3. Lunge & Step-Up Keyframes */
  @keyframes ea-lunge-drop {
    0%, 100% { transform: translateY(0px); }
    45%, 55% { transform: translateY(24px); }
  }
  @keyframes ea-lunge-front-shin {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(14deg); }
  }
  @keyframes ea-lunge-rear-thigh {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-18deg); }
  }
  @keyframes ea-stepup-body {
    0%, 100% { transform: translate(0px, 0px); }
    45%, 55% { transform: translate(38px, -36px); }
  }
  @keyframes ea-stepup-trail-leg {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-42deg); }
  }
  @keyframes ea-lateral-walk {
    0%, 100% { transform: translateX(-18px); }
    50% { transform: translateX(18px); }
  }
  @keyframes ea-lateral-stride-l {
    0%, 100% { transform: rotate(10deg); }
    50% { transform: rotate(-12deg); }
  }
  @keyframes ea-lateral-stride-r {
    0%, 100% { transform: rotate(-12deg); }
    50% { transform: rotate(10deg); }
  }
  @keyframes ea-kickback-leg {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(46deg); }
  }

  /* 4. Hinge, Deadlift & Kettlebell Keyframes */
  @keyframes ea-hinge-torso {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(68deg); }
  }
  @keyframes ea-hinge-hipshift {
    0%, 100% { transform: translate(0px, 0px); }
    45%, 55% { transform: translate(-12px, 6px); }
  }
  @keyframes ea-sldl-leg {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(78deg); }
  }
  @keyframes ea-kb-swing-arm {
    0%, 100% { transform: rotate(22deg); }
    48%, 55% { transform: rotate(-76deg); }
  }
  @keyframes ea-kb-swing-torso {
    0%, 100% { transform: rotate(44deg); }
    48%, 55% { transform: rotate(-4deg); }
  }
  @keyframes ea-kb-clean-arm {
    0%, 100% { transform: translate(0px, 34px) rotate(12deg); }
    48%, 58% { transform: translate(-8px, -18px) rotate(-32deg); }
  }
  @keyframes ea-kb-clean-body {
    0%, 100% { transform: translateY(14px) rotate(32deg); }
    48%, 58% { transform: translateY(0px) rotate(0deg); }
  }
  @keyframes ea-tgu-body {
    0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
    35% { transform: translate(12px, -22px) rotate(-35deg); }
    65%, 75% { transform: translate(34px, -58px) rotate(-84deg); }
  }
  @keyframes ea-tgu-kb-arm {
    0%, 100% { transform: rotate(0deg); }
    35% { transform: rotate(35deg); }
    65%, 75% { transform: rotate(84deg); }
  }

  /* 5. Row, Pull & Back Keyframes */
  @keyframes ea-row-arm {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(44deg); }
  }
  @keyframes ea-row-forearm {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-56deg); }
  }
  @keyframes ea-doorframe-body {
    0%, 100% { transform: rotate(-22deg); }
    45%, 55% { transform: rotate(-4deg); }
  }
  @keyframes ea-band-row-arm {
    0%, 100% { transform: translateX(22px); }
    45%, 55% { transform: translateX(-10px); }
  }
  @keyframes ea-face-pull-arm {
    0%, 100% { transform: translate(24px, 4px); }
    45%, 55% { transform: translate(-8px, -8px); }
  }
  @keyframes ea-pull-apart-l {
    0%, 100% { transform: rotate(-55deg); }
    45%, 55% { transform: rotate(6deg); }
  }
  @keyframes ea-pull-apart-r {
    0%, 100% { transform: rotate(55deg); }
    45%, 55% { transform: rotate(-6deg); }
  }
  @keyframes ea-shrug-lift {
    0%, 100% { transform: translateY(0px); }
    40%, 60% { transform: translateY(-9px); }
  }
  @keyframes ea-superman-upper {
    0%, 100% { transform: rotate(0deg); }
    40%, 60% { transform: rotate(-18deg); }
  }
  @keyframes ea-superman-lower {
    0%, 100% { transform: rotate(0deg); }
    40%, 60% { transform: rotate(16deg); }
  }
  @keyframes ea-snow-angel-l {
    0%, 100% { transform: rotate(24deg); }
    50% { transform: rotate(-122deg); }
  }
  @keyframes ea-snow-angel-r {
    0%, 100% { transform: rotate(-24deg); }
    50% { transform: rotate(122deg); }
  }

  /* 6. Press, Fly, Raise & Arm Isolation Keyframes */
  @keyframes ea-press-l {
    0%, 100% { transform: translate(0px, 0px); }
    45%, 55% { transform: translate(6px, -36px); }
  }
  @keyframes ea-press-r {
    0%, 100% { transform: translate(0px, 0px); }
    45%, 55% { transform: translate(-6px, -36px); }
  }
  @keyframes ea-chest-press {
    0%, 100% { transform: translateX(0px); }
    45%, 55% { transform: translateX(36px); }
  }
  @keyframes ea-fly-l {
    0%, 100% { transform: rotate(62deg); }
    45%, 55% { transform: rotate(-8deg); }
  }
  @keyframes ea-fly-r {
    0%, 100% { transform: rotate(-62deg); }
    45%, 55% { transform: rotate(8deg); }
  }
  @keyframes ea-lat-raise-l {
    0%, 100% { transform: rotate(-14deg); }
    45%, 55% { transform: rotate(74deg); }
  }
  @keyframes ea-lat-raise-r {
    0%, 100% { transform: rotate(14deg); }
    45%, 55% { transform: rotate(-74deg); }
  }
  @keyframes ea-front-raise {
    0%, 100% { transform: rotate(6deg); }
    45%, 55% { transform: rotate(-82deg); }
  }
  @keyframes ea-halo-orbit {
    0% { transform: translate(0px, -16px); }
    25% { transform: translate(20px, 0px); }
    50% { transform: translate(0px, 14px); }
    75% { transform: translate(-20px, 0px); }
    100% { transform: translate(0px, -16px); }
  }
  @keyframes ea-arm-circle-l {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  @keyframes ea-arm-circle-r {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(-360deg); }
  }
  @keyframes ea-bicep-curl {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-118deg); }
  }
  @keyframes ea-tricep-ext {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(108deg); }
  }
  @keyframes ea-tricep-pushdown {
    0%, 100% { transform: rotate(-68deg); }
    45%, 55% { transform: rotate(16deg); }
  }

  /* 7. Core & Floor Keyframes */
  @keyframes ea-plank-brace {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-1.5px); }
  }
  @keyframes ea-crunch-torso {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(-38deg); }
  }
  @keyframes ea-leg-raise {
    0%, 100% { transform: rotate(0deg); }
    45%, 55% { transform: rotate(78deg); }
  }
  @keyframes ea-bicycle-knee-a {
    0%, 100% { transform: translate(0px, 0px) rotate(0deg); }
    50% { transform: translate(-24px, -10px) rotate(48deg); }
  }
  @keyframes ea-bicycle-knee-b {
    0%, 100% { transform: translate(-24px, -10px) rotate(48deg); }
    50% { transform: translate(0px, 0px) rotate(0deg); }
  }
  @keyframes ea-bicycle-twist {
    0%, 100% { transform: rotate(-18deg); }
    50% { transform: rotate(-34deg); }
  }
  @keyframes ea-climber-a {
    0%, 100% { transform: translate(0px, 0px); }
    50% { transform: translate(42px, -14px); }
  }
  @keyframes ea-climber-b {
    0%, 100% { transform: translate(42px, -14px); }
    50% { transform: translate(0px, 0px); }
  }
  @keyframes ea-russian-twist {
    0%, 100% { transform: translateX(-16px) rotate(-14deg); }
    50% { transform: translateX(16px) rotate(14deg); }
  }
  @keyframes ea-deadbug-arm-a {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-72deg); }
  }
  @keyframes ea-deadbug-leg-a {
    0%, 100% { transform: rotate(-72deg); }
    50% { transform: rotate(0deg); }
  }
  @keyframes ea-bridge-hip {
    0%, 100% { transform: translateY(0px); }
    45%, 55% { transform: translateY(-28px); }
  }

  /* 8. Jump Rope & Cardio/HIIT Keyframes */
  @keyframes ea-hop {
    0%, 100% { transform: translateY(0px); }
    40% { transform: translateY(-14px); }
  }
  @keyframes ea-hop-boxer {
    0%, 100% { transform: translate(-5px, 0px); }
    25% { transform: translate(0px, -12px); }
    50% { transform: translate(5px, 0px); }
    75% { transform: translate(0px, -12px); }
  }
  @keyframes ea-rope-sweep {
    0% { transform: scaleY(1); opacity: 0.9; }
    25% { transform: scaleY(0.18); opacity: 0.45; }
    50% { transform: scaleY(-1); opacity: 0.9; }
    75% { transform: scaleY(-0.18); opacity: 0.45; }
    100% { transform: scaleY(1); opacity: 0.9; }
  }
  @keyframes ea-rope-double {
    0% { transform: scaleY(1); }
    25% { transform: scaleY(-1); }
    50% { transform: scaleY(1); }
    75% { transform: scaleY(-1); }
    100% { transform: scaleY(1); }
  }
  @keyframes ea-burpee-whole {
    0%, 100% { transform: translateY(-14px); }
    25% { transform: translateY(18px); }
    50%, 62% { transform: translate(-18px, 34px); }
    82% { transform: translateY(14px); }
  }
  @keyframes ea-burpee-body {
    0%, 100% { transform: rotate(0deg); }
    25% { transform: rotate(24deg); }
    50%, 62% { transform: rotate(82deg); }
    82% { transform: rotate(18deg); }
  }
  @keyframes ea-high-knee-a {
    0%, 100% { transform: rotate(8deg); }
    50% { transform: rotate(-76deg); }
  }
  @keyframes ea-high-knee-b {
    0%, 100% { transform: rotate(-76deg); }
    50% { transform: rotate(8deg); }
  }
  @keyframes ea-jack-arm-l {
    0%, 100% { transform: rotate(-16deg); }
    50% { transform: rotate(148deg); }
  }
  @keyframes ea-jack-arm-r {
    0%, 100% { transform: rotate(16deg); }
    50% { transform: rotate(-148deg); }
  }
  @keyframes ea-jack-leg-l {
    0%, 100% { transform: rotate(-4deg); }
    50% { transform: rotate(22deg); }
  }
  @keyframes ea-jack-leg-r {
    0%, 100% { transform: rotate(4deg); }
    50% { transform: rotate(-22deg); }
  }
  @keyframes ea-box-jump {
    0%, 100% { transform: translate(0px, 0px); }
    22% { transform: translate(0px, 14px); }
    52%, 68% { transform: translate(74px, -46px); }
    88% { transform: translate(34px, -16px); }
  }
  @keyframes ea-punch-a {
    0%, 100% { transform: translateX(0px); }
    35%, 45% { transform: translateX(34px); }
  }
  @keyframes ea-punch-b {
    0%, 100% { transform: translateX(34px); }
    45%, 55% { transform: translateX(0px); }
  }
  @keyframes ea-bear-crawl {
    0%, 100% { transform: translateX(-12px); }
    50% { transform: translateX(14px); }
  }
  @keyframes ea-walk-swing-a {
    0%, 100% { transform: rotate(-22deg); }
    50% { transform: rotate(22deg); }
  }
  @keyframes ea-walk-swing-b {
    0%, 100% { transform: rotate(22deg); }
    50% { transform: rotate(-22deg); }
  }

  /* 9. Mobility, Stretch & Recovery Keyframes */
  @keyframes ea-side-reach {
    0%, 100% { transform: rotate(-12deg); }
    50% { transform: rotate(16deg); }
  }
  @keyframes ea-yoga-flow {
    0%, 100% { transform: rotate(0deg) translateY(0px); }
    50% { transform: rotate(-26deg) translateY(10px); }
  }
  @keyframes ea-hip-lunge-glide {
    0%, 100% { transform: translate(0px, 0px); }
    45%, 55% { transform: translate(14px, 6px); }
  }
  @keyframes ea-hamstring-fold {
    0%, 100% { transform: rotate(-8deg); }
    45%, 55% { transform: rotate(52deg); }
  }
  @keyframes ea-thoracic-open {
    0%, 100% { transform: rotate(12deg); }
    45%, 55% { transform: rotate(-108deg); }
  }
  @keyframes ea-shoulder-pass {
    0%, 100% { transform: rotate(-24deg); }
    50% { transform: rotate(165deg); }
  }
  @keyframes ea-pigeon-fold {
    0%, 100% { transform: rotate(-10deg); }
    45%, 55% { transform: rotate(42deg); }
  }
  @keyframes ea-cat-cow-spine {
    0%, 100% { transform: translateY(-10px); }
    50% { transform: translateY(9px); }
  }
  @keyframes ea-child-pose {
    0%, 100% { transform: translate(0px, 0px); }
    45%, 55% { transform: translate(-12px, 12px); }
  }
  @keyframes ea-neck-tilt {
    0%, 100% { transform: rotate(-18deg); }
    50% { transform: rotate(18deg); }
  }
  @keyframes ea-joint-orbit {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  @keyframes ea-foam-roll {
    0%, 100% { transform: translateX(-18px); }
    50% { transform: translateX(18px); }
  }

  /* Fallback & Calming Rest Breathing Keyframes */
  @keyframes ea-breath {
    0%, 100% { transform: translateY(0px) scale(1); }
    50% { transform: translateY(-3px) scale(1.015); }
  }
  @keyframes ea-pulse-ring {
    0%, 100% { transform: scale(0.92); opacity: 0.25; }
    50% { transform: scale(1.12); opacity: 0.7; }
  }
  @keyframes ea-rest-breathe-outer {
    0%, 100% { transform: scale(0.76); opacity: 0.18; }
    50% { transform: scale(1.18); opacity: 0.55; }
  }
  @keyframes ea-rest-breathe-mid {
    0%, 100% { transform: scale(0.78); opacity: 0.35; }
    50% { transform: scale(1.1); opacity: 0.85; }
  }
  @keyframes ea-rest-breathe-core {
    0%, 100% { transform: scale(0.84); opacity: 0.6; }
    50% { transform: scale(1.06); opacity: 1; }
  }
`

/* Reusable SVG Equipment Primitives */
function DumbbellProp({ x = 0, y = 0, vertical = false }) {
  return (
    <g transform={`translate(${x}, ${y}) ${vertical ? 'rotate(90)' : ''}`}>
      <line x1="-8" y1="0" x2="8" y2="0" stroke="var(--theme-secondary)" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="-11" y="-5" width="4" height="10" rx="1.5" fill="var(--theme-secondary)" />
      <rect x="7" y="-5" width="4" height="10" rx="1.5" fill="var(--theme-secondary)" />
    </g>
  )
}

function KettlebellProp({ x = 0, y = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M -5 -4 C -5 -10, 5 -10, 5 -4" fill="none" stroke="var(--theme-secondary)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="0" cy="3" r="6.5" fill="var(--theme-secondary)" fillOpacity="0.88" stroke="var(--theme-surface)" strokeWidth="1" />
    </g>
  )
}

function JointDot({ cx, cy, r = 3, secondary = false }) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill="var(--theme-surface)"
      stroke={secondary ? 'var(--theme-secondary)' : 'var(--theme-primary)'}
      strokeWidth="1.8"
    />
  )
}

function HeadNode({ cx, cy, r = 9.5, facing = 'right' }) {
  const dir = facing === 'left' ? -1 : facing === 'front' ? 0 : 1
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--theme-surface)" stroke="var(--theme-primary)" strokeWidth="2.4" />
      {dir !== 0 ? (
        <line
          x1={cx + dir * 2}
          y1={cy - 1.5}
          x2={cx + dir * (r - 1.5)}
          y2={cy - 1.5}
          stroke="var(--theme-secondary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : (
        <circle cx={cx} cy={cy - 1} r="1.8" fill="var(--theme-secondary)" />
      )}
    </g>
  )
}

/* 1. Push-Up & Dip Rig */
function PushUpDipRig({ variant }) {
  if (variant === 'dip') {
    return (
      <g>
        {/* Bench prop */}
        <rect x="34" y="114" width="52" height="8" rx="3" fill="var(--theme-surface)" stroke="var(--theme-border)" strokeWidth="1.5" />
        <line x1="44" y1="122" x2="44" y2="156" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        <line x1="78" y1="122" x2="78" y2="156" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />

        {/* Extended legs */}
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-dip-body' }}>
          {/* Motion trail */}
          <line x1="94" y1="100" x2="94" y2="128" stroke="var(--theme-secondary)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.5" />
          {/* Legs */}
          <line x1="98" y1="122" x2="184" y2="152" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          <JointDot cx={142} cy={137} r={2.8} />
          {/* Torso */}
          <line x1="98" y1="122" x2="90" y2="82" stroke="var(--theme-primary)" strokeWidth="4.8" strokeLinecap="round" />
          <HeadNode cx={92} cy={68} r={9} facing="right" />
          {/* Upper arm dropping */}
          <g className="ea-piv ea-anim" style={{ transformOrigin: '90px 84px', animationName: 'ea-dip-arm' }}>
            <line x1="90" y1="84" x2="78" y2="100" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
            <JointDot cx={78} cy={100} r={2.8} secondary />
          </g>
          <JointDot cx={98} cy={122} r={3.2} />
          <JointDot cx={90} cy={84} r={3.2} secondary />
        </g>
        {/* Forearm anchored to bench */}
        <line x1="78" y1="114" x2="78" y2="100" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" opacity="0.8" />
        <JointDot cx={78} cy={114} r={2.8} secondary />
        <JointDot cx={184} cy={152} r={2.6} />
      </g>
    )
  }

  if (variant === 'pike') {
    return (
      <g>
        {/* Inverted V / Pike Push-Up */}
        <path d="M 60 152 L 122 64 L 180 152" fill="none" stroke="var(--theme-border)" strokeWidth="1" strokeDasharray="3 4" opacity="0.4" />
        {/* Legs planted */}
        <line x1="60" y1="152" x2="122" y2="66" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
        <JointDot cx={92} cy={109} r={2.8} />
        <JointDot cx={60} cy={152} r={2.6} />
        {/* Upper body & dipping head */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '122px 66px', animationName: 'ea-pike-torso' }}>
          <line x1="122" y1="66" x2="162" y2="112" stroke="var(--theme-primary)" strokeWidth="4.8" strokeLinecap="round" />
          <HeadNode cx={170} cy={123} r={8.8} facing="right" />
          <g className="ea-piv ea-anim" style={{ transformOrigin: '162px 112px', animationName: 'ea-pike-arm' }}>
            <line x1="162" y1="112" x2="178" y2="150" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          </g>
          <JointDot cx={162} cy={112} r={3.2} secondary />
        </g>
        <JointDot cx={122} cy={66} r={3.4} />
        <JointDot cx={178} cy={152} r={2.8} secondary />
      </g>
    )
  }

  // Horizontal, Decline (feet elevated), Incline (hands elevated), Diamond, Wide
  const feetY = variant === 'decline' ? 116 : 152
  const handsY = variant === 'incline' ? 116 : 152
  const feetX = 50
  const shoulderX = 166
  const shoulderY = variant === 'decline' ? 124 : variant === 'incline' ? 92 : 114
  const pivotOrigin = `${feetX}px ${feetY}px`

  return (
    <g>
      {variant === 'decline' && (
        <g>
          <rect x="28" y="116" width="38" height="40" rx="4" fill="var(--theme-surface)" stroke="var(--theme-border)" strokeWidth="1.5" />
        </g>
      )}
      {variant === 'incline' && (
        <g>
          <rect x="164" y="116" width="44" height="40" rx="4" fill="var(--theme-surface)" stroke="var(--theme-border)" strokeWidth="1.5" />
        </g>
      )}
      {variant === 'diamond' && (
        <polygon points="172,146 180,152 172,156 164,152" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.8" opacity="0.85" />
      )}
      {variant === 'wide' && (
        <line x1="152" y1="154" x2="196" y2="154" stroke="var(--theme-secondary)" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      )}

      {/* Pivoting body from feet */}
      <g className="ea-piv ea-anim" style={{ transformOrigin: pivotOrigin, animationName: 'ea-pushup-body' }}>
        {/* Legs + Torso */}
        <line x1={feetX} y1={feetY} x2="108" y2={(feetY + shoulderY) / 2} stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="108" y1={(feetY + shoulderY) / 2} x2={shoulderX} y2={shoulderY} stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={shoulderX + 18} cy={shoulderY - 6} r={9} facing="right" />
        {/* Upper arm */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: `${shoulderX}px ${shoulderY}px`, animationName: 'ea-pushup-upperarm' }}>
          <line
            x1={shoulderX}
            y1={shoulderY}
            x2={shoulderX + (variant === 'wide' ? 14 : 6)}
            y2={(shoulderY + handsY) / 2 + 2}
            stroke="var(--theme-primary)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <JointDot cx={shoulderX + (variant === 'wide' ? 14 : 6)} cy={(shoulderY + handsY) / 2 + 2} r={2.8} secondary />
        </g>
        <JointDot cx={108} cy={(feetY + shoulderY) / 2} r={3} />
        <JointDot cx={shoulderX} cy={shoulderY} r={3.2} secondary />
      </g>

      {/* Fixed contact anchors */}
      <line x1={shoulderX + 8} y1={handsY} x2={shoulderX + 6} y2={(shoulderY + handsY) / 2 + 4} stroke="var(--theme-secondary)" strokeWidth="3.6" strokeLinecap="round" opacity="0.75" />
      <JointDot cx={feetX} cy={feetY} r={2.8} />
      <JointDot cx={shoulderX + 8} cy={handsY} r={2.8} secondary />
    </g>
  )
}

/* 2. Squat & Wall Sit Rig */
function SquatRig({ variant, equipment }) {
  if (variant === 'wall_sit') {
    return (
      <g>
        {/* Wall */}
        <line x1="68" y1="24" x2="68" y2="156" stroke="var(--theme-border)" strokeWidth="4" strokeLinecap="round" />
        <line x1="62" y1="36" x2="68" y2="42" stroke="var(--theme-border)" strokeWidth="1.5" />
        <line x1="62" y1="76" x2="68" y2="82" stroke="var(--theme-border)" strokeWidth="1.5" />
        <line x1="62" y1="116" x2="68" y2="122" stroke="var(--theme-border)" strokeWidth="1.5" />

        {/* Isometric Tension Pulses */}
        <circle cx="104" cy="112" r="14" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.5" className="ea-piv ea-anim" style={{ transformOrigin: '104px 112px', animationName: 'ea-wallsit-pulse' }} />

        <g className="ea-piv ea-anim" style={{ animationName: 'ea-wallsit-breath' }}>
          {/* Torso pressed against wall */}
          <line x1="78" y1="112" x2="78" y2="62" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <HeadNode cx={80} cy={46} r={9.5} facing="right" />
          {/* Arms extended */}
          <line x1="78" y1="68" x2="118" y2="70" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          {/* Thighs horizontal + shins vertical */}
          <line x1="78" y1="112" x2="130" y2="112" stroke="var(--theme-primary)" strokeWidth="4.8" strokeLinecap="round" />
          <line x1="130" y1="112" x2="130" y2="152" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="130" y1="152" x2="144" y2="152" stroke="var(--theme-primary)" strokeWidth="3.5" strokeLinecap="round" />
          <JointDot cx={78} cy={112} r={3.2} />
          <JointDot cx={130} cy={112} r={3.2} secondary />
          <JointDot cx={78} cy={68} r={3} />
          <JointDot cx={130} cy={152} r={2.6} />
        </g>
      </g>
    )
  }

  if (variant === 'calf_raise') {
    return (
      <g>
        {/* Upward motion guide */}
        <line x1="156" y1="142" x2="156" y2="114" stroke="var(--theme-secondary)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.5" />
        <polyline points="152,120 156,114 160,120" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.5" opacity="0.6" />

        {/* Toes anchored */}
        <circle cx="128" cy="153" r="3" fill="var(--theme-secondary)" />
        {/* Lifting body */}
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-calf-raise' }}>
          {/* Calf highlight */}
          <ellipse cx="112" cy="134" rx="5" ry="10" fill="var(--theme-secondary)" fillOpacity="0.22" />
          <line x1="116" y1="150" x2="116" y2="118" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="116" y1="118" x2="116" y2="86" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
          <line x1="116" y1="86" x2="116" y2="46" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <line x1="116" y1="52" x2="112" y2="88" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <HeadNode cx={117} cy={32} r={9.5} facing="right" />
          <JointDot cx={116} cy={118} r={3} />
          <JointDot cx={116} cy={86} r={3.2} />
          <JointDot cx={116} cy={52} r={3} />
          <JointDot cx={116} cy={150} r={2.8} secondary />
          {equipment === 'DUMBBELLS' && <DumbbellProp x={112} y={92} />}
        </g>
        {/* Foot pivoting on ball */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '128px 153px', animationName: 'ea-calf-foot' }}>
          <line x1="114" y1="153" x2="128" y2="153" stroke="var(--theme-primary)" strokeWidth="3.6" strokeLinecap="round" />
        </g>
      </g>
    )
  }

  const isJump = variant === 'jump'
  const hipAnim = isJump ? 'ea-jump-squat-hip' : 'ea-squat-hip'

  return (
    <g className={isJump ? 'ea-piv ea-anim' : ''} style={isJump ? { animationName: 'ea-jump-squat-whole' } : undefined}>
      {isJump && (
        <g opacity="0.45">
          <line x1="168" y1="128" x2="168" y2="96" stroke="var(--theme-secondary)" strokeWidth="1.6" strokeDasharray="3 3" />
          <polyline points="164,102 168,96 172,102" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.6" />
        </g>
      )}
      {/* Grounded feet & shins */}
      <line x1="114" y1="154" x2="132" y2="154" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
      <g className="ea-piv ea-anim" style={{ transformOrigin: '116px 154px', animationName: 'ea-squat-knee' }}>
        <line x1="116" y1="154" x2="118" y2="120" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <JointDot cx={118} cy={120} r={3} />
      </g>
      <JointDot cx={116} cy={154} r={2.6} />

      {/* Moving hip, thigh, torso & equipment */}
      <g className="ea-piv ea-anim" style={{ animationName: hipAnim }}>
        {/* Thigh connecting hip (114, 88) to knee (122, 120) */}
        <line x1="114" y1="88" x2="124" y2="120" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        {/* Band loop above knees for Band Squats */}
        {variant === 'band' && (
          <ellipse cx="122" cy="112" rx="11" ry="4.5" fill="none" stroke="var(--theme-secondary)" strokeWidth="2.6" />
        )}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 88px', animationName: 'ea-squat-torso' }}>
          <line x1="114" y1="88" x2="116" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <HeadNode cx={118} cy={34} r={9.5} facing="right" />
          {variant === 'goblet' ? (
            <g>
              <line x1="116" y1="54" x2="132" y2="68" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
              {equipment === 'KETTLEBELL' ? <KettlebellProp x={136} y={70} /> : <DumbbellProp x={136} y={70} vertical />}
            </g>
          ) : (
            <g className="ea-piv ea-anim" style={{ transformOrigin: '116px 54px', animationName: 'ea-squat-arm' }}>
              <line x1="116" y1="54" x2="114" y2="90" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
            </g>
          )}
          <JointDot cx={116} cy={54} r={3} secondary />
        </g>
        <JointDot cx={114} cy={88} r={3.2} />
      </g>
    </g>
  )
}

/* 3. Lunge & Step-Up Rig */
function LungeRig({ variant, equipment }) {
  if (variant === 'lateral_walk') {
    return (
      <g>
        {/* Side arrows */}
        <line x1="76" y1="164" x2="164" y2="164" stroke="var(--theme-secondary)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.45" />
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-lateral-walk' }}>
          {/* Front-facing athletic quarter-squat */}
          <line x1="120" y1="52" x2="120" y2="92" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <line x1="104" y1="56" x2="136" y2="56" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
          <HeadNode cx={120} cy={38} r={9.5} facing="front" />
          {/* Arms in guard */}
          <line x1="104" y1="56" x2="98" y2="82" stroke="var(--theme-primary)" strokeWidth="3.6" strokeLinecap="round" />
          <line x1="136" y1="56" x2="142" y2="82" stroke="var(--theme-primary)" strokeWidth="3.6" strokeLinecap="round" />
          {/* Left & Right legs stepping */}
          <g className="ea-piv ea-anim" style={{ transformOrigin: '112px 92px', animationName: 'ea-lateral-stride-l' }}>
            <line x1="112" y1="92" x2="104" y2="152" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
            <JointDot cx={108} cy={122} r={2.8} />
            <JointDot cx={104} cy={152} r={2.6} />
          </g>
          <g className="ea-piv ea-anim" style={{ transformOrigin: '128px 92px', animationName: 'ea-lateral-stride-r' }}>
            <line x1="128" y1="92" x2="136" y2="152" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
            <JointDot cx={132} cy={122} r={2.8} />
            <JointDot cx={136} cy={152} r={2.6} />
          </g>
          {/* Resistance band around ankles */}
          <line x1="100" y1="142" x2="140" y2="142" stroke="var(--theme-secondary)" strokeWidth="3" strokeLinecap="round" />
          <JointDot cx={120} cy={92} r={3} />
        </g>
      </g>
    )
  }

  if (variant === 'kickback') {
    return (
      <g>
        {/* Support pillar */}
        <line x1="158" y1="40" x2="158" y2="156" stroke="var(--theme-border)" strokeWidth="3.5" strokeLinecap="round" />
        {/* Standing leg */}
        <line x1="116" y1="92" x2="116" y2="152" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" opacity="0.55" />
        <JointDot cx={116} cy={122} r={2.8} />
        <JointDot cx={116} cy={152} r={2.6} />
        {/* Torso leaning forward holding support */}
        <line x1="116" y1="92" x2="130" y2="54" stroke="var(--theme-primary)" strokeWidth="4.8" strokeLinecap="round" />
        <line x1="130" y1="58" x2="156" y2="68" stroke="var(--theme-primary)" strokeWidth="3.6" strokeLinecap="round" />
        <HeadNode cx={136} cy={40} r={9} facing="right" />
        {/* Kicking leg + Band */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '116px 92px', animationName: 'ea-kickback-leg' }}>
          <line x1="116" y1="92" x2="112" y2="150" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
          <line x1="116" y1="146" x2="112" y2="146" stroke="var(--theme-secondary)" strokeWidth="2.8" />
          <JointDot cx={114} cy={121} r={2.8} secondary />
          <JointDot cx={112} cy={150} r={2.8} secondary />
        </g>
        {/* Elastic band from standing ankle */}
        <line x1="116" y1="146" x2="86" y2="132" stroke="var(--theme-secondary)" strokeWidth="2" strokeDasharray="3 2" opacity="0.7" />
        <JointDot cx={116} cy={92} r={3.2} />
      </g>
    )
  }

  if (variant === 'step_up') {
    return (
      <g>
        {/* Step box */}
        <rect x="132" y="118" width="60" height="38" rx="4" fill="var(--theme-surface)" stroke="var(--theme-border)" strokeWidth="1.8" />
        {/* Stepping body */}
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-stepup-body' }}>
          <line x1="98" y1="90" x2="104" y2="50" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <HeadNode cx={106} cy={36} r={9.5} facing="right" />
          {/* Arms + optional dumbbells */}
          <line x1="104" y1="56" x2="102" y2="92" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          {equipment === 'DUMBBELLS' && <DumbbellProp x={102} y={96} />}
          {/* Lead leg toward box */}
          <line x1="98" y1="90" x2="122" y2="114" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
          <line x1="122" y1="114" x2="114" y2="152" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
          {/* Trail leg */}
          <g className="ea-piv ea-anim" style={{ transformOrigin: '98px 90px', animationName: 'ea-stepup-trail-leg' }}>
            <line x1="98" y1="90" x2="90" y2="152" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
          </g>
          <JointDot cx={98} cy={90} r={3.2} />
          <JointDot cx={122} cy={114} r={3} secondary />
          <JointDot cx={104} cy={56} r={3} />
        </g>
      </g>
    )
  }

  // Standard, Dumbbell, or Kettlebell Lunge
  return (
    <g>
      {/* Front & Rear grounded feet */}
      <JointDot cx={154} cy={153} r={2.8} />
      <JointDot cx={76} cy={153} r={2.8} />

      {/* Front shin */}
      <g className="ea-piv ea-anim" style={{ transformOrigin: '154px 153px', animationName: 'ea-lunge-front-shin' }}>
        <line x1="154" y1="153" x2="148" y2="116" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <JointDot cx={148} cy={116} r={3} />
      </g>

      {/* Dropping torso + hips */}
      <g className="ea-piv ea-anim" style={{ animationName: 'ea-lunge-drop' }}>
        {/* Front thigh */}
        <line x1="112" y1="88" x2="152" y2="116" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        {/* Rear leg */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '112px 88px', animationName: 'ea-lunge-rear-thigh' }}>
          <line x1="112" y1="88" x2="92" y2="120" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" opacity="0.6" />
          <line x1="92" y1="120" x2="76" y2="128" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" opacity="0.6" />
          <JointDot cx={92} cy={120} r={2.8} />
        </g>
        {/* Torso */}
        <line x1="112" y1="88" x2="114" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={116} cy={34} r={9.5} facing="right" />
        {/* Arms + Weights */}
        <line x1="114" y1="54" x2="114" y2="92" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
        {equipment === 'DUMBBELLS' && <DumbbellProp x={114} y={96} />}
        {equipment === 'KETTLEBELL' && <KettlebellProp x={114} y={98} />}
        <JointDot cx={112} cy={88} r={3.2} />
        <JointDot cx={114} cy={54} r={3} secondary />
      </g>
    </g>
  )
}

/* 4. Hinge, Deadlift & Kettlebell Rig */
function HingeRig({ variant, equipment }) {
  if (variant === 'tgu') {
    return (
      <g>
        {/* Ground mat */}
        <line x1="36" y1="153" x2="204" y2="153" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        <g className="ea-piv ea-anim" style={{ transformOrigin: '80px 146px', animationName: 'ea-tgu-body' }}>
          {/* Legs */}
          <line x1="80" y1="146" x2="48" y2="148" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          {/* Torso */}
          <line x1="80" y1="146" x2="126" y2="144" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <HeadNode cx={140} cy={142} r={8.8} facing="up" />
          {/* Locked vertical arm holding Kettlebell */}
          <g className="ea-piv ea-anim" style={{ transformOrigin: '122px 144px', animationName: 'ea-tgu-kb-arm' }}>
            <line x1="122" y1="144" x2="122" y2="104" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
            <KettlebellProp x={122} y={98} />
          </g>
          <JointDot cx={80} cy={146} r={3} />
          <JointDot cx={122} cy={144} r={3} secondary />
        </g>
      </g>
    )
  }

  if (variant === 'swing') {
    return (
      <g>
        {/* Arc guide */}
        <path d="M 108 124 Q 160 120 182 72" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.45" />
        {/* Legs */}
        <line x1="112" y1="154" x2="116" y2="122" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="116" y1="122" x2="108" y2="90" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <JointDot cx={116} cy={122} r={3} />
        <JointDot cx={112} cy={154} r={2.6} />

        {/* Hinging torso & swinging KB arm */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '108px 90px', animationName: 'ea-kb-swing-torso' }}>
          <line x1="108" y1="90" x2="112" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <HeadNode cx={115} cy={34} r={9.2} facing="right" />
          <g className="ea-piv ea-anim" style={{ transformOrigin: '112px 54px', animationName: 'ea-kb-swing-arm' }}>
            <line x1="112" y1="54" x2="112" y2="96" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
            <KettlebellProp x={112} y={104} />
          </g>
          <JointDot cx={112} cy={54} r={3.2} secondary />
        </g>
        <JointDot cx={108} cy={90} r={3.2} />
      </g>
    )
  }

  if (variant === 'clean') {
    return (
      <g>
        {/* Legs */}
        <line x1="116" y1="154" x2="120" y2="120" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="120" x2="114" y2="88" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <JointDot cx={120} cy={120} r={3} />
        <JointDot cx={116} cy={154} r={2.6} />
        {/* Torso + Clean pull */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 88px', animationName: 'ea-kb-clean-body' }}>
          <line x1="114" y1="88" x2="116" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <HeadNode cx={118} cy={34} r={9.2} facing="right" />
          <g className="ea-piv ea-anim" style={{ transformOrigin: '116px 54px', animationName: 'ea-kb-clean-arm' }}>
            <line x1="116" y1="54" x2="124" y2="82" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
            <KettlebellProp x={128} y={84} />
          </g>
          <JointDot cx={116} cy={54} r={3.2} secondary />
        </g>
        <JointDot cx={114} cy={88} r={3.2} />
      </g>
    )
  }

  // Single Leg Deadlift, Romanian Deadlift, Kettlebell Deadlift
  const isSingleLeg = variant === 'single_leg'
  return (
    <g>
      {/* Support leg */}
      <line x1="116" y1="154" x2="116" y2="122" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="116" y1="122" x2="112" y2="90" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
      <JointDot cx={116} cy={122} r={3} />
      <JointDot cx={116} cy={154} r={2.6} />

      <g className="ea-piv ea-anim" style={{ animationName: isSingleLeg ? '' : 'ea-hinge-hipshift' }}>
        {isSingleLeg && (
          <g className="ea-piv ea-anim" style={{ transformOrigin: '112px 90px', animationName: 'ea-sldl-leg' }}>
            <line x1="112" y1="90" x2="110" y2="150" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
            <JointDot cx={110} cy={150} r={2.6} secondary />
          </g>
        )}
        {/* Hinging torso */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '112px 90px', animationName: 'ea-hinge-torso' }}>
          <line x1="112" y1="90" x2="114" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <HeadNode cx={116} cy={34} r={9.2} facing="right" />
          {/* Arms reaching down toward shins/floor */}
          <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 54px', animationName: 'ea-squat-arm' }}>
            <line x1="114" y1="54" x2="118" y2="94" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
            {equipment === 'KETTLEBELL' && <KettlebellProp x={118} y={102} />}
            {equipment === 'DUMBBELLS' && <DumbbellProp x={118} y={98} />}
          </g>
          <JointDot cx={114} cy={54} r={3.2} secondary />
        </g>
        <JointDot cx={112} cy={90} r={3.2} />
      </g>
    </g>
  )
}

/* 5. Row, Pull & Back Rig */
function RowBackRig({ variant, equipment }) {
  if (variant === 'doorframe') {
    return (
      <g>
        {/* Doorframe */}
        <line x1="184" y1="24" x2="184" y2="156" stroke="var(--theme-border)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="180" cy="86" r="3.5" fill="var(--theme-secondary)" />
        {/* Leaning body pivoting from ankles */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '164px 153px', animationName: 'ea-doorframe-body' }}>
          <line x1="164" y1="153" x2="160" y2="118" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="160" y1="118" x2="156" y2="86" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
          <line x1="156" y1="86" x2="152" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <HeadNode cx={152} cy={34} r={9} facing="right" />
          <line x1="154" y1="56" x2="178" y2="84" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={154} cy={56} r={3} secondary />
          <JointDot cx={156} cy={86} r={3} />
        </g>
        <JointDot cx={164} cy={153} r={2.8} />
      </g>
    )
  }

  if (variant === 'band_row' || variant === 'face_pull') {
    const anchorY = variant === 'face_pull' ? 54 : 88
    const handAnim = variant === 'face_pull' ? 'ea-face-pull-arm' : 'ea-band-row-arm'
    return (
      <g>
        {/* Anchor post */}
        <line x1="202" y1="26" x2="202" y2="156" stroke="var(--theme-border)" strokeWidth="4" strokeLinecap="round" />
        {/* Standing figure */}
        <line x1="88" y1="153" x2="90" y2="120" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="90" y1="120" x2="88" y2="88" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="88" y1="88" x2="88" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={90} cy={34} r={9.2} facing="right" />
        <JointDot cx={88} cy={88} r={3} />
        <JointDot cx={88} cy={153} r={2.6} />

        {/* Animated rowing arm + stretching band */}
        <g className="ea-piv ea-anim" style={{ animationName: handAnim }}>
          <line x1="88" y1="56" x2="124" y2={variant === 'face_pull' ? 48 : 82} stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="124" y1={variant === 'face_pull' ? 48 : 82} x2="202" y2={anchorY} stroke="var(--theme-secondary)" strokeWidth="2.6" />
          <JointDot cx={124} cy={variant === 'face_pull' ? 48 : 82} r={3} secondary />
        </g>
        <JointDot cx={88} cy={56} r={3} />
        <circle cx="202" cy={anchorY} r="3.2" fill="var(--theme-secondary)" />
      </g>
    )
  }

  if (variant === 'pull_apart') {
    return (
      <g>
        {/* Front-facing upper body */}
        <line x1="120" y1="153" x2="112" y2="96" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="153" x2="128" y2="96" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" opacity="0.65" />
        <line x1="120" y1="96" x2="120" y2="52" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="102" y1="56" x2="138" y2="56" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <HeadNode cx={120} cy={38} r={9.5} facing="front" />

        {/* Left & right arms pulling apart horizontally */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '102px 56px', animationName: 'ea-pull-apart-l' }}>
          <line x1="102" y1="56" x2="62" y2="58" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={62} cy={58} r={2.8} secondary />
        </g>
        <g className="ea-piv ea-anim" style={{ transformOrigin: '138px 56px', animationName: 'ea-pull-apart-r' }}>
          <line x1="138" y1="56" x2="178" y2="58" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={178} cy={58} r={2.8} secondary />
        </g>
        {/* Band across chest */}
        <line x1="70" y1="64" x2="170" y2="64" stroke="var(--theme-secondary)" strokeWidth="2.8" strokeDasharray="4 2" />
        <JointDot cx={102} cy={56} r={3} />
        <JointDot cx={138} cy={56} r={3} />
      </g>
    )
  }

  if (variant === 'shrug') {
    return (
      <g>
        {/* Front-facing standing legs */}
        <line x1="110" y1="96" x2="108" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="130" y1="96" x2="132" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="96" x2="120" y2="52" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <HeadNode cx={120} cy={36} r={9.5} facing="front" />
        {/* Elevating shoulder girdle + dumbbells */}
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-shrug-lift' }}>
          <line x1="100" y1="56" x2="140" y2="56" stroke="var(--theme-secondary)" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="100" y1="56" x2="96" y2="100" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="140" y1="56" x2="144" y2="100" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <DumbbellProp x={96} y={104} />
          <DumbbellProp x={144} y={104} />
          <JointDot cx={100} cy={56} r={3} secondary />
          <JointDot cx={140} cy={56} r={3} secondary />
        </g>
        <JointDot cx={120} cy={96} r={3} />
      </g>
    )
  }

  if (variant === 'superman') {
    return (
      <g>
        {/* Mat */}
        <line x1="34" y1="150" x2="206" y2="150" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Lower body lifting */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 144px', animationName: 'ea-superman-lower' }}>
          <line x1="114" y1="144" x2="48" y2="144" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
          <JointDot cx={80} cy={144} r={2.8} />
          <JointDot cx={48} cy={144} r={2.6} />
        </g>
        {/* Upper body & extended arms lifting */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 144px', animationName: 'ea-superman-upper' }}>
          <line x1="114" y1="144" x2="156" y2="142" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <line x1="156" y1="142" x2="196" y2="136" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <HeadNode cx={162} cy={130} r={8.5} facing="right" />
          <JointDot cx={156} cy={142} r={3} secondary />
        </g>
        <JointDot cx={114} cy={144} r={3.2} />
      </g>
    )
  }

  if (variant === 'snow_angel') {
    return (
      <g>
        {/* Top-down prone silhouette for wide snow angel arc */}
        <path d="M 54 64 Q 120 28 186 64" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.4" />
        <line x1="112" y1="106" x2="110" y2="150" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="128" y1="106" x2="130" y2="150" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="106" x2="120" y2="64" stroke="var(--theme-primary)" strokeWidth="5.4" strokeLinecap="round" />
        <line x1="102" y1="68" x2="138" y2="68" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <HeadNode cx={120} cy={48} r={9} facing="front" />
        {/* Wide sweeping arms */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '102px 68px', animationName: 'ea-snow-angel-l' }}>
          <line x1="102" y1="68" x2="64" y2="76" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={64} cy={76} r={2.6} secondary />
        </g>
        <g className="ea-piv ea-anim" style={{ transformOrigin: '138px 68px', animationName: 'ea-snow-angel-r' }}>
          <line x1="138" y1="68" x2="176" y2="76" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={176} cy={76} r={2.6} secondary />
        </g>
        <JointDot cx={102} cy={68} r={3} />
        <JointDot cx={138} cy={68} r={3} />
      </g>
    )
  }

  // Single-arm or Bent-over Dumbbell / Kettlebell Row
  const isBent = variant === 'bent_row'
  return (
    <g>
      {/* Athletic hinged stance */}
      <line x1="100" y1="154" x2="108" y2="122" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="108" y1="122" x2="98" y2="90" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
      {!isBent && (
        <line x1="116" y1="154" x2="122" y2="122" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" opacity="0.45" />
      )}
      <line x1="98" y1="90" x2="138" y2="68" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
      <HeadNode cx={150} cy={60} r={9} facing="right" />
      {!isBent && (
        <line x1="134" y1="70" x2="122" y2="108" stroke="var(--theme-primary)" strokeWidth="3.5" strokeLinecap="round" opacity="0.45" />
      )}

      {/* Rowing arm */}
      <g className="ea-piv ea-anim" style={{ transformOrigin: '136px 70px', animationName: 'ea-row-arm' }}>
        <line x1="136" y1="70" x2="138" y2="100" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <g className="ea-piv ea-anim" style={{ transformOrigin: '138px 100px', animationName: 'ea-row-forearm' }}>
          <line x1="138" y1="100" x2="140" y2="128" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          {equipment === 'KETTLEBELL' ? <KettlebellProp x={140} y={134} /> : <DumbbellProp x={140} y={132} />}
        </g>
        <JointDot cx={138} cy={100} r={2.8} secondary />
      </g>
      <JointDot cx={98} cy={90} r={3.2} />
      <JointDot cx={136} cy={70} r={3.2} secondary />
      <JointDot cx={108} cy={122} r={2.8} />
      <JointDot cx={100} cy={154} r={2.6} />
    </g>
  )
}

/* 6. Press, Fly, Raise & Arm Isolation Rig */
function PressArmRig({ variant, equipment }) {
  if (variant === 'chest_fly') {
    return (
      <g>
        {/* Bench */}
        <rect x="64" y="114" width="112" height="10" rx="3" fill="var(--theme-surface)" stroke="var(--theme-border)" strokeWidth="1.6" />
        <line x1="82" y1="124" x2="82" y2="154" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        <line x1="158" y1="124" x2="158" y2="154" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Supine silhouette (head-on perspective at chest) */}
        <line x1="120" y1="112" x2="120" y2="92" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="120" cy="84" r="8" fill="var(--theme-surface)" stroke="var(--theme-primary)" strokeWidth="2.2" />
        {/* Fly arc arms */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '108px 94px', animationName: 'ea-fly-l' }}>
          <line x1="108" y1="94" x2="108" y2="50" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <DumbbellProp x={108} y={46} />
        </g>
        <g className="ea-piv ea-anim" style={{ transformOrigin: '132px 94px', animationName: 'ea-fly-r' }}>
          <line x1="132" y1="94" x2="132" y2="50" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <DumbbellProp x={132} y={46} />
        </g>
        <JointDot cx={108} cy={94} r={2.8} secondary />
        <JointDot cx={132} cy={94} r={2.8} secondary />
      </g>
    )
  }

  if (variant === 'chest_press') {
    return (
      <g>
        {/* Band anchor behind */}
        <line x1="42" y1="28" x2="42" y2="156" stroke="var(--theme-border)" strokeWidth="4" strokeLinecap="round" />
        {/* Split-stance standing */}
        <line x1="110" y1="90" x2="94" y2="153" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
        <line x1="110" y1="90" x2="126" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="110" y1="90" x2="112" y2="50" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={114} cy={36} r={9.2} facing="right" />

        <g className="ea-piv ea-anim" style={{ animationName: 'ea-chest-press' }}>
          <line x1="112" y1="58" x2="138" y2="66" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <line x1="42" y1="66" x2="138" y2="66" stroke="var(--theme-secondary)" strokeWidth="2.5" />
          <JointDot cx={138} cy={66} r={3} secondary />
        </g>
        <JointDot cx={112} cy={58} r={3} />
        <circle cx="42" cy="66" r="3.2" fill="var(--theme-secondary)" />
      </g>
    )
  }

  if (variant === 'lateral_raise' || variant === 'arm_circles') {
    const isCircle = variant === 'arm_circles'
    return (
      <g>
        {/* Front-facing standing */}
        <line x1="112" y1="96" x2="108" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="128" y1="96" x2="132" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="96" x2="120" y2="52" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="102" y1="56" x2="138" y2="56" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <HeadNode cx={120} cy={38} r={9.5} facing="front" />

        {isCircle ? (
          <>
            <circle cx="66" cy="56" r="12" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.5" />
            <circle cx="174" cy="56" r="12" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.5" />
            <g className="ea-piv ea-anim-linear" style={{ transformOrigin: '102px 56px', animationName: 'ea-arm-circle-l' }}>
              <line x1="102" y1="56" x2="62" y2="56" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
              <JointDot cx={62} cy={56} r={2.8} secondary />
            </g>
            <g className="ea-piv ea-anim-linear" style={{ transformOrigin: '138px 56px', animationName: 'ea-arm-circle-r' }}>
              <line x1="138" y1="56" x2="178" y2="56" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
              <JointDot cx={178} cy={56} r={2.8} secondary />
            </g>
          </>
        ) : (
          <>
            <g className="ea-piv ea-anim" style={{ transformOrigin: '102px 56px', animationName: 'ea-lat-raise-l' }}>
              <line x1="102" y1="56" x2="96" y2="100" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
              <DumbbellProp x={96} y={104} />
            </g>
            <g className="ea-piv ea-anim" style={{ transformOrigin: '138px 56px', animationName: 'ea-lat-raise-r' }}>
              <line x1="138" y1="56" x2="144" y2="100" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
              <DumbbellProp x={144} y={104} />
            </g>
          </>
        )}
        <JointDot cx={102} cy={56} r={3} secondary />
        <JointDot cx={138} cy={56} r={3} secondary />
        <JointDot cx={120} cy={96} r={3} />
      </g>
    )
  }

  if (variant === 'front_raise') {
    return (
      <g>
        <line x1="112" y1="153" x2="114" y2="120" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="114" y1="120" x2="112" y2="88" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="112" y1="88" x2="112" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={114} cy={34} r={9.2} facing="right" />
        <g className="ea-piv ea-anim" style={{ transformOrigin: '112px 54px', animationName: 'ea-front-raise' }}>
          <line x1="112" y1="54" x2="112" y2="96" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <DumbbellProp x={112} y={100} />
        </g>
        <JointDot cx={112} cy={54} r={3.2} secondary />
        <JointDot cx={112} cy={88} r={3} />
      </g>
    )
  }

  if (variant === 'halo') {
    return (
      <g>
        {/* Front-facing upper body with halo orbit */}
        <line x1="112" y1="100" x2="108" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="128" y1="100" x2="132" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="100" x2="120" y2="56" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <ellipse cx="120" cy="40" rx="22" ry="15" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.55" />
        <HeadNode cx={120} cy={40} r={9.5} facing="front" />
        <g className="ea-piv ea-anim-linear" style={{ animationName: 'ea-halo-orbit' }}>
          <KettlebellProp x={120} y={40} scale={0.95} />
        </g>
        <JointDot cx={102} cy={60} r={3} />
        <JointDot cx={138} cy={60} r={3} />
      </g>
    )
  }

  if (variant === 'bicep_curl' || variant === 'hammer_curl' || variant === 'band_curl') {
    const isBand = variant === 'band_curl'
    const isHammer = variant === 'hammer_curl'
    return (
      <g>
        {/* Standing side view */}
        <line x1="112" y1="153" x2="114" y2="120" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="114" y1="120" x2="112" y2="88" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="112" y1="88" x2="112" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={114} cy={34} r={9.2} facing="right" />
        {/* Upper arm pinned at side */}
        <line x1="112" y1="54" x2="114" y2="86" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        {/* Band anchored under foot */}
        {isBand && (
          <line x1="114" y1="153" x2="128" y2="114" stroke="var(--theme-secondary)" strokeWidth="2.4" strokeDasharray="4 2" opacity="0.7" />
        )}
        {/* Curling forearm */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 86px', animationName: 'ea-bicep-curl' }}>
          <line x1="114" y1="86" x2="118" y2="118" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          {isBand ? (
            <JointDot cx={118} cy={118} r={3.2} secondary />
          ) : (
            <DumbbellProp x={118} y={120} vertical={isHammer} />
          )}
        </g>
        <JointDot cx={114} cy={86} r={3.2} secondary />
        <JointDot cx={112} cy={54} r={3} />
        <JointDot cx={112} cy={153} r={2.6} />
      </g>
    )
  }

  if (variant === 'tricep_extension') {
    return (
      <g>
        {/* Standing side view */}
        <line x1="114" y1="153" x2="116" y2="120" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="116" y1="120" x2="114" y2="88" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="114" y1="88" x2="114" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={116} cy={34} r={9} facing="right" />
        {/* Upper arm locked vertically overhead */}
        <line x1="114" y1="54" x2="114" y2="24" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
        {/* Forearm extending behind head -> straight up */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 24px', animationName: 'ea-tricep-ext' }}>
          <line x1="114" y1="24" x2="90" y2="38" stroke="var(--theme-primary)" strokeWidth="3.6" strokeLinecap="round" />
          <DumbbellProp x={86} y={40} vertical />
        </g>
        <JointDot cx={114} cy={24} r={3.2} secondary />
        <JointDot cx={114} cy={54} r={3} />
      </g>
    )
  }

  if (variant === 'tricep_pushdown') {
    return (
      <g>
        {/* High band anchor */}
        <line x1="196" y1="22" x2="196" y2="156" stroke="var(--theme-border)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="196" cy="28" r="3.2" fill="var(--theme-secondary)" />
        {/* Standing */}
        <line x1="100" y1="153" x2="102" y2="120" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="102" y1="120" x2="100" y2="88" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="100" y1="88" x2="100" y2="48" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={102} cy={34} r={9} facing="right" />
        {/* Upper arm pinned */}
        <line x1="100" y1="54" x2="102" y2="86" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
        {/* Band line */}
        <line x1="196" y1="28" x2="126" y2="86" stroke="var(--theme-secondary)" strokeWidth="2.2" opacity="0.65" />
        {/* Forearm pushing down */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '102px 86px', animationName: 'ea-tricep-pushdown' }}>
          <line x1="102" y1="86" x2="132" y2="90" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={132} cy={90} r={3} secondary />
        </g>
        <JointDot cx={102} cy={86} r={3.2} secondary />
      </g>
    )
  }

  // Overhead Press (Dumbbell, Kettlebell, Band Shoulder Press)
  const isBandPress = variant === 'band_press'
  return (
    <g>
      {/* Front-facing standing */}
      <line x1="110" y1="98" x2="104" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="130" y1="98" x2="136" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="120" y1="98" x2="120" y2="56" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
      <line x1="100" y1="60" x2="140" y2="60" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
      <HeadNode cx={120} cy={42} r={9.2} facing="front" />

      {isBandPress && (
        <>
          <line x1="104" y1="153" x2="90" y2="62" stroke="var(--theme-secondary)" strokeWidth="2.2" strokeDasharray="4 2" opacity="0.7" />
          <line x1="136" y1="153" x2="150" y2="62" stroke="var(--theme-secondary)" strokeWidth="2.2" strokeDasharray="4 2" opacity="0.7" />
        </>
      )}

      {/* Left & Right pressing hands */}
      <g className="ea-piv ea-anim" style={{ animationName: 'ea-press-l' }}>
        <line x1="100" y1="60" x2="90" y2="56" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
        {equipment === 'KETTLEBELL' ? <KettlebellProp x={88} y={50} scale={0.85} /> : isBandPress ? <JointDot cx={90} cy={56} r={3.2} secondary /> : <DumbbellProp x={88} y={54} />}
      </g>
      <g className="ea-piv ea-anim" style={{ animationName: 'ea-press-r' }}>
        <line x1="140" y1="60" x2="150" y2="56" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
        {equipment === 'KETTLEBELL' ? <KettlebellProp x={152} y={50} scale={0.85} /> : isBandPress ? <JointDot cx={150} cy={56} r={3.2} secondary /> : <DumbbellProp x={152} y={54} />}
      </g>
      <JointDot cx={100} cy={60} r={3} />
      <JointDot cx={140} cy={60} r={3} />
      <JointDot cx={120} cy={98} r={3} />
    </g>
  )
}

/* 7. Core & Floor Rig */
function CoreFloorRig({ variant }) {
  if (variant === 'side_plank') {
    return (
      <g>
        {/* Floor mat */}
        <line x1="44" y1="152" x2="196" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Oblique tension pulse */}
        <circle cx="120" cy="128" r="14" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.5" className="ea-piv ea-anim" style={{ transformOrigin: '120px 128px', animationName: 'ea-wallsit-pulse' }} />
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-plank-brace' }}>
          {/* Supporting forearm */}
          <line x1="58" y1="150" x2="72" y2="150" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" />
          <line x1="72" y1="150" x2="72" y2="114" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
          {/* Straight diagonal body line from feet to shoulder */}
          <line x1="176" y1="150" x2="72" y2="114" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          {/* Top arm reaching up */}
          <line x1="72" y1="114" x2="72" y2="74" stroke="var(--theme-secondary)" strokeWidth="3.6" strokeLinecap="round" />
          <HeadNode cx={56} cy={104} r={8.8} facing="left" />
          <JointDot cx={72} cy={114} r={3.2} secondary />
          <JointDot cx={124} cy={132} r={3} />
          <JointDot cx={176} cy={150} r={2.6} />
          <JointDot cx={72} cy={74} r={2.8} secondary />
        </g>
      </g>
    )
  }

  if (variant === 'plank') {
    return (
      <g>
        <line x1="40" y1="152" x2="200" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Core stability ring */}
        <circle cx="114" cy="130" r="14" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.5" className="ea-piv ea-anim" style={{ transformOrigin: '114px 130px', animationName: 'ea-wallsit-pulse' }} />
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-plank-brace' }}>
          {/* Forearm on mat */}
          <line x1="156" y1="150" x2="174" y2="150" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" />
          <line x1="156" y1="150" x2="158" y2="118" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
          {/* Body line */}
          <line x1="54" y1="150" x2="108" y2="134" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
          <line x1="108" y1="134" x2="158" y2="118" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
          <HeadNode cx={176} cy={112} r={9} facing="right" />
          <JointDot cx={54} cy={150} r={2.6} />
          <JointDot cx={108} cy={134} r={3.2} />
          <JointDot cx={158} cy={118} r={3.2} secondary />
          <JointDot cx={156} cy={150} r={2.8} secondary />
        </g>
      </g>
    )
  }

  if (variant === 'crunch') {
    return (
      <g>
        <line x1="44" y1="152" x2="196" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Bent legs anchored */}
        <line x1="116" y1="148" x2="148" y2="116" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="148" y1="116" x2="168" y2="150" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <JointDot cx={148} cy={116} r={3} />
        <JointDot cx={168} cy={150} r={2.6} />
        {/* Curling upper torso */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '116px 148px', animationName: 'ea-crunch-torso' }}>
          <line x1="116" y1="148" x2="74" y2="146" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
          <HeadNode cx={58} cy={142} r={9} facing="up" />
          <line x1="76" y1="144" x2="62" y2="132" stroke="var(--theme-secondary)" strokeWidth="3.4" strokeLinecap="round" />
          <JointDot cx={74} cy={146} r={3} secondary />
        </g>
        <JointDot cx={116} cy={148} r={3.2} />
      </g>
    )
  }

  if (variant === 'bicycle') {
    return (
      <g>
        <line x1="40" y1="152" x2="200" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Twisting torso */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 146px', animationName: 'ea-bicycle-twist' }}>
          <line x1="114" y1="146" x2="76" y2="144" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
          <HeadNode cx={62} cy={140} r={8.8} facing="up" />
          <line x1="78" y1="142" x2="90" y2="128" stroke="var(--theme-secondary)" strokeWidth="3.4" strokeLinecap="round" />
        </g>
        {/* Alternating bicycle legs */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 146px', animationName: 'ea-bicycle-knee-a' }}>
          <line x1="114" y1="146" x2="156" y2="128" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
          <JointDot cx={156} cy={128} r={2.8} secondary />
        </g>
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 146px', animationName: 'ea-bicycle-knee-b' }}>
          <line x1="114" y1="146" x2="158" y2="132" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
          <JointDot cx={158} cy={132} r={2.8} />
        </g>
        <JointDot cx={114} cy={146} r={3.2} />
      </g>
    )
  }

  if (variant === 'leg_raise') {
    return (
      <g>
        <line x1="40" y1="152" x2="200" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Arc guide */}
        <path d="M 60 138 Q 66 94 114 86" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.45" />
        {/* Flat supine torso */}
        <line x1="120" y1="148" x2="168" y2="148" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <HeadNode cx={182} cy={144} r={8.8} facing="up" />
        {/* Raising straight legs */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '120px 148px', animationName: 'ea-leg-raise' }}>
          <line x1="120" y1="148" x2="54" y2="146" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
          <JointDot cx={88} cy={147} r={2.8} />
          <JointDot cx={54} cy={146} r={2.8} secondary />
        </g>
        <JointDot cx={120} cy={148} r={3.2} />
      </g>
    )
  }

  if (variant === 'mountain_climber') {
    return (
      <g>
        <line x1="36" y1="152" x2="204" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* High plank upper body */}
        <line x1="164" y1="150" x2="158" y2="108" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <line x1="104" y1="122" x2="158" y2="108" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <HeadNode cx={174} cy={100} r={9} facing="right" />
        {/* Alternating driving knees */}
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-climber-a' }}>
          <line x1="104" y1="122" x2="56" y2="150" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
          <JointDot cx={80} cy={136} r={2.8} secondary />
          <JointDot cx={56} cy={150} r={2.6} />
        </g>
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-climber-b' }}>
          <line x1="104" y1="122" x2="56" y2="150" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
          <JointDot cx={80} cy={136} r={2.8} />
        </g>
        <JointDot cx={104} cy={122} r={3.2} />
        <JointDot cx={158} cy={108} r={3.2} secondary />
        <JointDot cx={164} cy={150} r={2.8} />
      </g>
    )
  }

  if (variant === 'russian_twist') {
    return (
      <g>
        <line x1="50" y1="152" x2="190" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* V-sit legs hovered */}
        <line x1="112" y1="146" x2="144" y2="116" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="144" y1="116" x2="162" y2="132" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <JointDot cx={144} cy={116} r={2.8} />
        {/* Leaned back torso */}
        <line x1="112" y1="146" x2="90" y2="102" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <HeadNode cx={84} cy={88} r={9} facing="right" />
        {/* Twisting arms/hands arc */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '94px 108px', animationName: 'ea-russian-twist' }}>
          <line x1="94" y1="108" x2="120" y2="112" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={122} cy={112} r={4} secondary />
        </g>
        <JointDot cx={112} cy={146} r={3.2} />
        <JointDot cx={94} cy={108} r={3} />
      </g>
    )
  }

  if (variant === 'dead_bug') {
    return (
      <g>
        <line x1="40" y1="152" x2="200" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Supine flat torso */}
        <line x1="110" y1="148" x2="158" y2="148" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <HeadNode cx={174} cy={144} r={8.8} facing="up" />
        {/* Stationary opposite limb pair (subtle) */}
        <line x1="146" y1="148" x2="146" y2="110" stroke="var(--theme-primary)" strokeWidth="3.4" strokeLinecap="round" opacity="0.4" />
        <line x1="110" y1="148" x2="110" y2="118" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" opacity="0.4" />
        {/* Active contralateral arm lowering overhead & leg extending */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '146px 148px', animationName: 'ea-deadbug-arm-a' }}>
          <line x1="146" y1="148" x2="146" y2="106" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={146} cy={106} r={2.8} secondary />
        </g>
        <g className="ea-piv ea-anim" style={{ transformOrigin: '110px 148px', animationName: 'ea-deadbug-leg-a' }}>
          <line x1="110" y1="148" x2="66" y2="144" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
          <JointDot cx={66} cy={144} r={2.8} secondary />
        </g>
        <JointDot cx={110} cy={148} r={3.2} />
        <JointDot cx={146} cy={148} r={3} />
      </g>
    )
  }

  // Glute Bridges
  return (
    <g>
      <line x1="40" y1="152" x2="200" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
      {/* Anchored shoulders & feet */}
      <HeadNode cx={58} cy={144} r={8.8} facing="up" />
      <JointDot cx={74} cy={148} r={3} />
      <JointDot cx={170} cy={150} r={2.8} />
      {/* Thrusting hips + thigh/torso */}
      <g className="ea-piv ea-anim" style={{ animationName: 'ea-bridge-hip' }}>
        <line x1="74" y1="148" x2="118" y2="146" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <line x1="118" y1="146" x2="150" y2="124" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="150" y1="124" x2="170" y2="150" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <JointDot cx={118} cy={146} r={3.4} secondary />
        <JointDot cx={150} cy={124} r={3} />
      </g>
    </g>
  )
}

/* 8. Jump Rope & Cardio/HIIT Rig */
function CardioHiitRig({ variant }) {
  if (variant.startsWith('jump_rope')) {
    const isDouble = variant === 'jump_rope_double'
    const isSingle = variant === 'jump_rope_single'
    const isBoxer = variant === 'jump_rope_boxer'
    return (
      <g>
        {/* Rotating Rope Arc */}
        <g className="ea-piv ea-anim-linear" style={{ transformOrigin: '120px 84px', animationName: isDouble ? 'ea-rope-double' : 'ea-rope-sweep' }}>
          <path
            d="M 88 86 Q 120 166 152 86"
            fill="none"
            stroke="var(--theme-secondary)"
            strokeWidth={isDouble ? '2.8' : '2.2'}
            strokeDasharray={isDouble ? '5 3' : undefined}
          />
          {isDouble && (
            <path d="M 88 86 Q 120 154 152 86" fill="none" stroke="var(--theme-primary)" strokeWidth="1.4" opacity="0.55" />
          )}
        </g>

        {/* Bouncing Jumper */}
        <g className="ea-piv ea-anim" style={{ animationName: isBoxer ? 'ea-hop-boxer' : 'ea-hop' }}>
          <line x1="120" y1="96" x2="120" y2="54" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
          <line x1="104" y1="58" x2="136" y2="58" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
          <HeadNode cx={120} cy={40} r={9.5} facing="front" />
          {/* Arms holding handles */}
          <line x1="104" y1="58" x2="90" y2="86" stroke="var(--theme-primary)" strokeWidth="3.6" strokeLinecap="round" />
          <line x1="136" y1="58" x2="150" y2="86" stroke="var(--theme-primary)" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="88" cy="86" r="3" fill="var(--theme-secondary)" />
          <circle cx="152" cy="86" r="3" fill="var(--theme-secondary)" />
          {/* Legs */}
          <line x1="114" y1="96" x2="112" y2="148" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          {isSingle ? (
            <polyline points="126,96 138,118 128,130" fill="none" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <line x1="126" y1="96" x2="128" y2="148" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          )}
          <JointDot cx={120} cy={96} r={3} />
        </g>
      </g>
    )
  }

  if (variant === 'burpee') {
    return (
      <g>
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-burpee-whole' }}>
          <g className="ea-piv ea-anim" style={{ transformOrigin: '120px 92px', animationName: 'ea-burpee-body' }}>
            <line x1="120" y1="92" x2="120" y2="134" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
            <line x1="120" y1="92" x2="120" y2="54" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
            <line x1="120" y1="58" x2="124" y2="26" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
            <HeadNode cx={120} cy={40} r={9} facing="right" />
            <JointDot cx={120} cy={92} r={3.2} />
            <JointDot cx={120} cy={58} r={3} secondary />
          </g>
        </g>
      </g>
    )
  }

  if (variant === 'high_knees') {
    return (
      <g>
        <line x1="116" y1="94" x2="116" y2="52" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={118} cy={38} r={9.2} facing="right" />
        {/* Pumping arms */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '116px 58px', animationName: 'ea-walk-swing-a' }}>
          <polyline points="116,58 110,82 128,82" fill="none" stroke="var(--theme-secondary)" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* Driving knees */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '116px 94px', animationName: 'ea-high-knee-a' }}>
          <polyline points="116,94 128,122 122,150" fill="none" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g className="ea-piv ea-anim" style={{ transformOrigin: '116px 94px', animationName: 'ea-high-knee-b' }}>
          <polyline points="116,94 128,122 122,150" fill="none" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
        </g>
        <JointDot cx={116} cy={94} r={3.2} />
        <JointDot cx={116} cy={58} r={3} secondary />
      </g>
    )
  }

  if (variant === 'jumping_jacks') {
    return (
      <g>
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-hop' }}>
          <line x1="120" y1="96" x2="120" y2="54" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
          <line x1="102" y1="58" x2="138" y2="58" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
          <HeadNode cx={120} cy={40} r={9.5} facing="front" />
          <g className="ea-piv ea-anim" style={{ transformOrigin: '102px 58px', animationName: 'ea-jack-arm-l' }}>
            <line x1="102" y1="58" x2="94" y2="100" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          </g>
          <g className="ea-piv ea-anim" style={{ transformOrigin: '138px 58px', animationName: 'ea-jack-arm-r' }}>
            <line x1="138" y1="58" x2="146" y2="100" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          </g>
          <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 96px', animationName: 'ea-jack-leg-l' }}>
            <line x1="114" y1="96" x2="112" y2="152" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          </g>
          <g className="ea-piv ea-anim" style={{ transformOrigin: '126px 96px', animationName: 'ea-jack-leg-r' }}>
            <line x1="126" y1="96" x2="128" y2="152" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          </g>
          <JointDot cx={120} cy={96} r={3} />
          <JointDot cx={102} cy={58} r={3} secondary />
          <JointDot cx={138} cy={58} r={3} secondary />
        </g>
      </g>
    )
  }

  if (variant === 'box_jump') {
    return (
      <g>
        {/* Plyo Box */}
        <rect x="136" y="108" width="58" height="48" rx="4" fill="var(--theme-surface)" stroke="var(--theme-border)" strokeWidth="1.8" />
        {/* Jump arc trail */}
        <path d="M 88 94 Q 124 44 162 56" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.45" />
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-box-jump' }}>
          <line x1="88" y1="152" x2="94" y2="122" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="94" y1="122" x2="88" y2="92" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
          <line x1="88" y1="92" x2="92" y2="54" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <line x1="92" y1="58" x2="114" y2="66" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <HeadNode cx={94} cy={40} r={9} facing="right" />
          <JointDot cx={88} cy={92} r={3} />
          <JointDot cx={92} cy={58} r={3} secondary />
        </g>
      </g>
    )
  }

  if (variant === 'shadow_boxing') {
    return (
      <g>
        {/* Boxer stance */}
        <line x1="106" y1="92" x2="88" y2="152" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" opacity="0.65" />
        <line x1="106" y1="92" x2="128" y2="152" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="106" y1="92" x2="110" y2="52" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <HeadNode cx={112} cy={38} r={9.2} facing="right" />
        {/* Alternating jab/cross */}
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-punch-a' }}>
          <line x1="110" y1="58" x2="136" y2="56" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="139" cy="56" r="4" fill="var(--theme-secondary)" />
        </g>
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-punch-b' }}>
          <line x1="110" y1="62" x2="132" y2="62" stroke="var(--theme-secondary)" strokeWidth="3.6" strokeLinecap="round" opacity="0.7" />
          <circle cx="135" cy="62" r="3.6" fill="var(--theme-primary)" opacity="0.75" />
        </g>
        <JointDot cx={110} cy={58} r={3} />
        <JointDot cx={106} cy={92} r={3} />
      </g>
    )
  }

  if (variant === 'bear_crawl') {
    return (
      <g>
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-bear-crawl' }}>
          <line x1="86" y1="112" x2="150" y2="112" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
          <HeadNode cx={166} cy={104} r={8.8} facing="right" />
          <g className="ea-piv ea-anim" style={{ transformOrigin: '150px 112px', animationName: 'ea-walk-swing-a' }}>
            <line x1="150" y1="112" x2="152" y2="150" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
          </g>
          <g className="ea-piv ea-anim" style={{ transformOrigin: '86px 112px', animationName: 'ea-walk-swing-b' }}>
            <polyline points="86,112 96,136 82,150" fill="none" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <JointDot cx={86} cy={112} r={3.2} />
          <JointDot cx={150} cy={112} r={3.2} secondary />
        </g>
      </g>
    )
  }

  // Walking Intervals & Compact HIIT Circuit
  const isHiit = variant === 'hiit'
  return (
    <g>
      {isHiit && (
        <circle cx="120" cy="92" r="46" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.5" strokeDasharray="4 4" className="ea-piv ea-anim" style={{ transformOrigin: '120px 92px', animationName: 'ea-pulse-ring' }} />
      )}
      <g className="ea-piv ea-anim" style={isHiit ? { animationName: 'ea-hop' } : undefined}>
        <line x1="118" y1="94" x2="120" y2="52" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
        <HeadNode cx={121} cy={38} r={9.2} facing="right" />
        <g className="ea-piv ea-anim" style={{ transformOrigin: '120px 58px', animationName: 'ea-walk-swing-b' }}>
          <line x1="120" y1="58" x2="118" y2="94" stroke="var(--theme-secondary)" strokeWidth="3.6" strokeLinecap="round" />
        </g>
        <g className="ea-piv ea-anim" style={{ transformOrigin: '118px 94px', animationName: 'ea-walk-swing-a' }}>
          <line x1="118" y1="94" x2="118" y2="152" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
          <JointDot cx={118} cy={124} r={2.8} />
        </g>
        <g className="ea-piv ea-anim" style={{ transformOrigin: '118px 94px', animationName: 'ea-walk-swing-b' }}>
          <line x1="118" y1="94" x2="118" y2="152" stroke="var(--theme-secondary)" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
        </g>
        <JointDot cx={118} cy={94} r={3.2} />
        <JointDot cx={120} cy={58} r={3} secondary />
      </g>
    </g>
  )
}

/* 9. Mobility, Stretch & Recovery Rig */
function MobilityStretchRig({ variant }) {
  if (variant === 'hip_flexor') {
    return (
      <g>
        <line x1="44" y1="152" x2="196" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Half-kneeling rear leg anchored */}
        <line x1="72" y1="150" x2="96" y2="150" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <JointDot cx={96} cy={150} r={3} />
        {/* Gliding hip & upright torso */}
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-hip-lunge-glide' }}>
          <line x1="96" y1="150" x2="104" y2="106" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
          <line x1="104" y1="106" x2="146" y2="114" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
          <line x1="146" y1="114" x2="148" y2="150" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          <line x1="104" y1="106" x2="104" y2="64" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <line x1="104" y1="68" x2="112" y2="34" stroke="var(--theme-secondary)" strokeWidth="3.6" strokeLinecap="round" />
          <HeadNode cx={106} cy={50} r={9} facing="right" />
          <JointDot cx={104} cy={106} r={3.2} secondary />
          <JointDot cx={146} cy={114} r={3} />
        </g>
      </g>
    )
  }

  if (variant === 'hamstring') {
    return (
      <g>
        <line x1="40" y1="152" x2="200" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Seated extended legs */}
        <line x1="88" y1="148" x2="178" y2="148" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
        <JointDot cx={134} cy={148} r={2.8} />
        <JointDot cx={178} cy={148} r={2.8} secondary />
        {/* Folding torso reaching toward toes */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '88px 148px', animationName: 'ea-hamstring-fold' }}>
          <line x1="88" y1="148" x2="92" y2="96" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
          <line x1="92" y1="102" x2="128" y2="112" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <HeadNode cx={94} cy={82} r={9} facing="right" />
          <JointDot cx={92} cy={102} r={3} secondary />
        </g>
        <JointDot cx={88} cy={148} r={3.2} />
      </g>
    )
  }

  if (variant === 'thoracic') {
    return (
      <g>
        <line x1="44" y1="152" x2="196" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Quadruped base */}
        <line x1="86" y1="150" x2="86" y2="110" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="86" y1="110" x2="150" y2="110" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="150" y1="110" x2="152" y2="150" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
        <HeadNode cx={166} cy={104} r={8.8} facing="right" />
        {/* Rotating upper arm opening skyward */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '146px 110px', animationName: 'ea-thoracic-open' }}>
          <line x1="146" y1="110" x2="146" y2="66" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={146} cy={66} r={3} secondary />
        </g>
        <JointDot cx={146} cy={110} r={3.2} secondary />
        <JointDot cx={86} cy={110} r={3} />
      </g>
    )
  }

  if (variant === 'shoulder_flow') {
    return (
      <g>
        <path d="M 74 56 Q 120 18 166 56" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.45" />
        <line x1="112" y1="98" x2="108" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="128" y1="98" x2="132" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="98" x2="120" y2="54" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <HeadNode cx={120} cy={40} r={9.2} facing="front" />
        <g className="ea-piv ea-anim" style={{ transformOrigin: '104px 58px', animationName: 'ea-shoulder-pass' }}>
          <line x1="104" y1="58" x2="72" y2="92" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={72} cy={92} r={2.8} secondary />
        </g>
        <g className="ea-piv ea-anim" style={{ transformOrigin: '136px 58px', animationName: 'ea-lat-raise-r' }}>
          <line x1="136" y1="58" x2="168" y2="92" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <JointDot cx={168} cy={92} r={2.8} secondary />
        </g>
        <JointDot cx={104} cy={58} r={3} />
        <JointDot cx={136} cy={58} r={3} />
      </g>
    )
  }

  if (variant === 'pigeon') {
    return (
      <g>
        <line x1="38" y1="152" x2="202" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Extended back leg & folded front shin */}
        <line x1="56" y1="150" x2="114" y2="146" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
        <polyline points="114,146 144,148 128,150" fill="none" stroke="var(--theme-secondary)" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
        <JointDot cx={114} cy={146} r={3.2} />
        {/* Folding torso */}
        <g className="ea-piv ea-anim" style={{ transformOrigin: '114px 146px', animationName: 'ea-pigeon-fold' }}>
          <line x1="114" y1="146" x2="124" y2="98" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <line x1="124" y1="104" x2="152" y2="128" stroke="var(--theme-secondary)" strokeWidth="3.6" strokeLinecap="round" />
          <HeadNode cx={128} cy={84} r={8.8} facing="right" />
        </g>
      </g>
    )
  }

  if (variant === 'cat_cow') {
    return (
      <g>
        <line x1="44" y1="152" x2="196" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Supporting thighs & arms */}
        <line x1="82" y1="150" x2="84" y2="110" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="156" y1="150" x2="154" y2="110" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <HeadNode cx={170} cy={104} r={8.8} facing="right" />
        {/* Flexing mid-spine */}
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-cat-cow-spine' }}>
          <path d="M 84 110 Q 119 102 154 110" fill="none" stroke="var(--theme-secondary)" strokeWidth="5.4" strokeLinecap="round" />
          <JointDot cx={119} cy={106} r={3.2} secondary />
        </g>
        <JointDot cx={84} cy={110} r={3} />
        <JointDot cx={154} cy={110} r={3} />
      </g>
    )
  }

  if (variant === 'child_pose') {
    return (
      <g>
        <line x1="36" y1="152" x2="204" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Folded shins */}
        <line x1="58" y1="150" x2="104" y2="150" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-child-pose' }}>
          <line x1="74" y1="138" x2="124" y2="136" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
          <line x1="124" y1="136" x2="184" y2="148" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <HeadNode cx={136} cy={142} r={8.5} facing="right" />
          <JointDot cx={74} cy={138} r={3} />
          <JointDot cx={124} cy={136} r={3} secondary />
        </g>
      </g>
    )
  }

  if (variant === 'neck') {
    return (
      <g>
        <line x1="112" y1="100" x2="108" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="128" y1="100" x2="132" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="100" x2="120" y2="58" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="102" y1="62" x2="138" y2="62" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <path d="M 102 36 Q 120 22 138 36" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.55" />
        <g className="ea-piv ea-anim" style={{ transformOrigin: '120px 58px', animationName: 'ea-neck-tilt' }}>
          <HeadNode cx={120} cy={40} r={10} facing="front" />
        </g>
        <JointDot cx={120} cy={58} r={3} secondary />
      </g>
    )
  }

  if (variant === 'wrist_ankle') {
    return (
      <g>
        <line x1="112" y1="98" x2="108" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="128" y1="98" x2="134" y2="136" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="98" x2="120" y2="54" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="102" y1="58" x2="138" y2="58" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <line x1="138" y1="58" x2="164" y2="68" stroke="var(--theme-primary)" strokeWidth="3.8" strokeLinecap="round" />
        <HeadNode cx={120} cy={40} r={9.2} facing="front" />
        {/* Orbiting wrist & ankle circles */}
        <circle cx="166" cy="68" r="10" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.55" />
        <g className="ea-piv ea-anim-linear" style={{ transformOrigin: '166px 68px', animationName: 'ea-joint-orbit' }}>
          <circle cx="174" cy="68" r="3" fill="var(--theme-secondary)" />
        </g>
        <circle cx="136" cy="138" r="10" fill="none" stroke="var(--theme-secondary)" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.55" />
        <g className="ea-piv ea-anim-linear" style={{ transformOrigin: '136px 138px', animationName: 'ea-joint-orbit' }}>
          <circle cx="144" cy="138" r="3" fill="var(--theme-secondary)" />
        </g>
      </g>
    )
  }

  if (variant === 'foam_roll') {
    return (
      <g>
        <line x1="38" y1="152" x2="202" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        {/* Foam roller cylinder */}
        <circle cx="116" cy="144" r="7.5" fill="var(--theme-secondary)" fillOpacity="0.85" stroke="var(--theme-surface)" strokeWidth="1.2" />
        {/* Body gliding over roller */}
        <g className="ea-piv ea-anim" style={{ animationName: 'ea-foam-roll' }}>
          <line x1="70" y1="134" x2="122" y2="132" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
          <line x1="122" y1="132" x2="148" y2="116" stroke="var(--theme-primary)" strokeWidth="4.6" strokeLinecap="round" />
          <line x1="148" y1="116" x2="162" y2="150" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
          <HeadNode cx={56} cy={128} r={8.8} facing="up" />
          <JointDot cx={122} cy={132} r={3} />
          <JointDot cx={148} cy={116} r={3} secondary />
        </g>
      </g>
    )
  }

  if (variant === 'yoga') {
    return (
      <g>
        <line x1="40" y1="152" x2="200" y2="152" stroke="var(--theme-border)" strokeWidth="3" strokeLinecap="round" />
        <line x1="66" y1="150" x2="120" y2="74" stroke="var(--theme-primary)" strokeWidth="4.4" strokeLinecap="round" />
        <g className="ea-piv ea-anim" style={{ transformOrigin: '120px 74px', animationName: 'ea-yoga-flow' }}>
          <line x1="120" y1="74" x2="160" y2="116" stroke="var(--theme-primary)" strokeWidth="5" strokeLinecap="round" />
          <line x1="160" y1="116" x2="178" y2="150" stroke="var(--theme-secondary)" strokeWidth="3.8" strokeLinecap="round" />
          <HeadNode cx={166} cy={126} r={8.5} facing="right" />
          <JointDot cx={160} cy={116} r={3} secondary />
        </g>
        <JointDot cx={120} cy={74} r={3.2} />
      </g>
    )
  }

  // Light Stretch Routine (overhead side reach)
  return (
    <g>
      <line x1="112" y1="98" x2="108" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="128" y1="98" x2="132" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
      <g className="ea-piv ea-anim" style={{ transformOrigin: '120px 98px', animationName: 'ea-side-reach' }}>
        <line x1="120" y1="98" x2="120" y2="54" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="106" y1="58" x2="100" y2="24" stroke="var(--theme-secondary)" strokeWidth="3.6" strokeLinecap="round" />
        <line x1="134" y1="58" x2="140" y2="24" stroke="var(--theme-secondary)" strokeWidth="3.6" strokeLinecap="round" />
        <HeadNode cx={120} cy={40} r={9.2} facing="front" />
        <JointDot cx={106} cy={58} r={3} secondary />
        <JointDot cx={134} cy={58} r={3} secondary />
      </g>
      <JointDot cx={120} cy={98} r={3.2} />
    </g>
  )
}

/* Calming Recovery Breathing Ring (Rest Mode) & Fallback Rig */
function RestingBreathingRig() {
  return (
    <g>
      <circle
        cx="120"
        cy="86"
        r="54"
        fill="var(--theme-secondary)"
        fillOpacity="0.06"
        stroke="var(--theme-secondary)"
        strokeWidth="1.5"
        className="ea-piv ea-anim"
        style={{ transformOrigin: '120px 86px', animationName: 'ea-rest-breathe-outer', animationDuration: '4s' }}
      />
      <circle
        cx="120"
        cy="86"
        r="38"
        fill="var(--theme-primary)"
        fillOpacity="0.08"
        stroke="var(--theme-primary)"
        strokeWidth="2"
        className="ea-piv ea-anim"
        style={{ transformOrigin: '120px 86px', animationName: 'ea-rest-breathe-mid', animationDuration: '4s' }}
      />
      <circle
        cx="120"
        cy="86"
        r="20"
        fill="var(--theme-surface)"
        stroke="var(--theme-secondary)"
        strokeWidth="2.4"
        className="ea-piv ea-anim"
        style={{ transformOrigin: '120px 86px', animationName: 'ea-rest-breathe-core', animationDuration: '4s' }}
      />
      <circle cx="120" cy="86" r="5" fill="var(--theme-primary)" />
      <text
        x="120"
        y="148"
        textAnchor="middle"
        fill="var(--theme-secondary)"
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="1.4"
      >
        INHALE • EXHALE
      </text>
    </g>
  )
}

function FallbackRig({ equipment }) {
  return (
    <g>
      <circle
        cx="120"
        cy="92"
        r="46"
        fill="none"
        stroke="var(--theme-primary)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        className="ea-piv ea-anim"
        style={{ transformOrigin: '120px 92px', animationName: 'ea-pulse-ring' }}
      />
      <g className="ea-piv ea-anim" style={{ transformOrigin: '120px 153px', animationName: 'ea-breath' }}>
        <line x1="112" y1="98" x2="106" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="128" y1="98" x2="134" y2="153" stroke="var(--theme-primary)" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="120" y1="98" x2="120" y2="54" stroke="var(--theme-primary)" strokeWidth="5.2" strokeLinecap="round" />
        <line x1="102" y1="58" x2="138" y2="58" stroke="var(--theme-primary)" strokeWidth="4" strokeLinecap="round" />
        <line x1="102" y1="58" x2="94" y2="96" stroke="var(--theme-primary)" strokeWidth="3.6" strokeLinecap="round" />
        <line x1="138" y1="58" x2="146" y2="96" stroke="var(--theme-primary)" strokeWidth="3.6" strokeLinecap="round" />
        <HeadNode cx={120} cy={40} r={9.5} facing="front" />
        {equipment === 'DUMBBELLS' && (
          <>
            <DumbbellProp x={94} y={100} />
            <DumbbellProp x={146} y={100} />
          </>
        )}
        {equipment === 'KETTLEBELL' && <KettlebellProp x={146} y={102} scale={0.9} />}
        <JointDot cx={102} cy={58} r={3} secondary />
        <JointDot cx={138} cy={58} r={3} secondary />
        <JointDot cx={120} cy={98} r={3} />
      </g>
    </g>
  )
}

export default function ExerciseAnimator({
  exerciseName = '',
  category = '',
  equipment = 'NONE',
  intensity = 'MODERATE',
  isResting = false,
  isPaused = false,
}) {
  const normalizedIntensity = String(intensity || 'MODERATE').toUpperCase().trim()
  const duration = isResting ? '4s' : (INTENSITY_DURATIONS[normalizedIntensity] || INTENSITY_DURATIONS.MODERATE)

  const config = useMemo(
    () => resolveRigConfig(exerciseName, equipment, category),
    [exerciseName, equipment, category]
  )

  const phaseCueText = isResting
    ? 'Rest & Recover • Deep Breathing'
    : config.cue

  const renderRig = () => {
    if (isResting) {
      return <RestingBreathingRig />
    }
    switch (config.rig) {
      case 'pushup_dip':
        return <PushUpDipRig variant={config.variant} />
      case 'squat':
        return <SquatRig variant={config.variant} equipment={config.equipment} />
      case 'lunge':
        return <LungeRig variant={config.variant} equipment={config.equipment} />
      case 'hinge':
        return <HingeRig variant={config.variant} equipment={config.equipment} />
      case 'row_back':
        return <RowBackRig variant={config.variant} equipment={config.equipment} />
      case 'press_arm':
        return <PressArmRig variant={config.variant} equipment={config.equipment} />
      case 'core_floor':
        return <CoreFloorRig variant={config.variant} />
      case 'cardio_hiit':
        return <CardioHiitRig variant={config.variant} />
      case 'mobility_stretch':
        return <MobilityStretchRig variant={config.variant} />
      default:
        return <FallbackRig equipment={config.equipment} />
    }
  }

  return (
    <div
      className="ea-root relative w-full rounded-2xl overflow-hidden border flex flex-col"
      style={{
        backgroundColor: 'var(--theme-surface)',
        borderColor: 'var(--theme-border)',
        '--ea-dur': duration,
        '--ea-state': isPaused ? 'paused' : 'running',
      }}
      role="img"
      aria-label={`${exerciseName || config.label}${category ? ` (${category})` : ''} form animation`}
    >
      <style>{ANIMATOR_CSS}</style>

      {/* Status Overlay Badges */}
      <div className="flex items-center justify-between gap-2 px-3 pt-2.5 text-[10px] uppercase tracking-wider">
        <span
          className="font-semibold truncate"
          style={{ color: 'var(--theme-secondary)' }}
        >
          {isResting ? 'Rest & Recover' : config.label}
        </span>
        <span
          className="px-2 py-0.5 rounded-full border font-semibold flex-shrink-0"
          style={{
            borderColor: 'var(--theme-border)',
            color: isPaused ? 'var(--theme-secondary)' : 'var(--theme-primary)',
          }}
        >
          {isPaused ? 'Paused' : isResting ? 'Resting' : normalizedIntensity}
        </span>
      </div>

      <svg
        viewBox="0 0 240 180"
        className="w-full h-auto block select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle reference grid & floor */}
        {!isResting && (
          <>
            <line
              x1="24"
              y1="156"
              x2="216"
              y2="156"
              stroke="var(--theme-border)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="120"
              y1="16"
              x2="120"
              y2="156"
              stroke="var(--theme-border)"
              strokeWidth="1"
              strokeDasharray="2 6"
              opacity="0.45"
            />
          </>
        )}

        {renderRig()}
      </svg>

      {/* Synchronized Form-Tempo / Rest Phase Cue Pill */}
      <div className="px-3 pb-3 pt-1 flex justify-center">
        <div
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-medium tracking-wide max-w-full"
          style={{
            borderColor: 'var(--theme-border)',
            backgroundColor: 'var(--theme-surface)',
            color: isResting ? 'var(--theme-secondary)' : 'var(--theme-primary)',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
            style={{
              backgroundColor: isResting ? 'var(--theme-secondary)' : 'var(--theme-primary)',
              opacity: isPaused ? 0.45 : 1,
            }}
          />
          <span className="truncate">{phaseCueText}</span>
        </div>
      </div>
    </div>
  )
}
