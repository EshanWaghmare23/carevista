// CareVista Exercise & Fitness Guidance Content Catalog
// Clinically curated general wellness & mobility routines with biomechanical animation metadata

export const EXERCISE_CATEGORIES = [
  { id: 'all', name: 'All Categories', icon: 'Sparkles', color: 'medical', description: 'Explore every wellness movement' },
  { id: 'Warm-up', name: 'Warm-up', icon: 'SunMedium', color: 'amber', description: 'Gentle joint mobility & systemic temperature activation' },
  { id: 'Cardio', name: 'Cardio', icon: 'HeartPulse', color: 'rose', description: 'Low-impact cardiovascular conditioning & aerobic stamina' },
  { id: 'Strength', name: 'Strength', icon: 'Dumbbell', color: 'medical', description: 'Functional bodyweight and resistance exercises' },
  { id: 'Flexibility', name: 'Flexibility', icon: 'Activity', color: 'teal', description: 'Muscle elongation and range-of-motion preservation' },
  { id: 'Balance', name: 'Balance', icon: 'Footprints', color: 'softgreen', description: 'Proprioception, stability, and fall-prevention practice' },
  { id: 'Relaxation', name: 'Relaxation', icon: 'Wind', color: 'indigo', description: 'Parasympathetic breathwork and muscular decompression' },
];

const DEFAULT_MEDIA_SOURCE = 'CareVista Biomechanical Motion Engine';
const DEFAULT_MEDIA_ATTRIBUTION = 'CareVista Built-in Procedural SVG & Framer Motion Demonstration (In-House Wellness Asset)';

export const EXERCISES = [
  // 1. Warm-up
  {
    id: 'wu-1',
    name: 'Gentle Walking in Place',
    exercise_name: 'Gentle Walking in Place',
    category: 'Warm-up',
    difficulty: 'Beginner',
    durationSeconds: 120,
    duration: 120,
    repetitions: '2 minutes continuous easy pace',
    equipment: 'None',
    description: 'A light, natural stepping motion that gradually increases heart rate and blood flow to large muscle groups.',
    purpose: 'Elevates core body temperature and activates leg muscles without joint impact.',
    benefits: 'Prepares joints with synovial fluid, gently warms calf and thigh muscles, and eases circulation.',
    instructions: [
      'Stand upright with feet hip-width apart and posture aligned.',
      'Begin lifting your knees in an easy, rhythmic marching tempo.',
      'Allow your arms to swing naturally in opposition to your leg movements.',
      'Breathe steadily in through your nose and out through your mouth.'
    ],
    posture_guidance: [
      'Keep your chin level and gaze looking straight ahead.',
      'Maintain relaxed, softly engaged abdominal muscles without locking your knees.'
    ],
    common_mistakes: [
      'Lifting knees too high or moving faster than a comfortable conversational pace.',
      'Looking down at the floor, which rounds the upper back.'
    ],
    precautions: 'Wear supportive shoes. Hold onto a sturdy chair or counter if you feel unsteady.',
    safety_precautions: 'Wear supportive shoes. Hold onto a sturdy chair or counter if you feel unsteady.',
    targetMuscle: 'Quadriceps, Calves, Cardiovascular System',
    tags: ['Home', 'Outdoor', 'Gentle', 'Low-Impact'],
    related_ids: ['wu-2', 'car-1', 'bal-1'],
    animation_type: 'marching',
    animation_url: 'internal://motion/marching',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'wu-2',
    name: 'Shoulder Rolls & Chest Openers',
    exercise_name: 'Shoulder Rolls & Chest Openers',
    category: 'Warm-up',
    difficulty: 'Beginner',
    durationSeconds: 60,
    duration: 60,
    repetitions: '10 backward + 10 forward circles',
    equipment: 'None',
    description: 'Circular shoulder rotations designed to decompress cervical tension and mobilize the shoulder girdle.',
    purpose: 'Releases upper back tightness, improves postural awareness, and warms up the rotator cuff.',
    benefits: 'Relieves desk-posture stiffness, opens the ribcage for fuller breathing, and lubricates shoulder joints.',
    instructions: [
      'Stand or sit comfortably with your spine straight and shoulders relaxed.',
      'Inhale as you lift your shoulders up toward your ears.',
      'Roll your shoulders smoothly backward, squeezing the shoulder blades gently.',
      'Drop your shoulders downward and forward, completing a fluid circle.',
      'Perform 10 backward circles, then reverse for 10 forward circles.'
    ],
    posture_guidance: [
      'Keep your ears stacked above your shoulders rather than poking your chin forward.',
      'Let your arms hang loosely at your sides so the shoulder girdle moves freely.'
    ],
    common_mistakes: [
      'Rushing through jerky circles instead of smooth, controlled rotations.',
      'Tensing your jaw or neck muscles during the upward shrug.'
    ],
    precautions: 'Avoid aggressive shrugging or hunching. Keep your neck relaxed without clenching.',
    safety_precautions: 'Avoid aggressive shrugging or hunching. Stop if sharp shoulder pinching occurs.',
    targetMuscle: 'Trapezius, Rhomboids, Deltoids',
    tags: ['Home', 'Seated', 'Office', 'Upper Body'],
    related_ids: ['wu-1', 'flx-2', 'str-3'],
    animation_type: 'shoulder-rolls',
    animation_url: 'internal://motion/shoulder-rolls',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'wu-3',
    name: 'Seated Ankle Rotations & Flexes',
    exercise_name: 'Seated Ankle Rotations & Flexes',
    category: 'Warm-up',
    difficulty: 'Beginner',
    durationSeconds: 60,
    duration: 60,
    repetitions: '10 circles each way + 5 flexes per side',
    equipment: 'Chair',
    description: 'Controlled circular rotations and dorsiflexion of the ankle joints to boost lower-limb circulation.',
    purpose: 'Promotes venous return, lubricates ankle joints, and helps prevent leg stiffness.',
    benefits: 'Enhances ankle flexibility for safer walking and supports lower-leg blood circulation while seated.',
    instructions: [
      'Sit comfortably on a stable chair with feet resting flat on the ground.',
      'Lift your right foot slightly off the floor, extending your knee comfortably.',
      'Rotate your ankle slowly in a wide circle 10 times clockwise, then 10 times counter-clockwise.',
      'Gently point your toes forward, then flex them upward toward your shin 5 times.',
      'Lower the foot and repeat the sequence with your left ankle.'
    ],
    posture_guidance: [
      'Sit upright near the middle of the chair without slouching into the backrest.',
      'Keep your thigh steady so the movement isolates the ankle joint.'
    ],
    common_mistakes: [
      'Swinging the entire lower leg instead of drawing smooth circles with the toes.',
      'Locking the knee forcefully while holding the leg up.'
    ],
    precautions: 'Do not force the ankle past its comfortable range of movement.',
    safety_precautions: 'Do not force the ankle past its comfortable range of movement. Support thigh with hands if needed.',
    targetMuscle: 'Tibialis Anterior, Gastrocnemius, Soleus',
    tags: ['Seated', 'Home', 'Joint Mobility'],
    related_ids: ['flx-1', 'flx-3', 'bal-1'],
    animation_type: 'ankle-circles',
    animation_url: 'internal://motion/ankle-circles',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },

  // 2. Cardio
  {
    id: 'car-1',
    name: 'Moderate Brisk Walking',
    exercise_name: 'Moderate Brisk Walking',
    category: 'Cardio',
    difficulty: 'Beginner',
    durationSeconds: 300,
    duration: 300,
    repetitions: '5 minutes steady conversational cadence',
    equipment: 'Supportive Walking Shoes',
    description: 'A continuous, moderate-cadence walk that maintains an elevated aerobic state while being gentle on the knees.',
    purpose: 'Improves cardiovascular endurance, optimizes lipid metabolism, and stimulates endorphins.',
    benefits: 'Supports heart health, healthy cholesterol management, blood sugar balance, and daily stamina.',
    instructions: [
      'Maintain an upright posture with your eyes looking ahead, not down at your feet.',
      'Land on your heel and roll smoothly forward to push off your toes.',
      'Pump your arms naturally bent at 90-degree angles to engage upper-body rhythm.',
      'Maintain a conversational pace where you can comfortably speak in short sentences.'
    ],
    posture_guidance: [
      'Keep shoulders relaxed down and back with an open chest.',
      'Take even, natural strides rather than over-striding in front of your center of mass.'
    ],
    common_mistakes: [
      'Over-striding with locked knees, which stresses the knees and hips.',
      'Hunching forward while checking a phone.'
    ],
    precautions: 'Stop if you feel chest tightness, dizziness, or sharp knee pain.',
    safety_precautions: 'Wear supportive footwear. Stop immediately if experiencing dizziness, chest discomfort, or unusual breathlessness.',
    targetMuscle: 'Cardiovascular System, Glutes, Hamstrings, Core',
    tags: ['Home', 'Outdoor', 'Aerobic', 'Fat Burn'],
    related_ids: ['wu-1', 'car-3', 'flx-3'],
    animation_type: 'brisk-walk',
    animation_url: 'internal://motion/brisk-walk',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'car-2',
    name: 'Stationary Cycling (Light Cadence)',
    exercise_name: 'Stationary Cycling (Light Cadence)',
    category: 'Cardio',
    difficulty: 'Intermediate',
    durationSeconds: 300,
    duration: 300,
    repetitions: '5 minutes at 60–75 RPM',
    equipment: 'Stationary Bike or Pedaler',
    description: 'Smooth, non-weight-bearing cycling motion at light-to-moderate resistance.',
    purpose: 'Conditions cardiovascular capacity while sparing spinal and knee impact.',
    benefits: 'Builds lower-body aerobic endurance with virtually zero impact on weight-bearing joints.',
    instructions: [
      'Adjust saddle height so your knee has a slight 10-15 degree bend at the bottom of the pedal stroke.',
      'Maintain an easy pedal rate between 60 to 75 RPM with low magnetic resistance.',
      'Keep your shoulders relaxed away from your ears and lightly grip the handlebars.',
      'Breathe deeply and evenly throughout the duration.'
    ],
    posture_guidance: [
      'Keep spine neutral with light abdominal support.',
      'Track knees straight ahead over the pedals without flaring outward.'
    ],
    common_mistakes: [
      'Setting the seat too low, which places excessive compression on the kneecap.',
      'Gripping the handlebars tightly and locking elbows.'
    ],
    precautions: 'Ensure correct saddle height to prevent anterior knee strain.',
    safety_precautions: 'Start with minimal resistance and stop if experiencing knee discomfort or shortness of breath.',
    targetMuscle: 'Quadriceps, Hamstrings, Calves, Heart',
    tags: ['Gym', 'Home', 'Non-Impact', 'Joint-Friendly'],
    related_ids: ['wu-3', 'car-1', 'str-2'],
    animation_type: 'cycling',
    animation_url: 'internal://motion/cycling',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'car-3',
    name: 'Low-Impact Aerobic Stepping',
    exercise_name: 'Low-Impact Aerobic Stepping',
    category: 'Cardio',
    difficulty: 'Beginner',
    durationSeconds: 180,
    duration: 180,
    repetitions: '3 minutes alternating side-to-side',
    equipment: 'None',
    description: 'Alternating side-to-side steps with gentle arm reaches, keeping at least one foot grounded at all times.',
    purpose: 'Engages lateral stabilizers and elevates heart rate without jumping or high-velocity impact.',
    benefits: 'Improves coordination, gentle aerobic conditioning, and lateral hip stability indoors.',
    instructions: [
      'Stand with feet together and knees slightly soft.',
      'Step your right foot out to the right side while gently reaching both arms forward.',
      'Bring your left foot to meet your right, tapping the floor.',
      'Repeat to the left side in a continuous, flowing rhythm.',
      'Maintain light, springy feet without heavy stomping.'
    ],
    posture_guidance: [
      'Keep chest upright and avoid leaning sideways excessively.',
      'Keep knees gently unlocked to absorb movement softly.'
    ],
    common_mistakes: [
      'Stepping too wide and losing balance control.',
      'Holding breath while synchronizing arms and legs.'
    ],
    precautions: 'Maintain soft knees to absorb shock evenly.',
    safety_precautions: 'Clear floor space of rugs or clutter. Hold a nearby chair back if balance feels uncertain.',
    targetMuscle: 'Hip Abductors, Calves, Heart',
    tags: ['Home', 'Aerobic', 'Low-Impact'],
    related_ids: ['wu-1', 'car-1', 'bal-2'],
    animation_type: 'side-step',
    animation_url: 'internal://motion/side-step',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },

  // 3. Strength
  {
    id: 'str-1',
    name: 'Wall Push-ups',
    exercise_name: 'Wall Push-ups',
    category: 'Strength',
    difficulty: 'Beginner',
    durationSeconds: 60,
    duration: 60,
    repetitions: '8–12 controlled repetitions',
    equipment: 'Wall',
    description: 'An upright, accessible variation of standard push-ups that builds chest, shoulder, and core strength safely.',
    purpose: 'Strengthens pushing muscles without imposing excessive load on the wrists or lower back.',
    benefits: 'Builds gentle upper-body functional strength and core bracing with adjustable resistance.',
    instructions: [
      'Stand facing a sturdy wall about an arm’s length away.',
      'Place your palms flat on the wall at shoulder height and shoulder-width apart.',
      'Keep your body in a straight plank line from head to heels.',
      'Inhale as you slowly bend your elbows, bringing your chest toward the wall.',
      'Exhale and push firmly through your palms to return to the starting position.'
    ],
    posture_guidance: [
      'Tuck elbows gently at a 45-degree angle rather than flaring straight out to 90 degrees.',
      'Maintain a straight line through ears, shoulders, hips, and ankles.'
    ],
    common_mistakes: [
      'Sagging the lower back or sticking hips backward.',
      'Placing hands way above shoulder level, straining the neck.'
    ],
    precautions: 'Do not allow your lower back to sag or arch. Keep your core gently braced.',
    safety_precautions: 'Ensure non-slip footing. Stop if you feel wrist, elbow, or shoulder pain.',
    targetMuscle: 'Pectoralis Major, Anterior Deltoids, Triceps, Core',
    tags: ['Home', 'Upper Body', 'Functional'],
    related_ids: ['wu-2', 'str-3', 'flx-2'],
    animation_type: 'wall-pushup',
    animation_url: 'internal://motion/wall-pushup',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'str-2',
    name: 'Chair Sit-to-Stands (Chair Squats)',
    exercise_name: 'Chair Sit-to-Stands (Chair Squats)',
    category: 'Strength',
    difficulty: 'Beginner',
    durationSeconds: 90,
    duration: 90,
    repetitions: '8–10 slow repetitions',
    equipment: 'Sturdy Chair',
    description: 'Controlled standing and sitting repetitions that reinforce fundamental functional mobility for daily independence.',
    purpose: 'Develops leg strength in quadriceps, glutes, and hips crucial for walking and stair climbing.',
    benefits: 'Strengthens everyday leg power, protects knee alignment, and builds sit-to-stand confidence.',
    instructions: [
      'Sit toward the front of a sturdy dining chair with feet flat and hip-width apart.',
      'Cross your arms over your chest or hold them forward for counterbalance.',
      'Lean slightly forward from the hips, press through your heels, and rise to a full stand.',
      'Pause for a second at the top, engaging your glutes.',
      'Control your descent as you slowly lower your hips back onto the chair seat.'
    ],
    posture_guidance: [
      'Keep knees aligned over your middle toes throughout both rising and lowering.',
      'Keep your chest lifted and spine straight rather than rounding your back.'
    ],
    common_mistakes: [
      'Plopping down quickly onto the chair instead of controlling the descent.',
      'Allowing knees to collapse inward toward each other.'
    ],
    precautions: 'Ensure the chair will not slide. Avoid letting knees cave inward.',
    safety_precautions: 'Place the chair against a wall for stability. Use armrests if needed for support.',
    targetMuscle: 'Quadriceps, Gluteus Maximus, Hamstrings',
    tags: ['Home', 'Lower Body', 'Functional Mobility'],
    related_ids: ['wu-3', 'bal-1', 'flx-1'],
    animation_type: 'chair-squat',
    animation_url: 'internal://motion/chair-squat',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'str-3',
    name: 'Resistance Band Chest Pull-Aparts',
    exercise_name: 'Resistance Band Chest Pull-Aparts',
    category: 'Strength',
    difficulty: 'Intermediate',
    durationSeconds: 60,
    duration: 60,
    repetitions: '10–12 slow repetitions',
    equipment: 'Light Resistance Band',
    description: 'Horizontal arm pulls against elastic resistance that strengthen the upper back and counteract forward-head posture.',
    purpose: 'Enhances scapular retraction, postural endurance, and posterior shoulder resilience.',
    benefits: 'Strengthens mid-back postural muscles, counters desk slouching, and stabilizes shoulder blades.',
    instructions: [
      'Stand or sit upright holding a light resistance band with both hands at shoulder height.',
      'Extend your arms forward with a slight elbow bend.',
      'Exhale as you pull your hands apart laterally, bringing the band across your chest.',
      'Focus on squeezing your shoulder blades together.',
      'Inhale and return with control to the starting position.'
    ],
    posture_guidance: [
      'Keep ribs stacked over hips without flaring your lower back forward.',
      'Keep shoulders pressed downward away from your ears.'
    ],
    common_mistakes: [
      'Using a band that is too heavy, forcing you to shrug your shoulders.',
      'Letting the band snap your hands back rapidly.'
    ],
    precautions: 'Do not shrug your shoulders up toward your ears. Keep movements slow and deliberate.',
    safety_precautions: 'Inspect the band for tears before use. Use light resistance only.',
    targetMuscle: 'Rhomboids, Rear Deltoids, Middle Trapezius',
    tags: ['Home', 'Gym', 'Postural Health'],
    related_ids: ['wu-2', 'str-1', 'flx-2'],
    animation_type: 'band-pull',
    animation_url: 'internal://motion/band-pull',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },

  // 4. Flexibility
  {
    id: 'flx-1',
    name: 'Seated Hamstring Stretch',
    exercise_name: 'Seated Hamstring Stretch',
    category: 'Flexibility',
    difficulty: 'Beginner',
    durationSeconds: 60,
    duration: 60,
    repetitions: '20–30 seconds hold per leg',
    equipment: 'Chair',
    description: 'A safe, supported stretch targeting the back of the thighs without straining the lumbar spine.',
    purpose: 'Alleviates lower back tension by restoring normal hamstring compliance.',
    benefits: 'Reduces hamstring tightness, eases lower-back pulling, and improves comfortable stride length.',
    instructions: [
      'Sit near the edge of a chair. Extend your right leg straight forward with heel on the floor and toes pointed up.',
      'Keep your left knee bent at 90 degrees with the foot flat.',
      'Keep your back flat and chest lifted as you hinge forward from the hips.',
      'Hold the stretch when you feel mild tension along the back of your right thigh for 20-30 seconds.',
      'Switch and repeat on the left leg.'
    ],
    posture_guidance: [
      'Lead with your chest from the hip crease instead of rounding your waist.',
      'Rest both hands lightly on your bent thigh for support.'
    ],
    common_mistakes: [
      'Slumping the upper spine to try to reach your toes.',
      'Bouncing up and down instead of holding a calm static stretch.'
    ],
    precautions: 'Do not round or hunch your upper back. Breathe deeply throughout the stretch.',
    safety_precautions: 'Stretch only to mild gentle tension, never sharp pain behind the knee.',
    targetMuscle: 'Biceps Femoris, Semitendinosus, Calves',
    tags: ['Home', 'Seated', 'Back Care'],
    related_ids: ['wu-3', 'flx-3', 'rel-1'],
    animation_type: 'hamstring-stretch',
    animation_url: 'internal://motion/hamstring-stretch',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'flx-2',
    name: 'Cross-Body Shoulder Stretch',
    exercise_name: 'Cross-Body Shoulder Stretch',
    category: 'Flexibility',
    difficulty: 'Beginner',
    durationSeconds: 60,
    duration: 60,
    repetitions: '20–30 seconds hold per arm',
    equipment: 'None',
    description: 'Gentle horizontal adduction stretch for the posterior shoulder capsule.',
    purpose: 'Improves overhead reach, alleviates neck-shoulder tightness, and restores rotational range.',
    benefits: 'Eases tightness across the back of the shoulders and supports pain-free arm movement.',
    instructions: [
      'Bring your right arm across your chest at shoulder level.',
      'Use your left hand or forearm to gently support your right elbow.',
      'Gently draw your right arm closer to your chest until a mild stretch is felt in the back of the shoulder.',
      'Hold for 20-30 seconds while maintaining relaxed, even breathing.',
      'Switch sides and repeat with your left arm.'
    ],
    posture_guidance: [
      'Keep the stretched shoulder relaxed down rather than hiked toward your ear.',
      'Keep your torso facing forward without twisting your waist.'
    ],
    common_mistakes: [
      'Pressing directly on the elbow joint cap instead of the forearm/upper arm.',
      'Rotating the chest away to avoid the stretch.'
    ],
    precautions: 'Do not pull directly on the elbow joint. Keep shoulders pressed down away from your neck.',
    safety_precautions: 'Do not pull forcefully. Discontinue if pinching is felt in the front of the shoulder.',
    targetMuscle: 'Posterior Deltoid, Infraspinatus, Rhomboids',
    tags: ['Home', 'Upper Body', 'Mobility'],
    related_ids: ['wu-2', 'str-3', 'rel-1'],
    animation_type: 'shoulder-stretch',
    animation_url: 'internal://motion/shoulder-stretch',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'flx-3',
    name: 'Standing Wall Calf Stretch',
    exercise_name: 'Standing Wall Calf Stretch',
    category: 'Flexibility',
    difficulty: 'Beginner',
    durationSeconds: 60,
    duration: 60,
    repetitions: '25 seconds hold per leg',
    equipment: 'Wall',
    description: 'A classic runner’s stretch utilizing a wall for stable support to lengthen the gastrocnemius muscle.',
    purpose: 'Prevents Achilles tightness, improves walking gait, and reduces plantar fascia strain.',
    benefits: 'Relieves tight calves after walking and promotes healthy ankle dorsiflexion.',
    instructions: [
      'Stand facing a wall with palms resting against it at chest height.',
      'Step your right leg straight back, pressing the right heel flat into the floor.',
      'Bend your left front knee slightly while keeping the back leg straight.',
      'Gently shift your hips forward until you feel a gentle stretch in your back calf.',
      'Hold for 25 seconds, then repeat on the opposite leg.'
    ],
    posture_guidance: [
      'Keep both toes pointing directly toward the wall (parallel alignment).',
      'Keep your back heel anchored flat against the floor.'
    ],
    common_mistakes: [
      'Letting the back heel lift off the floor.',
      'Turning the back foot outward at an angle.'
    ],
    precautions: 'Keep both feet pointed straight forward; do not turn the back foot out.',
    safety_precautions: 'Wear grippy shoes or go barefoot on a non-slip surface near the wall.',
    targetMuscle: 'Gastrocnemius, Soleus, Achilles Tendon',
    tags: ['Home', 'Lower Body', 'Wall-Supported'],
    related_ids: ['wu-3', 'car-1', 'flx-1'],
    animation_type: 'calf-stretch',
    animation_url: 'internal://motion/calf-stretch',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },

  // 5. Balance
  {
    id: 'bal-1',
    name: 'Single-Leg Supported Balance',
    exercise_name: 'Single-Leg Supported Balance',
    category: 'Balance',
    difficulty: 'Beginner',
    durationSeconds: 60,
    duration: 60,
    repetitions: '15–20 seconds hold per leg',
    equipment: 'Chair or Countertop',
    description: 'A supported balance challenge that activates ankle proprioceptors and pelvic stabilizers.',
    purpose: 'Enhances vestibular stability, strengthens foot stabilizers, and helps prevent falls.',
    benefits: 'Sharpens joint stability reactions, strengthens hip stabilizers, and supports steady walking.',
    instructions: [
      'Stand next to a stable kitchen counter or sturdy chair back for safety.',
      'Lightly touch the surface with one or two fingers for security.',
      'Shift your body weight over onto your right foot.',
      'Slowly lift your left foot a few inches off the floor.',
      'Focus your gaze on a fixed point directly ahead and maintain balance for 15-20 seconds.',
      'Gently lower the foot and switch to the left leg.'
    ],
    posture_guidance: [
      'Keep standing hip tucked level instead of letting it drop out to the side.',
      'Fix your eyes on a stationary point at eye level.'
    ],
    common_mistakes: [
      'Holding breath during the balance hold.',
      'Leaning heavily onto the chair with the entire arm rather than light fingertip support.'
    ],
    precautions: 'Always keep your hand within an inch of the support surface. Never attempt without a handhold if feeling dizzy.',
    safety_precautions: 'Always practice next to a sturdy counter or chair back. Stop immediately if feeling lightheaded.',
    targetMuscle: 'Gluteus Medius, Peroneals, Core, Proprioceptors',
    tags: ['Home', 'Fall Prevention', 'Stability'],
    related_ids: ['bal-2', 'str-2', 'wu-1'],
    animation_type: 'single-leg-balance',
    animation_url: 'internal://motion/single-leg-balance',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'bal-2',
    name: 'Gentle Tandem Stance (Heel-to-Toe)',
    exercise_name: 'Gentle Tandem Stance (Heel-to-Toe)',
    category: 'Balance',
    difficulty: 'Intermediate',
    durationSeconds: 60,
    duration: 60,
    repetitions: '15–20 seconds hold each foot forward',
    equipment: 'Wall or Countertop',
    description: 'Standing with one foot directly in front of the other in a narrow base-of-support line.',
    purpose: 'Challenges dynamic balance systems and improves lateral postural control.',
    benefits: 'Refines coordination, foot-ankle balance control, and confidence in narrow pathways.',
    instructions: [
      'Stand near a wall for balance support.',
      'Place your right foot directly in front of your left foot, so your right heel touches your left toes.',
      'Distribute your weight evenly between both feet.',
      'Stand tall, engage your abdominal muscles, and hold this position for 15 to 20 seconds.',
      'Step out, switch foot positions, and repeat.'
    ],
    posture_guidance: [
      'Stand tall with weight split 50/50 between front and back foot.',
      'Keep fingertips close to the wall or counter ready to steady yourself.'
    ],
    common_mistakes: [
      'Shifting all weight onto the back foot.',
      'Looking straight down at the feet, causing balance sway.'
    ],
    precautions: 'If tandem stance is too challenging, stagger your feet slightly wider (semi-tandem).',
    safety_precautions: 'Keep wall or counter right beside you at arm reach.',
    targetMuscle: 'Core, Ankle Stabilizers, Vestibular System',
    tags: ['Home', 'Balance Training', 'Stability'],
    related_ids: ['bal-1', 'car-3', 'wu-1'],
    animation_type: 'tandem-stance',
    animation_url: 'internal://motion/tandem-stance',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },

  // 6. Relaxation
  {
    id: 'rel-1',
    name: 'Diaphragmatic 4-7-8 Deep Breathing',
    exercise_name: 'Diaphragmatic 4-7-8 Deep Breathing',
    category: 'Relaxation',
    difficulty: 'Beginner',
    durationSeconds: 120,
    duration: 120,
    repetitions: '4 calm breathing cycles',
    equipment: 'Chair or Mat',
    description: 'A rhythmic parasympathetic breathing technique that slows the heart rate and lowers stress cortisol.',
    purpose: 'Activates the vagus nerve, reduces autonomic anxiety, and aids post-exercise recovery.',
    benefits: 'Calms heart rate, deepens lung expansion, and eases stress and tension.',
    instructions: [
      'Sit comfortably with your back supported and rest your hands gently on your abdomen.',
      'Exhale completely through your mouth with a soft whoosh sound.',
      'Close your mouth and inhale quietly through your nose to a mental count of 4.',
      'Hold your breath gently for a count of 7.',
      'Exhale slowly and completely through your mouth for a count of 8.',
      'Repeat this cycle 4 times.'
    ],
    posture_guidance: [
      'Relax shoulders down and let your belly softly expand outward as you inhale.',
      'Keep facial muscles, brow, and jaw completely un-clenched.'
    ],
    common_mistakes: [
      'Raising the shoulders upward while inhaling shallowly into the upper chest.',
      'Forcing the breath hold until feeling short of air (if 4-7-8 feels too long, use 3-4-5).'
    ],
    precautions: 'Do not force the breath hold. If you feel lightheaded, return to normal natural breathing.',
    safety_precautions: 'Perform seated or lying down. Stop breath holds if dizzy and breathe naturally.',
    targetMuscle: 'Diaphragm, Intercostals, Autonomic Nervous System',
    tags: ['Home', 'Breathwork', 'Stress Relief', 'Recovery'],
    related_ids: ['rel-2', 'flx-1', 'wu-2'],
    animation_type: 'breathing',
    animation_url: 'internal://motion/breathing',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  },
  {
    id: 'rel-2',
    name: 'Progressive Muscle Relaxation (PMR)',
    exercise_name: 'Progressive Muscle Relaxation (PMR)',
    category: 'Relaxation',
    difficulty: 'Beginner',
    durationSeconds: 180,
    duration: 180,
    repetitions: '5s gentle squeeze + 10s release per group',
    equipment: 'Chair or Bed',
    description: 'Systematic gentle tensing and releasing of muscular groups from feet to head to release deep physical tension.',
    purpose: 'Trains the mind to identify and release subconscious muscular bracing.',
    benefits: 'Lowers physical muscular tension, prepares the body for restful sleep, and eases stress.',
    instructions: [
      'Settle into a relaxed seated or reclined position with eyes closed.',
      'Gently point your toes, feeling mild tension in your calves for 5 seconds.',
      'Release the tension completely and notice the warm sensation of relaxation for 10 seconds.',
      'Move up to your thighs: gently tighten, hold for 5 seconds, and let go completely.',
      'Repeat progressively through your abdomen, hands, shoulders, and facial muscles.'
    ],
    posture_guidance: [
      'Support your head, lower back, and legs comfortably on a chair or bed.',
      'Keep breathing continuously—do not hold your breath while gently tensing muscles.'
    ],
    common_mistakes: [
      'Tensing muscles at 100% strength, which can trigger muscle cramps.',
      'Skipping the 10-second relaxation pause between groups.'
    ],
    precautions: 'Tense gently (around 50% effort). Do not clamp down to the point of cramping.',
    safety_precautions: 'Skip any muscle group experiencing acute injury or cramp.',
    targetMuscle: 'Full Body Muscular Relaxation',
    tags: ['Home', 'De-stress', 'Sleep Prep'],
    related_ids: ['rel-1', 'flx-2', 'wu-2'],
    animation_type: 'pmr-relax',
    animation_url: 'internal://motion/pmr-relax',
    video_url: null,
    video_source: DEFAULT_MEDIA_SOURCE,
    video_license_or_attribution: DEFAULT_MEDIA_ATTRIBUTION
  }
];

export const getExerciseById = (id) => EXERCISES.find(ex => ex.id === id) || null;

// Curated default routines
export const PRESET_ROUTINES = [
  {
    id: 'rot-1',
    name: 'Gentle Morning Mobility & Circulation',
    routine_name: 'Gentle Morning Mobility & Circulation',
    description: 'A joint-friendly morning starter that supports spinal mobility and peripheral circulation.',
    category: 'General Wellness',
    target_duration_mins: 15,
    total_duration: 480,
    is_favorite: true,
    exercises: [
      { exerciseId: 'wu-1', name: 'Gentle Walking in Place', durationSeconds: 120, category: 'Warm-up' },
      { exerciseId: 'wu-2', name: 'Shoulder Rolls & Chest Openers', durationSeconds: 60, category: 'Warm-up' },
      { exerciseId: 'str-1', name: 'Wall Push-ups', durationSeconds: 60, category: 'Strength' },
      { exerciseId: 'flx-2', name: 'Cross-Body Shoulder Stretch', durationSeconds: 60, category: 'Flexibility' },
      { exerciseId: 'bal-1', name: 'Single-Leg Supported Balance', durationSeconds: 60, category: 'Balance' },
      { exerciseId: 'rel-1', name: 'Diaphragmatic 4-7-8 Deep Breathing', durationSeconds: 120, category: 'Relaxation' }
    ]
  },
  {
    id: 'rot-2',
    name: 'Heart-Healthy Low-Impact Cardio',
    routine_name: 'Heart-Healthy Low-Impact Cardio',
    description: 'Continuous aerobic activation designed for cardiovascular wellness while protecting hips and knees.',
    category: 'Cardio',
    target_duration_mins: 20,
    total_duration: 780,
    is_favorite: false,
    exercises: [
      { exerciseId: 'wu-1', name: 'Gentle Walking in Place', durationSeconds: 120, category: 'Warm-up' },
      { exerciseId: 'car-1', name: 'Moderate Brisk Walking', durationSeconds: 300, category: 'Cardio' },
      { exerciseId: 'car-3', name: 'Low-Impact Aerobic Stepping', durationSeconds: 180, category: 'Cardio' },
      { exerciseId: 'flx-3', name: 'Standing Wall Calf Stretch', durationSeconds: 60, category: 'Flexibility' },
      { exerciseId: 'rel-1', name: 'Diaphragmatic 4-7-8 Deep Breathing', durationSeconds: 120, category: 'Relaxation' }
    ]
  },
  {
    id: 'rot-3',
    name: 'Supported Balance & Functional Strength',
    routine_name: 'Supported Balance & Functional Strength',
    description: 'Chair- and wall-supported functional movement routine for stability, confidence, and leg stamina.',
    category: 'Balance',
    target_duration_mins: 15,
    total_duration: 450,
    is_favorite: true,
    exercises: [
      { exerciseId: 'wu-3', name: 'Seated Ankle Rotations & Flexes', durationSeconds: 60, category: 'Warm-up' },
      { exerciseId: 'str-2', name: 'Chair Sit-to-Stands (Chair Squats)', durationSeconds: 90, category: 'Strength' },
      { exerciseId: 'bal-1', name: 'Single-Leg Supported Balance', durationSeconds: 60, category: 'Balance' },
      { exerciseId: 'flx-1', name: 'Seated Hamstring Stretch', durationSeconds: 60, category: 'Flexibility' },
      { exerciseId: 'rel-2', name: 'Progressive Muscle Relaxation (PMR)', durationSeconds: 180, category: 'Relaxation' }
    ]
  }
];

export const EXERCISE_SAFETY_DISCLAIMER =
  "Exercise recommendations are intended for general wellness and educational purposes, not medical advice. They do not replace professional medical advice, diagnosis, or prescribed rehabilitation programs. Follow your healthcare professional's restrictions and stop exercising if you experience pain, dizziness, chest discomfort, or unusual breathlessness.";
