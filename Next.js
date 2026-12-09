import React, { useState, useEffect, useRef, useMemo } from 'react' 
import {
  Check,
  ChevronDown,
  Moon,
  Sun,
  Camera,
  CheckCircle2,
  ArrowUpRight,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';

/**
 * Coach Studio — White-Label Client Transformation Portal
 * Zero mention of any personal coach name; uses "Coach Studio" and "Coach".
 * Single-file responsive React implementation with tactile handmade paper grain,
 * Dark Athletic theme via View Transitions API circular reveal, sliding tabs & chips,
 * odometer digits, ghost pose wipe slider, and 3.4s FLIP-to-paper-plane submit choreography.
 */

const INITIAL_HABITS = [
  { id: 'steps', label: '10,000 steps', done: true },
  { id: 'kcal', label: '2,150 kcal hit', done: true },
  { id: 'protein', label: '140g protein', done: true },
  { id: 'water', label: '3.5L water', done: false },
  { id: 'sleep', label: '7.5h sleep', done: false },
  { id: 'sugar', label: 'Zero sugar', done: false },
];

const WORKOUT_SPLITS = [
  { id: 'push', label: 'Push strength' },
  { id: 'pull', label: 'Pull & back' },
  { id: 'legs', label: 'Legs & core' },
  { id: 'cardio', label: '45m cardio' },
  { id: 'mobility', label: 'Mobility' },
  { id: 'rest', label: 'Active rest' },
];

const INITIAL_CHECKINS = [
  {
    id: 'ci-1',
    title: 'Sun · Sunday Physique',
    badge: '-0.5 KG',
    summary: '74.5 kg · 10,920 steps',
    timeAgo: 'Last week',
    macros: ['2,140 kcal', '145g P', '220g C', '68g F'],
    quoteLines: [
      'Waistline tightened noticeably in the side pose—',
      'keep carbs at 220g this week and push toward 73.8 kg.',
    ],
  },
  {
    id: 'ci-2',
    title: 'Thu · Pull & Back',
    badge: '6/6 HABITS',
    summary: '74.4 kg · 11,200 steps',
    timeAgo: '3 days ago',
    macros: ['2,160 kcal', '148g P', '215g C', '70g F'],
    quoteLines: [
      'Zero strength drop on rows despite being 5 kg down from Week 1.',
      'Keep water at 3.5L before Sunday weigh-in.',
    ],
  },
  {
    id: 'ci-3',
    title: 'Tue · Legs & Core',
    badge: 'REVIEWED',
    summary: '74.5 kg · 10,410 steps',
    timeAgo: '5 days ago',
    macros: ['2,120 kcal', '142g P', '225g C', '66g F'],
    quoteLines: [
      'Solid squat progression on a calorie deficit—',
      'this is the exact consistency that wins Week 8.',
    ],
  },
];

const POSE_SHAPES = {
  front: {
    label: 'Front',
    title: 'Upload front relaxed pose',
    hint: 'Align shoulders and waist with the Week 7 ghost guide',
    ghost: (
      <>
        <circle cx="50" cy="18" r="8" />
        <path d="M35 32 C35 28, 65 28, 65 32 L69 54 L63 55 L60 39 L58 62 L61 92 L53 92 L50 66 L47 92 L39 92 L42 62 L40 39 L37 55 L31 54 Z" />
      </>
    ),
    outline: (
      <>
        <circle cx="50" cy="18" r="7.5" />
        <path
          d="M35 32 C35 28, 65 28, 65 32 L69 54 L63 55 L60 39 L58 62 L61 92 L53 92 L50 66 L47 92 L39 92 L42 62 L40 39 L37 55 L31 54 Z"
          strokeDasharray="4 3"
        />
      </>
    ),
  },
  side: {
    label: 'Side',
    title: 'Upload side profile pose',
    hint: 'Stand sideways with arms relaxed to track waist depth',
    ghost: (
      <>
        <circle cx="51" cy="18" r="7.5" />
        <path d="M44 30 C44 27, 58 28, 59 34 L57 57 L58 92 L47 92 L45 60 L43 44 Z" />
      </>
    ),
    outline: (
      <>
        <circle cx="51" cy="18" r="7" />
        <path
          d="M44 30 C44 27, 58 28, 59 34 L57 57 L58 92 L47 92 L45 60 L43 44 Z"
          strokeDasharray="4 3"
        />
      </>
    ),
  },
  back: {
    label: 'Back',
    title: 'Upload back relaxed pose',
    hint: 'Capture upper-back taper and lower-back tightness',
    ghost: (
      <>
        <circle cx="50" cy="18" r="8" />
        <path d="M33 32 C33 27, 67 27, 67 32 L71 53 L64 55 L61 38 L58 62 L61 92 L53 92 L50 66 L47 92 L39 92 L42 62 L39 38 L36 55 L29 53 Z" />
      </>
    ),
    outline: (
      <>
        <circle cx="50" cy="18" r="7.5" />
        <path
          d="M33 32 C33 27, 67 27, 67 32 L71 53 L64 55 L61 38 L58 62 L61 92 L53 92 L50 66 L47 92 L39 92 L42 62 L39 38 L36 55 L29 53 Z"
          strokeDasharray="4 3"
        />
      </>
    ),
  },
};

export default function App() {
  // Theme & Reduced Motion
  const [theme, setTheme] = useState('paper'); // 'paper' | 'dark'
  const isDark = theme === 'dark';
  const themeBtnRef = useRef(null);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Scroll state for compact sticky header
  const [isScrolled, setIsScrolled] = useState(false);

  // On-load animation progress
  const [mounted, setMounted] = useState(false);
  const [heroLostAnim, setHeroLostAnim] = useState(0);
  const [barAnimPct, setBarAnimPct] = useState(0);
  const [sparkProgress, setSparkProgress] = useState(0);

  // Transformation & Check-in Data
  const startWeight = 79.4;
  const lastWeekWeight = 74.5;
  const week8Goal = 73.8;
  const priorWeeks = [79.4, 78.5, 77.7, 76.9, 76.0, 75.0, 74.5];

  const [streakDays, setStreakDays] = useState(14);
  const [weight, setWeight] = useState(74.2);
  const [habits, setHabits] = useState(INITIAL_HABITS);
  const [habitRipple, setHabitRipple] = useState({}); // { [id]: { x, y, key } }
  const [perfectPulse, setPerfectPulse] = useState(false);

  const [activeTab, setActiveTab] = useState('log'); // 'log' | 'macros' | 'stats'
  const [selectedSplit, setSelectedSplit] = useState('push');

  // Macros & Body Stats State
  const [macros, setMacros] = useState({
    kcal: 2150,
    protein: 146,
    carbs: 218,
    fats: 68,
  });
  const [bodyStats, setBodyStats] = useState({
    waistCm: 79.5,
    chestCm: 102.0,
    armsCm: 37.2,
  });

  // Physique Check-in & Ghost Wipe Slider State
  const [poseAngle, setPoseAngle] = useState('front');
  const [uploadedPhotos, setUploadedPhotos] = useState({});
  const [wipePercent, setWipePercent] = useState(55);
  const [bracketPulse, setBracketPulse] = useState(false);
  const fileInputRef = useRef(null);

  // Recent Check-ins Accordion State (Latest expanded by default)
  const [checkins, setCheckins] = useState(INITIAL_CHECKINS);
  const [expandedId, setExpandedId] = useState(INITIAL_CHECKINS[0].id);

  // Submission & 3.4s FLIP Sequence State
  const [submitted, setSubmitted] = useState(false);
  const [toastText, setToastText] = useState('');
  const [ctaPressing, setCtaPressing] = useState(false);
  const [ctaRipple, setCtaRipple] = useState(null);
  const ctaRef = useRef(null);

  // Submit Animation Overlay State
  // phase: 'idle' | 'flip' | 'checklist' | 'folding' | 'flying'
  const [submitOverlay, setSubmitOverlay] = useState({
    active: false,
    phase: 'idle',
    startRect: null,
    flipMoved: false,
    scrimVisible: false,
    resolvedCount: 0, // 0..4
  });
  const submitCancelRef = useRef(false);
  const submitTimersRef = useRef([]);

  // Long-press weight stepper refs
  const holdTimeoutRef = useRef(null);
  const holdIntervalRef = useRef(null);

  // Derived Reconciled Numbers
  const doneCount = habits.filter((h) => h.done).length;
  const totalHabits = habits.length;
  const completionRatio = doneCount / totalHabits;

  const actualLost = +(startWeight - weight).toFixed(1);
  const deltaVsLastWeek = +(weight - lastWeekWeight).toFixed(1);
  const remainingToGoal = Math.max(0, +(weight - week8Goal).toFixed(1));
  const targetGoalPct = Math.min(
    100,
    Math.max(0, Math.round(((startWeight - weight) / (startWeight - week8Goal)) * 100))
  );

  // Load Google Fonts cleanly
  useEffect(() => {
    const id = 'coach-studio-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@1,6..72,400&family=Space+Grotesk:wght@600;700&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // Scroll listener for compact header bar
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // On-Load Choreography: Staggered Cards + 800ms Count-up + Sparkline Draw + 700ms Goal Bar Fill
  useEffect(() => {
    setMounted(true);
    if (reducedMotion) {
      setHeroLostAnim(actualLost);
      setBarAnimPct(targetGoalPct);
      setSparkProgress(1);
      return;
    }

    const startTime = performance.now();
    let rafId;
    const initialTargetLost = +(startWeight - 74.2).toFixed(1);
    const initialTargetBar = 93;

    const tick = (now) => {
      const elapsed = now - startTime;

      // 0 - 800ms: Count up -5.2 with ease-out cubic
      const pCount = Math.min(1, elapsed / 800);
      const easeCount = 1 - Math.pow(1 - pCount, 3);
      setHeroLostAnim(+(initialTargetLost * easeCount).toFixed(1));

      // 150 - 850ms: Goal bar fills to 93% over 700ms
      const pBar = Math.min(1, Math.max(0, (elapsed - 150) / 700));
      const easeBar = 1 - Math.pow(1 - pBar, 3);
      setBarAnimPct(Math.round(initialTargetBar * easeBar));

      // 100 - 1150ms: Sparkline stroke, dots, and gradient
      const pSpark = Math.min(1, Math.max(0, (elapsed - 100) / 1050));
      setSparkProgress(pSpark);

      if (elapsed < 1200) {
        rafId = requestAnimationFrame(tick);
      } else {
        setHeroLostAnim(initialTargetLost);
        setBarAnimPct(initialTargetBar);
        setSparkProgress(1);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  // Keep hero count-up and goal bar synced whenever user steps weight after mount
  useEffect(() => {
    if (!mounted) return;
    if (sparkProgress >= 1) {
      setHeroLostAnim(actualLost);
      setBarAnimPct(targetGoalPct);
    }
  }, [weight, actualLost, targetGoalPct, mounted, sparkProgress]);

  // View Transitions API Circular Theme Reveal
  const handleToggleTheme = (e) => {
    const nextTheme = theme === 'paper' ? 'dark' : 'paper';
    if (
      reducedMotion ||
      typeof document === 'undefined' ||
      !document.startViewTransition
    ) {
      setTheme(nextTheme);
      return;
    }

    const btn = themeBtnRef.current;
    const rect = btn
      ? btn.getBoundingClientRect()
      : { left: e.clientX, top: e.clientY, width: 0, height: 0 };
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      setTheme(nextTheme);
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 460,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    });
  };

  // Habit Tap with Exact Tap-Coordinate Circular Clip-Path Fill & Perfect Day Pulse
  const handleToggleHabit = (id, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;

    setHabitRipple((prev) => ({
      ...prev,
      [id]: { x, y, key: Date.now() },
    }));

    setSubmitted(false);
    setHabits((prev) => {
      const next = prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h));
      const nextDone = next.filter((h) => h.done).length;
      if (nextDone === totalHabits && doneCount !== totalHabits) {
        setPerfectPulse(true);
        navigator.vibrate?.(12);
        setTimeout(() => setPerfectPulse(false), 650);
      }
      return next;
    });
  };

  // Weight Stepper with Accelerating Press-and-Hold
  const stepWeight = (delta) => {
    setSubmitted(false);
    setWeight((prev) => {
      const next = +(prev + delta).toFixed(1);
      return Math.min(150, Math.max(40, next));
    });
  };

  const stopWeightHold = () => {
    clearTimeout(holdTimeoutRef.current);
    clearInterval(holdIntervalRef.current);
  };

  const startWeightHold = (delta) => {
    stepWeight(delta);
    stopWeightHold();
    holdTimeoutRef.current = setTimeout(() => {
      let ticks = 0;
      holdIntervalRef.current = setInterval(() => {
        ticks += 1;
        stepWeight(ticks > 10 ? delta * 2 : delta);
      }, 85);
    }, 600);
  };

  useEffect(() => () => stopWeightHold(), []);

  // Physique Upload & Simulated Sample Photo Capture
  const triggerBracketPulse = () => {
    setBracketPulse(true);
    setTimeout(() => setBracketPulse(false), 1100);
  };

  const handlePhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPhotos((prev) => ({ ...prev, [poseAngle]: url }));
    setSubmitted(false);
    triggerBracketPulse();
  };

  const handleSimulateSnap = () => {
    // Creates a crisp inline SVG data-URI athletic silhouette preview for instant testing
    const svgData = encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#354425"/>
            <stop offset="100%" stop-color="#1E2715"/>
          </linearGradient>
        </defs>
        <rect width="240" height="240" fill="url(#bg)"/>
        <circle cx="120" cy="54" r="18" fill="#CBE4AE" opacity="0.9"/>
        <path d="M84 86 C84 76, 156 76, 156 86 L166 138 L152 141 L144 102 L139 156 L146 224 L127 224 L120 164 L113 224 L94 224 L101 156 L96 102 L88 141 L74 138 Z" fill="#CBE4AE" opacity="0.9"/>
        <text x="120" y="24" text-anchor="middle" fill="#E9EFE0" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="1.5">WEEK 8 · ${POSE_SHAPES[poseAngle].label.toUpperCase()}</text>
      </svg>`
    );
    setUploadedPhotos((prev) => ({
      ...prev,
      [poseAngle]: `data:image/svg+xml;utf8,${svgData}`,
    }));
    setSubmitted(false);
    triggerBracketPulse();
  };

  // Clear scheduled submit sequence timers
  const clearSubmitTimers = () => {
    submitTimersRef.current.forEach((id) => clearTimeout(id));
    submitTimersRef.current = [];
  };

  // Finalize Landing State (at 2,900ms or upon tap-to-skip)
  const completeLanding = () => {
    clearSubmitTimers();
    setSubmitOverlay({
      active: false,
      phase: 'idle',
      startRect: null,
      flipMoved: false,
      scrimVisible: false,
      resolvedCount: 0,
    });
    setCtaPressing(false);

    if (!submitted) {
      setSubmitted(true);
      setStreakDays((s) => s + 1);
      const splitLabel =
        WORKOUT_SPLITS.find((s) => s.id === selectedSplit)?.label || 'Check-in';
      const diffBadge =
        deltaVsLastWeek <= 0
          ? `${deltaVsLastWeek.toFixed(1)} KG`
          : `+${deltaVsLastWeek.toFixed(1)} KG`;
      const newEntry = {
        id: `ci-${Date.now()}`,
        title: `Sun · ${splitLabel}`,
        badge: diffBadge,
        summary: `${weight.toFixed(1)} kg · ${doneCount}/${totalHabits} habits`,
        timeAgo: 'Just now',
        macros: [
          `${macros.kcal.toLocaleString()} kcal`,
          `${macros.protein}g P`,
          `${macros.carbs}g C`,
          `${macros.fats}g F`,
        ],
        quoteLines: [
          `Logged at ${weight.toFixed(1)} kg with ${doneCount}/${totalHabits} daily habits complete.`,
          'Sent directly to Coach for Week 8 feedback.',
        ],
      };
      setCheckins((prev) => [newEntry, ...prev]);
      setExpandedId(newEntry.id);
    }

    setToastText('Coach usually replies within 24h');
    setTimeout(() => {
      setToastText((prev) =>
        prev === 'Coach usually replies within 24h' ? '' : prev
      );
    }, 3600);
  };

  // Signature 3.4-Second Submit Choreography
  const handleStartSubmitSequence = (e) => {
    if (submitOverlay.active) return;

    // Reduced-motion fallback: clean 300ms crossfade straight to landing
    if (reducedMotion) {
      navigator.vibrate?.(10);
      completeLanding();
      return;
    }

    submitCancelRef.current = false;
    clearSubmitTimers();

    // Beat 1: 0–150ms Press + Ripple + Haptic + "Sending…"
    const btnEl = ctaRef.current;
    const rect = btnEl
      ? btnEl.getBoundingClientRect()
      : {
          left: window.innerWidth / 2 - 160,
          top: window.innerHeight - 76,
          width: 320,
          height: 52,
        };

    const tapX = e?.clientX ? e.clientX - rect.left : rect.width / 2;
    const tapY = e?.clientY ? e.clientY - rect.top : rect.height / 2;

    setCtaPressing(true);
    setCtaRipple({ x: tapX, y: tapY, key: Date.now() });
    navigator.vibrate?.(10);

    const schedule = (ms, fn) => {
      const id = setTimeout(() => {
        if (!submitCancelRef.current) fn();
      }, ms);
      submitTimersRef.current.push(id);
    };

    // Beat 2: 150–550ms FLIP Button to Center + Scrim/Blur fade in (300ms)
    schedule(150, () => {
      setCtaPressing(false);
      setSubmitOverlay({
        active: true,
        phase: 'flip',
        startRect: rect,
        flipMoved: false,
        scrimVisible: false,
        resolvedCount: 0,
      });

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setSubmitOverlay((prev) => ({
            ...prev,
            flipMoved: true,
            scrimVisible: true,
          }));
        });
      });
    });

    // Beat 3: 550–750ms Checklist card rises from pill
    schedule(550, () => {
      setSubmitOverlay((prev) => ({
        ...prev,
        phase: 'checklist',
        resolvedCount: 0,
      }));
    });

    // Beat 4: 750–1,750ms Rows resolve one by one (250ms apart)
    [750, 1000, 1250, 1500].forEach((ts, idx) => {
      schedule(ts, () => {
        navigator.vibrate?.(6);
        setSubmitOverlay((prev) => ({
          ...prev,
          resolvedCount: idx + 1,
        }));
      });
    });

    // Beat 5: 1,750–2,050ms Fold into 40px Olive Paper-Plane SVG
    schedule(1750, () => {
      setSubmitOverlay((prev) => ({
        ...prev,
        phase: 'folding',
      }));
    });

    // Beat 6: 2,050–2,900ms Curved offset-path Flight + Dotted SVG Trail
    schedule(2050, () => {
      setSubmitOverlay((prev) => ({
        ...prev,
        phase: 'flying',
      }));
    });

    // Beat 7: 2,900–3,400ms Landing (Fade out scrim, morph pills, increment streak, show toast)
    schedule(2900, () => {
      setSubmitOverlay((prev) => ({
        ...prev,
        scrimVisible: false,
      }));
    });

    schedule(3350, () => {
      completeLanding();
    });
  };

  const handleSkipSequence = () => {
    if (!submitOverlay.active) return;
    submitCancelRef.current = true;
    completeLanding();
  };

  // Sparkline Geometry (W1..W8)
  const allWeights = [...priorWeeks, weight];
  const minChartW = Math.min(...allWeights, week8Goal) - 0.5;
  const maxChartW = Math.max(...allWeights) + 0.5;
  const sparkCoords = allWeights.map((w, idx) => {
    const x = 18 + (idx / 7) * 284;
    const y = 52 - ((w - minChartW) / (maxChartW - minChartW || 1)) * 38;
    return { x: +x.toFixed(1), y: +y.toFixed(1), w, wk: `W${idx + 1}` };
  });
  const sparkLineD = sparkCoords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
  const sparkAreaD = `${sparkLineD} L ${sparkCoords[7].x} 60 L ${sparkCoords[0].x} 60 Z`;

  // Checklist rows data for the 3.4s modal
  const hasAnyPhoto = Object.keys(uploadedPhotos).length > 0;
  const selectedSplitLabel =
    WORKOUT_SPLITS.find((s) => s.id === selectedSplit)?.label || 'Push strength';
  const checklistRows = [
    {
      id: 'habits',
      label: `Habits · ${doneCount}/${totalHabits}`,
      status: 'ok',
    },
    {
      id: 'weight',
      label: `Weight · ${weight.toFixed(1)} kg`,
      status: 'ok',
    },
    {
      id: 'workout',
      label: `Workout · ${selectedSplitLabel}`,
      status: 'ok',
    },
    {
      id: 'photo',
      label: hasAnyPhoto ? 'Physique photo · Uploaded' : 'Physique photo · Skipped',
      status: hasAnyPhoto ? 'ok' : 'skipped',
    },
  ];

  const activeTabIndex = activeTab === 'log' ? 0 : activeTab === 'macros' ? 1 : 2;
  const activeSplitIndex = Math.max(
    0,
    WORKOUT_SPLITS.findIndex((s) => s.id === selectedSplit)
  );

  // FLIP transform calculation from start button rect to screen center
  const getFlipInitialTransform = () => {
    const r = submitOverlay.startRect;
    if (!r || typeof window === 'undefined') return 'translate(0px, 0px) scale(1, 1)';
    const startCx = r.left + r.width / 2;
    const startCy = r.top + r.height / 2;
    const targetCx = window.innerWidth / 2;
    const targetCy = window.innerHeight / 2;
    const dx = startCx - targetCx;
    const dy = startCy - targetCy;
    const sx = r.width / 220;
    const sy = r.height / 48;
    return `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
  };

  return (
    <div
      data-theme={theme}
      className="relative min-h-screen w-full overflow-x-hidden transition-colors duration-300 selection:bg-[#4B5E35]/20"
      style={{
        fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
        fontVariantNumeric: 'tabular-nums',
        backgroundColor: isDark ? '#0C0F0D' : '#FAF9F5',
        color: isDark ? '#F4F6F2' : '#141712',
        backgroundImage: isDark
          ? 'repeating-linear-gradient(90deg, transparent, transparent 47px, rgba(163, 184, 138, 0.04) 47px, rgba(163, 184, 138, 0.04) 48px)'
          : 'repeating-linear-gradient(90deg, transparent, transparent 47px, rgba(61, 79, 43, 0.042) 47px, rgba(61, 79, 43, 0.042) 48px)',
      }}
    >
      {/* GLOBAL STYLES, KEYFRAMES, VIEW TRANSITION & PAPER GRAIN */}
      <style>{`
        .font-display {
          font-family: 'Space Grotesk', ui-sans-serif, system-ui, sans-serif;
          font-weight: 700;
        }
        .font-quote {
          font-family: 'Newsreader', Georgia, serif;
          font-style: italic;
          font-weight: 400;
        }

        /* View Transitions API Circular Theme Reveal */
        ::view-transition-old(root),
        ::view-transition-new(root) {
          animation: none;
          mix-blend-mode: normal;
        }
        ::view-transition-new(root) {
          z-index: 9999;
        }

        /* Level 1: Elevated Card (20px radius, 1px hairline border) */
        .surface-card {
          background-color: ${isDark ? '#151A17' : '#FFFFFF'};
          border: 1px solid ${isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(20, 23, 18, 0.08)'};
          box-shadow: ${
            isDark
              ? '0 10px 28px rgba(0, 0, 0, 0.36)'
              : '0 8px 24px rgba(20, 23, 18, 0.04), 0 1px 2px rgba(20, 23, 18, 0.025)'
          };
          border-radius: 20px;
        }

        /* Level 2: Recessed Tonal Well (12px radius, flat) */
        .surface-well {
          background-color: ${isDark ? '#1D231F' : '#F2F1EC'};
          border-radius: 12px;
        }

        .radius-control {
          border-radius: 12px;
        }

        /* High Contrast Secondary & Caption Text (>= 4.5:1) */
        .ink-secondary {
          color: ${isDark ? '#B8BFB4' : '#484D43'};
        }
        .ink-caption {
          color: ${isDark ? '#A0A89C' : '#555B4F'};
        }

        /* Olive Accent & Sage Tints */
        .sage-tint {
          background-color: ${isDark ? 'rgba(114, 140, 82, 0.22)' : '#E9EFE0'};
          color: ${isDark ? '#CBE4AE' : '#2E3D1E'};
        }

        /* Circular Tap Clip-Path Fill on Habits */
        @keyframes habitCircleFill {
          0% {
            clip-path: circle(0% at var(--tap-x) var(--tap-y));
          }
          100% {
            clip-path: circle(150% at var(--tap-x) var(--tap-y));
          }
        }
        .habit-clip-fill {
          animation: habitCircleFill 300ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        /* SVG Checkmark Draw */
        @keyframes strokeDraw {
          to {
            stroke-dashoffset: 0;
          }
        }
        .draw-check {
          stroke-dasharray: 24;
          stroke-dashoffset: 24;
          animation: strokeDraw 240ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        /* Odometer Digit Roll */
        @keyframes odometerRoll {
          0% {
            opacity: 0;
            transform: translateY(8px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .odometer-digit {
          display: inline-block;
          animation: odometerRoll 200ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        /* Perfect Day 6/6 Pulse & CTA Breathing Glow */
        @keyframes perfectPulseAnim {
          0% { transform: scale(1); }
          45% { transform: scale(1.12); }
          100% { transform: scale(1); }
        }
        .perfect-pulse {
          animation: perfectPulseAnim 450ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        @keyframes breathingOliveGlow {
          0%, 100% {
            box-shadow: 0 8px 22px -2px rgba(75, 94, 53, 0.32), 0 0 0 0 rgba(114, 140, 82, 0.15);
          }
          50% {
            box-shadow: 0 12px 30px 0px rgba(75, 94, 53, 0.58), 0 0 0 5px rgba(114, 140, 82, 0.25);
          }
        }
        .cta-breathing-glow {
          animation: breathingOliveGlow 2s ease-in-out infinite;
        }

        /* Button Press Ripple */
        @keyframes btnRipple {
          0% {
            transform: translate(-50%, -50%) scale(0);
            opacity: 0.45;
          }
          100% {
            transform: translate(-50%, -50%) scale(3.2);
            opacity: 0;
          }
        }
        .animate-btn-ripple {
          animation: btnRipple 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        /* Checklist Row Pop */
        @keyframes rowPop {
          0% { transform: scale(1); }
          50% { transform: scale(1.15); }
          100% { transform: scale(1); }
        }
        .row-pop {
          animation: rowPop 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        /* Paper-Plane Curved Offset-Path Flight (2,050ms - 2,900ms = 850ms) */
        @keyframes planeCurvedFlight {
          0% {
            offset-distance: 0%;
            transform: scale(1);
            opacity: 1;
          }
          80% {
            opacity: 1;
          }
          100% {
            offset-distance: 100%;
            transform: scale(0.4);
            opacity: 0;
          }
        }
        .plane-flight-motion {
          offset-path: path('M 0 0 C 48 -18, 118 -85, 220 -260');
          offset-rotate: auto;
          animation: planeCurvedFlight 850ms cubic-bezier(0.55, 0, 1, 0.45) forwards;
          will-change: transform, offset-distance, opacity;
        }

        /* Dotted Trail Reveal along Plane Curve */
        @keyframes trailDraw {
          0% {
            stroke-dashoffset: 360;
            opacity: 0.9;
          }
          75% {
            stroke-dashoffset: 0;
            opacity: 0.85;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 0;
          }
        }
        .plane-trail-path {
          stroke-dasharray: 5 7;
          stroke-dashoffset: 360;
          animation: trailDraw 850ms cubic-bezier(0.55, 0, 1, 0.45) forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* TACTILE HANDMADE COTTON-PAPER GRAIN OVERLAY */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          opacity: isDark ? 0.032 : 0.048,
          mixBlendMode: isDark ? 'screen' : 'multiply',
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='cottonGrain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23cottonGrain)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* COMPACT FROSTED STICKY HEADER BAR (Appears on scroll > 36px) */}
      <div
        className={`fixed inset-x-0 top-0 z-30 transition-all duration-200 ${
          isScrolled
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none -translate-y-full opacity-0'
        }`}
        style={{
          backgroundColor: isDark
            ? 'rgba(12, 15, 13, 0.84)'
            : 'rgba(250, 249, 245, 0.84)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${
            isDark ? 'rgba(255,255,255,0.08)' : 'rgba(20,23,18,0.08)'
          }`,
        }}
      >
        <div className="mx-auto flex h-13 max-w-[460px] items-center justify-between px-6 py-2.5 lg:max-w-[1040px]">
          <div className="flex items-center gap-2 text-[13px] font-semibold">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: isDark ? '#728C52' : '#4B5E35' }}
            />
            <span className="ink-secondary">Coach Studio</span>
            <span className="ink-caption">·</span>
            <span className="font-display text-[15px]">Hi, Rohan</span>
          </div>

          <span className="sage-tint rounded-full px-2.5 py-1 text-[12px] font-bold tracking-[0.06em] uppercase">
            {streakDays}-DAY STREAK
          </span>
        </div>
      </div>

      {/* MAIN CONTENT SHELL: Consistent 24px (px-6) Outer Gutters Everywhere */}
      <div className="relative z-20 mx-auto w-full max-w-[460px] px-6 pt-6 pb-32 lg:max-w-[1040px] lg:pt-8 lg:pb-12">
        {/* TOP HEADER (Stagger 0ms) */}
        <header
          className={`mb-6 transition-all duration-500 ${
            mounted ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          {/* Row 1: Quiet 13px Label Wordmark + Circular Theme Toggle */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: isDark ? '#728C52' : '#4B5E35' }}
              />
              <span className="text-[13px] font-semibold tracking-[0.01em] ink-secondary">
                Coach Studio
              </span>
            </div>

            <button
              ref={themeBtnRef}
              type="button"
              onClick={handleToggleTheme}
              aria-label={isDark ? 'Switch to Handmade Paper theme' : 'Switch to Dark Athletic theme'}
              className="flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5E35]"
              style={{
                backgroundColor: isDark ? '#151A17' : '#FFFFFF',
                border: `1px solid ${
                  isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(20, 23, 18, 0.1)'
                }`,
              }}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[#CBE4AE]" />
              ) : (
                <Moon className="h-4 w-4 text-[#141712]" />
              )}
            </button>
          </div>

          {/* Row 2: Greeting Title + Right-Aligned 14-DAY STREAK Pill on Same Row */}
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h1 className="font-display text-[22px] leading-[1.2] tracking-[-0.02em]">
                Hi, Rohan
              </h1>
              <p className="mt-1 text-[14px] leading-[1.4] ink-secondary">
                Week 8 check-in with{' '}
                <span
                  className="font-semibold"
                  style={{ color: isDark ? '#F4F6F2' : '#141712' }}
                >
                  Coach
                </span>
              </p>
            </div>

            <span
              key={streakDays}
              className="sage-tint odometer-digit shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold tracking-[0.06em] uppercase"
            >
              {streakDays}-DAY STREAK
            </span>
          </div>
        </header>

        {/* RESPONSIVE ASYMMETRIC GRID: 1-Col Mobile, 12-Col Desktop (5 Sticky Left + 7 Right) with 24px (gap-6) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT COLUMN (5 Cols Sticky on Desktop) */}
          <div className="flex flex-col gap-6 lg:sticky lg:top-8 lg:col-span-5">
            {/* CARD 1: 8-WEEK TRANSFORMATION (Stagger 60ms) */}
            <section
              style={{ transitionDelay: '60ms' }}
              className={`surface-card p-6 transition-all duration-500 ${
                mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-[20px] leading-[1.25] tracking-[-0.015em]">
                    8-week transformation
                  </h2>
                  <p className="mt-1 text-[12px] font-medium ink-caption">
                    Started at {startWeight.toFixed(1)} kg on Oct 14
                  </p>
                </div>

                <span className="surface-well shrink-0 px-3 py-1.5 text-[12px] font-semibold ink-secondary">
                  Week 8 of 8
                </span>
              </div>

              {/* Display Numeral (46px Space Grotesk, Counts Up on Load) */}
              <div className="mt-4 flex items-baseline gap-2">
                <span
                  className="font-display text-[46px] leading-none tracking-[-0.03em]"
                  style={{ color: isDark ? '#CBE4AE' : '#2E3D1E' }}
                >
                  {heroLostAnim >= 0
                    ? `-${heroLostAnim.toFixed(1)}`
                    : `+${Math.abs(heroLostAnim).toFixed(1)}`}
                </span>
                <span className="text-[14px] font-medium ink-secondary">kg lost</span>
              </div>

              {/* Level 2 Recessed Sparkline Well (Animated Path + Sequential Dots + Area Fade) */}
              <div className="surface-well mt-4 p-3.5">
                <div className="mb-1.5 flex items-center justify-between text-[12px]">
                  <span className="font-medium ink-secondary">8-week weight trend</span>
                  <span className="font-semibold">
                    {startWeight.toFixed(1)} → {weight.toFixed(1)} kg
                  </span>
                </div>

                <svg
                  viewBox="0 0 320 72"
                  className="h-[72px] w-full overflow-visible"
                  aria-label="8-week weight trend chart"
                >
                  <defs>
                    <linearGradient id="coachTrendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={isDark ? '#728C52' : '#4B5E35'}
                        stopOpacity="0.25"
                      />
                      <stop
                        offset="100%"
                        stopColor={isDark ? '#728C52' : '#4B5E35'}
                        stopOpacity="0.0"
                      />
                    </linearGradient>
                  </defs>

                  <line
                    x1="18"
                    y1="14"
                    x2="302"
                    y2="14"
                    stroke="currentColor"
                    strokeOpacity="0.1"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1="18"
                    y1="44"
                    x2="302"
                    y2="44"
                    stroke="currentColor"
                    strokeOpacity="0.1"
                    strokeDasharray="3 3"
                  />

                  {/* Area Gradient Fades In After Line & Dots */}
                  <path
                    d={sparkAreaD}
                    fill="url(#coachTrendGrad)"
                    style={{
                      opacity: Math.max(0, (sparkProgress - 0.65) / 0.35),
                      transition: 'opacity 250ms ease',
                    }}
                  />

                  {/* Sparkline Draws Left-to-Right via strokeDashoffset */}
                  <path
                    d={sparkLineD}
                    fill="none"
                    stroke={isDark ? '#728C52' : '#4B5E35'}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength="100"
                    strokeDasharray="100"
                    strokeDashoffset={(100 * (1 - Math.min(1, sparkProgress * 1.45))).toFixed(1)}
                  />

                  {/* 8 Data Dots Pop In Sequentially */}
                  {sparkCoords.map((pt, idx) => {
                    const dotThreshold = 0.25 + (idx / 7) * 0.55;
                    const visible = sparkProgress >= dotThreshold || sparkProgress >= 1;
                    const isFirst = idx === 0;
                    const isLast = idx === 7;
                    return (
                      <g
                        key={pt.wk}
                        style={{
                          opacity: visible ? 1 : 0,
                          transform: visible ? 'scale(1)' : 'scale(0.4)',
                          transformOrigin: `${pt.x}px ${pt.y}px`,
                          transition: 'opacity 180ms ease, transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                        }}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isLast ? 4.2 : 2.6}
                          fill={
                            isLast
                              ? isDark
                                ? '#728C52'
                                : '#4B5E35'
                              : isDark
                              ? '#151A17'
                              : '#FFFFFF'
                          }
                          stroke={isDark ? '#728C52' : '#4B5E35'}
                          strokeWidth={isLast ? 2 : 1.75}
                        />
                        <text
                          x={pt.x}
                          y="67"
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight={isLast ? '700' : '600'}
                          fill={
                            isLast
                              ? isDark
                                ? '#CBE4AE'
                                : '#2E3D1E'
                              : isDark
                              ? '#A0A89C'
                              : '#555B4F'
                          }
                        >
                          {pt.wk}
                        </text>
                        {(isFirst || isLast) && (
                          <text
                            x={isLast ? pt.x - 4 : pt.x + 6}
                            y={Math.max(10, pt.y - 7)}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="700"
                            fill={isDark ? '#F4F6F2' : '#141712'}
                          >
                            {pt.w.toFixed(1)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Clean 6px Goal Progress Bar (Fills to 93% over 700ms) */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-[12px]">
                  <span className="font-semibold ink-secondary">
                    {remainingToGoal > 0
                      ? `${remainingToGoal.toFixed(1)} kg left to hit Week 8 goal of ${week8Goal.toFixed(1)} kg`
                      : `Week 8 goal (${week8Goal.toFixed(1)} kg) reached`}
                  </span>
                  <span
                    className="font-bold"
                    style={{ color: isDark ? '#CBE4AE' : '#2E3D1E' }}
                  >
                    {barAnimPct}%
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: isDark ? '#1D231F' : '#E7E6DF' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300 ease-out"
                    style={{
                      width: `${barAnimPct}%`,
                      backgroundColor: isDark ? '#728C52' : '#4B5E35',
                    }}
                  />
                </div>
              </div>
            </section>

            {/* DESKTOP RECENT CHECK-INS (Stagger 180ms) */}
            <section
              style={{ transitionDelay: '180ms' }}
              className={`hidden transition-all duration-500 lg:block ${
                mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            >
              <RecentCheckinsList
                checkins={checkins}
                expandedId={expandedId}
                onToggle={(id) =>
                  setExpandedId((prev) => (prev === id ? null : id))
                }
                isDark={isDark}
              />
            </section>
          </div>

          {/* RIGHT COLUMN (7 Cols on Desktop): SUNDAY CHECK-IN WORKSPACE + INLINE CTA */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            <main
              style={{ transitionDelay: '120ms' }}
              className={`surface-card p-6 transition-all duration-500 ${
                mounted ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            >
              {/* Card Title + Morphing Status Pill */}
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-[20px] leading-[1.25] tracking-[-0.015em]">
                  Sunday check-in
                </h2>

                <span
                  className="rounded-full px-3 py-1 text-[12px] font-bold tracking-[0.06em] uppercase transition-all duration-300"
                  style={
                    submitted
                      ? {
                          backgroundColor: isDark
                            ? 'rgba(114, 140, 82, 0.24)'
                            : '#E9EFE0',
                          color: isDark ? '#CBE4AE' : '#2E3D1E',
                        }
                      : {
                          backgroundColor: isDark
                            ? 'rgba(217, 145, 42, 0.2)'
                            : '#FBF0DC',
                          color: isDark ? '#F5C378' : '#7A4708',
                        }
                  }
                >
                  {submitted ? 'SENT' : 'IN PROGRESS'}
                </span>
              </div>

              {/* Segmented Tabs with Shared Sliding Spring Thumb */}
              <div className="surface-well relative mt-4 grid grid-cols-3 p-1">
                {/* Sliding White/Card Thumb */}
                <div
                  aria-hidden="true"
                  className="radius-control pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/3)] transition-transform duration-300"
                  style={{
                    transform: `translateX(${activeTabIndex * 100}%)`,
                    transitionTimingFunction: 'cubic-bezier(0.34, 1.32, 0.64, 1)',
                    backgroundColor: isDark ? '#151A17' : '#FFFFFF',
                    boxShadow: '0 2px 8px rgba(20, 23, 18, 0.08)',
                  }}
                />

                {[
                  { id: 'log', label: "Today's log" },
                  { id: 'macros', label: 'Macros' },
                  { id: 'stats', label: 'Body stats' },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className="relative z-10 whitespace-nowrap py-2 text-[13px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5E35]"
                      style={{
                        color: active
                          ? isDark
                            ? '#F4F6F2'
                            : '#141712'
                          : isDark
                          ? '#B8BFB4'
                          : '#484D43',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: TODAY'S LOG */}
              {activeTab === 'log' && (
                <div className="mt-6 flex flex-col gap-6">
                  {/* A. DAILY HABITS (Single Odometer Counter + Circular Tap Clip-Path Fill) */}
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[13px] font-semibold tracking-[0.01em]">
                            Daily habits
                          </h3>
                          {doneCount === totalHabits && (
                            <span className="sage-tint odometer-digit rounded-full px-2.5 py-0.5 text-[12px] font-bold tracking-[0.04em]">
                              Perfect day
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[12px] font-medium ink-caption">
                          {totalHabits - doneCount === 0
                            ? 'All 6 habits completed today'
                            : `Tap to check off · ${totalHabits - doneCount} left for 100%`}
                        </p>
                      </div>

                      <div
                        className={`flex items-baseline gap-1.5 ${
                          perfectPulse ? 'perfect-pulse' : ''
                        }`}
                      >
                        <span
                          key={doneCount}
                          className="font-display odometer-digit text-[44px] leading-none tracking-[-0.03em]"
                        >
                          {doneCount}/{totalHabits}
                        </span>
                        <span className="text-[14px] font-medium ink-secondary">
                          done
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {habits.map((habit) => {
                        const rip = habitRipple[habit.id];
                        return (
                          <button
                            key={habit.id}
                            type="button"
                            onClick={(e) => handleToggleHabit(habit.id, e)}
                            aria-pressed={habit.done}
                            className="radius-control relative flex items-center gap-2.5 overflow-hidden px-3 py-2.5 text-left text-[14px] font-medium transition-transform duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5E35]"
                            style={{
                              backgroundColor: isDark ? '#151A17' : '#FFFFFF',
                              border: `1px solid ${
                                habit.done
                                  ? isDark
                                    ? 'rgba(114, 140, 82, 0.48)'
                                    : 'rgba(75, 94, 53, 0.36)'
                                  : isDark
                                  ? 'rgba(255, 255, 255, 0.1)'
                                  : 'rgba(20, 23, 18, 0.1)'
                              }`,
                              color: habit.done
                                ? isDark
                                  ? '#F4F6F2'
                                  : '#141712'
                                : isDark
                                ? '#B8BFB4'
                                : '#484D43',
                            }}
                          >
                            {/* Circular Sage Fill Expanding from Exact Tap Point */}
                            {habit.done && (
                              <span
                                key={rip?.key || 'init'}
                                aria-hidden="true"
                                className="habit-clip-fill pointer-events-none absolute inset-0"
                                style={{
                                  '--tap-x': rip ? `${rip.x}px` : '50%',
                                  '--tap-y': rip ? `${rip.y}px` : '50%',
                                  backgroundColor: isDark
                                    ? 'rgba(114, 140, 82, 0.22)'
                                    : '#E9EFE0',
                                }}
                              />
                            )}

                            <span
                              className="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors duration-200"
                              style={
                                habit.done
                                  ? {
                                      backgroundColor: isDark
                                        ? '#728C52'
                                        : '#4B5E35',
                                      color: '#FFFFFF',
                                    }
                                  : {
                                      border: `1.5px solid ${
                                        isDark ? '#697265' : '#9AA194'
                                      }`,
                                    }
                              }
                            >
                              {habit.done && (
                                <svg
                                  key={rip?.key || 'init-svg'}
                                  viewBox="0 0 24 24"
                                  className="h-2.5 w-2.5"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="3.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <polyline
                                    points="20 6 9 17 4 12"
                                    className="draw-check"
                                  />
                                </svg>
                              )}
                            </span>
                            <span className="relative z-10 truncate">
                              {habit.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* B. WORKOUT SPLIT: Symmetric 3x2 Grid with Sliding Olive Pill */}
                  <div>
                    <h3 className="mb-2.5 text-[13px] font-semibold tracking-[0.01em]">
                      Workout split
                    </h3>
                    <div
                      className="radius-control relative grid grid-cols-3 gap-2 p-1"
                      style={{
                        backgroundColor: isDark ? '#1D231F' : '#F2F1EC',
                      }}
                    >
                      {/* Shared Sliding Olive Highlight Pill across 3x2 Grid */}
                      <div
                        aria-hidden="true"
                        className="radius-control pointer-events-none absolute top-1 left-1 h-[calc((100%-16px)/2)] w-[calc((100%-24px)/3)] transition-transform duration-300"
                        style={{
                          backgroundColor: isDark ? '#728C52' : '#4B5E35',
                          transform: `translate(calc(${
                            activeSplitIndex % 3
                          } * (100% + 8px)), calc(${Math.floor(
                            activeSplitIndex / 3
                          )} * (100% + 8px)))`,
                          transitionTimingFunction:
                            'cubic-bezier(0.34, 1.32, 0.64, 1)',
                        }}
                      />

                      {WORKOUT_SPLITS.map((item) => {
                        const active = selectedSplit === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSelectedSplit(item.id);
                              setSubmitted(false);
                            }}
                            aria-pressed={active}
                            className="radius-control relative z-10 px-2 py-2.5 text-center text-[13px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5E35]"
                            style={{
                              color: active
                                ? '#FFFFFF'
                                : isDark
                                ? '#F4F6F2'
                                : '#141712',
                            }}
                          >
                            <span className="block truncate">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* C. SUNDAY WEIGHT STEPPER: Odometer Digits + Accelerating Hold + Color-Shifting Delta */}
                  <div className="surface-well p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[13px] font-semibold tracking-[0.01em]">
                        Sunday weight
                      </h3>
                      <span
                        key={deltaVsLastWeek <= 0 ? 'down' : 'up'}
                        className="odometer-digit rounded-full px-2.5 py-0.5 text-[12px] font-bold tracking-[0.05em] uppercase transition-colors duration-300"
                        style={
                          deltaVsLastWeek <= 0
                            ? {
                                backgroundColor: isDark
                                  ? 'rgba(114, 140, 82, 0.22)'
                                  : '#E9EFE0',
                                color: isDark ? '#CBE4AE' : '#2E3D1E',
                              }
                            : {
                                backgroundColor: isDark
                                  ? 'rgba(217, 145, 42, 0.22)'
                                  : '#FBF0DC',
                                color: isDark ? '#F5C378' : '#7A4708',
                              }
                        }
                      >
                        {deltaVsLastWeek <= 0
                          ? `${deltaVsLastWeek.toFixed(1)} KG VS WK 7`
                          : `+${deltaVsLastWeek.toFixed(1)} KG VS WK 7`}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onPointerDown={() => startWeightHold(-0.1)}
                        onPointerUp={stopWeightHold}
                        onPointerLeave={stopWeightHold}
                        onPointerCancel={stopWeightHold}
                        disabled={weight <= 40}
                        aria-label="Decrease weight by 0.1 kilograms"
                        className="radius-control flex h-11 w-11 shrink-0 items-center justify-center text-[20px] font-bold text-white transition-transform duration-150 hover:opacity-90 active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5E35]"
                        style={{
                          backgroundColor: isDark ? '#2B352E' : '#141712',
                        }}
                      >
                        −
                      </button>

                      <div className="flex flex-col items-center">
                        <div className="flex items-baseline gap-1.5">
                          <span
                            key={weight.toFixed(1)}
                            className="font-display odometer-digit text-[46px] leading-none tracking-[-0.03em]"
                          >
                            {weight.toFixed(1)}
                          </span>
                          <span className="text-[14px] font-medium ink-secondary">
                            kg
                          </span>
                        </div>
                        <span className="mt-1.5 text-[12px] font-medium ink-caption">
                          {deltaVsLastWeek === 0
                            ? `Unchanged from last week (${lastWeekWeight.toFixed(1)} kg)`
                            : deltaVsLastWeek < 0
                            ? `Down ${Math.abs(deltaVsLastWeek).toFixed(
                                1
                              )} kg from last week (${lastWeekWeight.toFixed(1)} kg)`
                            : `Up ${deltaVsLastWeek.toFixed(
                                1
                              )} kg from last week (${lastWeekWeight.toFixed(1)} kg)`}
                        </span>
                      </div>

                      <button
                        type="button"
                        onPointerDown={() => startWeightHold(0.1)}
                        onPointerUp={stopWeightHold}
                        onPointerLeave={stopWeightHold}
                        onPointerCancel={stopWeightHold}
                        disabled={weight >= 150}
                        aria-label="Increase weight by 0.1 kilograms"
                        className="radius-control flex h-11 w-11 shrink-0 items-center justify-center text-[20px] font-bold text-white transition-transform duration-150 hover:opacity-90 active:scale-95 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5E35]"
                        style={{
                          backgroundColor: isDark ? '#2B352E' : '#141712',
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* D. PHYSIQUE CHECK-IN WITH GHOST OVERLAY & BEFORE/AFTER WIPE SLIDER */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[13px] font-semibold tracking-[0.01em]">
                        Physique check-in
                      </h3>
                      <span className="sage-tint rounded-full px-3 py-1 text-[12px] font-bold tracking-[0.04em]">
                        • Week 7 ghost: On
                      </span>
                    </div>

                    {/* Front / Side / Back Angle Tabs */}
                    <div className="surface-well mt-2.5 grid grid-cols-3 gap-1 p-1">
                      {Object.entries(POSE_SHAPES).map(([key, cfg]) => {
                        const active = poseAngle === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setPoseAngle(key)}
                            className="radius-control whitespace-nowrap py-1.5 text-[13px] font-semibold transition-all duration-150"
                            style={
                              active
                                ? {
                                    backgroundColor: isDark
                                      ? '#151A17'
                                      : '#FFFFFF',
                                    color: isDark ? '#F4F6F2' : '#141712',
                                    boxShadow:
                                      '0 2px 6px rgba(20, 23, 18, 0.08)',
                                  }
                                : {
                                    color: isDark ? '#B8BFB4' : '#484D43',
                                  }
                            }
                          >
                            {cfg.label}
                          </button>
                        );
                      })}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoFile}
                      className="hidden"
                    />

                    {/* If Photo Uploaded for Current Angle: Interactive Ghost vs New Wipe Comparison */}
                    {uploadedPhotos[poseAngle] ? (
                      <div
                        className="radius-control mt-3 p-4"
                        style={{
                          backgroundColor: isDark ? '#121714' : '#FCFBF8',
                          border: `1px solid ${
                            isDark
                              ? 'rgba(114, 140, 82, 0.45)'
                              : 'rgba(75, 94, 53, 0.35)'
                          }`,
                        }}
                      >
                        <div className="relative mx-auto h-48 w-48 overflow-hidden rounded-[12px]">
                          {/* Base Layer: Week 7 Ghost Guide */}
                          <div
                            className="absolute inset-0 flex flex-col items-center justify-center"
                            style={{
                              backgroundColor: isDark ? '#1D231F' : '#E9EFE0',
                            }}
                          >
                            <svg
                              viewBox="0 0 100 100"
                              className="h-32 w-32 opacity-45"
                              fill={isDark ? '#CBE4AE' : '#4B5E35'}
                            >
                              {POSE_SHAPES[poseAngle].ghost}
                            </svg>
                            <span className="text-[11px] font-bold tracking-wider uppercase ink-caption">
                              Week 7 Ghost
                            </span>
                          </div>

                          {/* Top Clipped Layer: Uploaded Week 8 Photo */}
                          <div
                            className="absolute inset-0"
                            style={{
                              clipPath: `inset(0 ${100 - wipePercent}% 0 0)`,
                            }}
                          >
                            <img
                              src={uploadedPhotos[poseAngle]}
                              alt={`Week 8 ${POSE_SHAPES[poseAngle].label} pose`}
                              className="h-full w-full object-cover"
                            />
                          </div>

                          {/* Wipe Divider Line */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                            style={{ left: `${wipePercent}%` }}
                          />

                          {/* Corner Alignment Brackets (Pulse Olive on Align) */}
                          <svg
                            viewBox="0 0 100 100"
                            className={`pointer-events-none absolute inset-0 h-full w-full p-2 transition-transform duration-300 ${
                              bracketPulse ? 'scale-105' : 'scale-100'
                            }`}
                            fill="none"
                            stroke={
                              bracketPulse
                                ? '#9DC174'
                                : isDark
                                ? '#CBE4AE'
                                : '#4B5E35'
                            }
                            strokeWidth="2.4"
                          >
                            <path d="M12 24 V12 H24 M76 12 H88 V24 M88 76 V88 H76 M24 88 H12 V76" />
                          </svg>
                        </div>

                        {/* Interactive Wipe Range Slider */}
                        <div className="mt-3">
                          <div className="mb-1 flex justify-between text-[12px] font-semibold ink-caption">
                            <span>Week 8 photo</span>
                            <span>Wipe: {wipePercent}%</span>
                            <span>Week 7 ghost</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={wipePercent}
                            onChange={(e) => setWipePercent(Number(e.target.value))}
                            aria-label="Wipe between Week 8 photo and Week 7 ghost"
                            className="w-full accent-[#4B5E35]"
                          />
                        </div>

                        <div className="mt-2 flex justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="surface-well px-3 py-1.5 text-[12px] font-semibold"
                          >
                            Replace file
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setUploadedPhotos((prev) => {
                                const copy = { ...prev };
                                delete copy[poseAngle];
                                return copy;
                              })
                            }
                            className="surface-well px-3 py-1.5 text-[12px] font-semibold ink-secondary"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Empty Dropzone with Crossfading Pose Silhouette & Corner Brackets */
                      <div
                        className="radius-control mt-3 flex flex-col items-center justify-center p-5 text-center"
                        style={{
                          backgroundColor: isDark ? '#121714' : '#FCFBF8',
                          border: `1.5px dashed ${
                            isDark ? 'rgba(255,255,255,0.22)' : '#B2B6AA'
                          }`,
                        }}
                      >
                        <div
                          className="radius-control relative flex h-24 w-24 items-center justify-center"
                          style={{
                            backgroundColor: isDark
                              ? 'rgba(114, 140, 82, 0.18)'
                              : '#E9EFE0',
                          }}
                        >
                          <svg
                            key={`ghost-${poseAngle}`}
                            viewBox="0 0 100 100"
                            className="odometer-digit absolute inset-0 h-full w-full p-2.5 opacity-25"
                            fill={isDark ? '#CBE4AE' : '#4B5E35'}
                          >
                            {POSE_SHAPES[poseAngle].ghost}
                          </svg>
                          <svg
                            key={`outline-${poseAngle}`}
                            viewBox="0 0 100 100"
                            className="odometer-digit relative z-10 h-full w-full p-2.5"
                            fill="none"
                            stroke={isDark ? '#CBE4AE' : '#4B5E35'}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            {POSE_SHAPES[poseAngle].outline}
                            <path
                              d="M14 22 V14 H22 M78 14 H86 V22 M86 78 V86 H78 M22 86 H14 V78"
                              strokeWidth="1.8"
                              opacity="0.65"
                            />
                          </svg>
                        </div>

                        <div className="mt-2.5 text-[14px] font-semibold">
                          {POSE_SHAPES[poseAngle].title}
                        </div>
                        <p className="mt-1 max-w-[270px] text-[12px] font-medium ink-caption">
                          {POSE_SHAPES[poseAngle].hint}
                        </p>

                        <div className="mt-3 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="radius-control inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-white transition-transform active:scale-95"
                            style={{
                              backgroundColor: isDark ? '#728C52' : '#4B5E35',
                            }}
                          >
                            <Camera className="h-3.5 w-3.5" />
                            <span>Choose photo</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleSimulateSnap}
                            className="surface-well px-3 py-2 text-[13px] font-semibold ink-secondary transition-opacity hover:opacity-80"
                          >
                            Use sample
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: MACROS */}
              {activeTab === 'macros' && (
                <div className="mt-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-[13px] font-semibold">
                        Daily macro targets
                      </h3>
                      <p className="mt-0.5 text-[12px] ink-caption">
                        Prescribed by Coach for Week 8
                      </p>
                    </div>
                    <span className="sage-tint rounded-full px-2.5 py-1 text-[12px] font-bold">
                      ON TARGET
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        key: 'kcal',
                        label: 'Calories',
                        unit: 'kcal',
                        target: 2150,
                      },
                      {
                        key: 'protein',
                        label: 'Protein',
                        unit: 'g',
                        target: 145,
                      },
                      {
                        key: 'carbs',
                        label: 'Carbohydrates',
                        unit: 'g',
                        target: 220,
                      },
                      { key: 'fats', label: 'Fats', unit: 'g', target: 68 },
                    ].map((m) => {
                      const val = macros[m.key];
                      const pct = Math.min(
                        100,
                        Math.round((val / m.target) * 100)
                      );
                      return (
                        <div key={m.key} className="surface-well p-4">
                          <div className="flex items-center justify-between text-[12px] font-medium ink-secondary">
                            <span>{m.label}</span>
                            <span>
                              Goal {m.target}
                              {m.unit}
                            </span>
                          </div>
                          <div className="font-display mt-1.5 text-[28px] leading-none">
                            {val}
                            <span className="ml-1 font-sans text-[13px] font-medium ink-secondary">
                              {m.unit}
                            </span>
                          </div>
                          <div
                            className="mt-3 h-1.5 w-full overflow-hidden rounded-full"
                            style={{
                              backgroundColor: isDark ? '#151A17' : '#DFDDD4',
                            }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: isDark ? '#728C52' : '#4B5E35',
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: BODY STATS */}
              {activeTab === 'stats' && (
                <div className="mt-6 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-[13px] font-semibold">
                        Tape measurements
                      </h3>
                      <p className="mt-0.5 text-[12px] ink-caption">
                        Compared against Week 1 baseline
                      </p>
                    </div>
                    <span className="sage-tint rounded-full px-2.5 py-1 text-[12px] font-bold">
                      -5.5 CM WAIST
                    </span>
                  </div>

                  {[
                    {
                      key: 'waistCm',
                      label: 'Waist (navel)',
                      w1: '85.0 cm',
                      step: 0.5,
                    },
                    {
                      key: 'chestCm',
                      label: 'Chest',
                      w1: '104.0 cm',
                      step: 0.5,
                    },
                    {
                      key: 'armsCm',
                      label: 'Arms (flexed)',
                      w1: '37.5 cm',
                      step: 0.2,
                    },
                  ].map((stat) => (
                    <div
                      key={stat.key}
                      className="surface-well flex items-center justify-between px-4 py-3"
                    >
                      <div>
                        <div className="text-[14px] font-semibold">
                          {stat.label}
                        </div>
                        <div className="text-[12px] ink-caption">
                          Week 1: {stat.w1}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setBodyStats((prev) => ({
                              ...prev,
                              [stat.key]: +(prev[stat.key] - stat.step).toFixed(
                                1
                              ),
                            }))
                          }
                          className="radius-control flex h-8 w-8 items-center justify-center font-bold text-white"
                          style={{
                            backgroundColor: isDark ? '#2B352E' : '#141712',
                          }}
                        >
                          −
                        </button>
                        <span className="font-display w-16 text-center text-[18px]">
                          {bodyStats[stat.key].toFixed(1)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setBodyStats((prev) => ({
                              ...prev,
                              [stat.key]: +(prev[stat.key] + stat.step).toFixed(
                                1
                              ),
                            }))
                          }
                          className="radius-control flex h-8 w-8 items-center justify-center font-bold text-white"
                          style={{
                            backgroundColor: isDark ? '#2B352E' : '#141712',
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </main>

            {/* DESKTOP INLINE CTA BUTTON */}
            <div className="hidden lg:block">
              <SubmitProgressCTA
                btnRef={ctaRef}
                doneCount={doneCount}
                totalHabits={totalHabits}
                completionRatio={completionRatio}
                submitted={submitted}
                sending={ctaPressing || submitOverlay.active}
                pressing={ctaPressing}
                ripple={ctaRipple}
                isDark={isDark}
                onClick={handleStartSubmitSequence}
              />
            </div>

            {/* MOBILE RECENT CHECK-INS (Exact 24px Gutter Alignment) */}
            <section className="lg:hidden">
              <RecentCheckinsList
                checkins={checkins}
                expandedId={expandedId}
                onToggle={(id) =>
                  setExpandedId((prev) => (prev === id ? null : id))
                }
                isDark={isDark}
              />
            </section>
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM DOCK: Frosted Blur + Top Gradient Fade (Smooth Dissolve, No Hard Cut) */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 lg:hidden"
        style={{
          background: isDark
            ? 'linear-gradient(to top, rgba(12, 15, 13, 0.98) 56%, rgba(12, 15, 13, 0.80) 80%, rgba(12, 15, 13, 0) 100%)'
            : 'linear-gradient(to top, rgba(250, 249, 245, 0.98) 56%, rgba(250, 249, 245, 0.80) 80%, rgba(250, 249, 245, 0) 100%)',
        }}
      >
        <div
          className="pointer-events-auto mx-auto max-w-[460px] px-6 pt-7 pb-5"
          style={{
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
        >
          <SubmitProgressCTA
            btnRef={ctaRef}
            doneCount={doneCount}
            totalHabits={totalHabits}
            completionRatio={completionRatio}
            submitted={submitted}
            sending={ctaPressing || submitOverlay.active}
            pressing={ctaPressing}
            ripple={ctaRipple}
            isDark={isDark}
            onClick={handleStartSubmitSequence}
          />
        </div>
      </div>

      {/* LANDING TOAST ("Coach usually replies within 24h") */}
      {toastText && (
        <div
          role="status"
          className="odometer-digit fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold text-white shadow-xl lg:bottom-8"
          style={{ backgroundColor: '#1E2814' }}
        >
          <CheckCircle2 className="h-4 w-4 text-[#9DC174]" />
          <span>{toastText}</span>
        </div>
      )}

      {/* ========================================================================
          3.4-SECOND BEAT-BY-BEAT FLIP-TO-PAPER-PLANE SUBMIT OVERLAY
          Tap anywhere on overlay to skip straight to landing.
         ======================================================================== */}
      {submitOverlay.active && (
        <div
          onClick={handleSkipSequence}
          role="dialog"
          aria-label="Submitting check-in"
          className="fixed inset-0 z-50 flex items-center justify-center p-6 cursor-pointer"
          style={{
            backgroundColor: submitOverlay.scrimVisible
              ? 'rgba(10, 13, 11, 0.42)'
              : 'rgba(10, 13, 11, 0)',
            backdropFilter: submitOverlay.scrimVisible
              ? 'blur(8px)'
              : 'blur(0px)',
            WebkitBackdropFilter: submitOverlay.scrimVisible
              ? 'blur(8px)'
              : 'blur(0px)',
            transition:
              'background-color 300ms cubic-bezier(0.4, 0, 0.2, 1), backdrop-filter 300ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <div className="relative flex items-center justify-center">
            {/* BEAT 2 (150–550ms): FLIP Pill Morphing from Button Rect to Center */}
            {submitOverlay.phase === 'flip' && (
              <div
                className="flex h-12 w-[220px] items-center justify-center rounded-full text-[15px] font-semibold text-white shadow-2xl"
                style={{
                  backgroundColor: isDark ? '#728C52' : '#4B5E35',
                  transform: submitOverlay.flipMoved
                    ? 'translate(0px, 0px) scale(1, 1)'
                    : getFlipInitialTransform(),
                  transition:
                    'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
              >
                Sending…
              </div>
            )}

            {/* BEATS 3, 4 & 5 (550–2,050ms): Checklist Card -> Folds into Olive Paper Plane */}
            {(submitOverlay.phase === 'checklist' ||
              submitOverlay.phase === 'folding') && (
              <div className="relative flex items-center justify-center">
                {/* Elevated Checklist Card */}
                <div
                  className="surface-card w-[310px] p-5 shadow-2xl"
                  style={{
                    opacity: submitOverlay.phase === 'folding' ? 0 : 1,
                    transform:
                      submitOverlay.phase === 'folding'
                        ? 'scale(0.18) scaleX(0.35) rotateZ(-22deg)'
                        : 'translateY(0px) scale(1)',
                    transition:
                      submitOverlay.phase === 'folding'
                        ? 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 240ms ease'
                        : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
                    willChange: 'transform, opacity',
                  }}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-display text-[16px]">
                      Packaging check-in
                    </span>
                    <span className="sage-tint rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase">
                      Week 8
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {checklistRows.map((row, idx) => {
                      const resolved = submitOverlay.resolvedCount > idx;
                      const isOk = row.status === 'ok';
                      return (
                        <div
                          key={row.id}
                          className={`surface-well flex items-center gap-3 px-3.5 py-2.5 ${
                            resolved ? 'row-pop' : ''
                          }`}
                        >
                          {/* Circle -> Olive Check SVG or Amber X SVG */}
                          <span
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors duration-200"
                            style={
                              !resolved
                                ? {
                                    border: `1.5px solid ${
                                      isDark ? '#697265' : '#9AA194'
                                    }`,
                                  }
                                : isOk
                                ? {
                                    backgroundColor: '#4B5E35',
                                    color: '#FFFFFF',
                                  }
                                : {
                                    backgroundColor: '#D97706',
                                    color: '#FFFFFF',
                                  }
                            }
                          >
                            {resolved && isOk && (
                              <svg
                                viewBox="0 0 24 24"
                                className="h-3 w-3"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline
                                  points="20 6 9 17 4 12"
                                  className="draw-check"
                                />
                              </svg>
                            )}
                            {resolved && !isOk && (
                              <svg
                                viewBox="0 0 24 24"
                                className="h-3 w-3"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                              >
                                <line
                                  x1="18"
                                  y1="6"
                                  x2="6"
                                  y2="18"
                                  className="draw-check"
                                />
                                <line
                                  x1="6"
                                  y1="6"
                                  x2="18"
                                  y2="18"
                                  className="draw-check"
                                />
                              </svg>
                            )}
                          </span>

                          <span
                            className="text-[14px] font-semibold"
                            style={{
                              color:
                                resolved && !isOk
                                  ? isDark
                                    ? '#F5C378'
                                    : '#92400E'
                                  : undefined,
                            }}
                          >
                            {row.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Crossfading 40px Olive Paper-Plane SVG during Fold */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute flex items-center justify-center"
                  style={{
                    opacity: submitOverlay.phase === 'folding' ? 1 : 0,
                    transform:
                      submitOverlay.phase === 'folding'
                        ? 'scale(1)'
                        : 'scale(0.5)',
                    transition:
                      'opacity 240ms ease 60ms, transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <PaperPlaneSVG />
                </div>
              </div>
            )}

            {/* BEAT 6 (2,050–2,900ms): Curved Offset-Path Flight + Dotted SVG Trail */}
            {submitOverlay.phase === 'flying' && (
              <div className="relative flex items-center justify-center">
                {/* Dotted Curved Trail */}
                <svg
                  viewBox="-20 -280 260 300"
                  className="pointer-events-none absolute h-[300px] w-[260px] overflow-visible"
                  style={{ left: '-20px', top: '-280px' }}
                >
                  <path
                    d="M 0 0 C 48 -18, 118 -85, 220 -260"
                    fill="none"
                    stroke="#728C52"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="plane-trail-path"
                  />
                </svg>

                {/* 40px Olive Paper Plane */}
                <div className="plane-flight-motion">
                  <PaperPlaneSVG />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 40px Olive (#4B5E35) Paper-Plane Vector
 */
function PaperPlaneSVG() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-lg"
    >
      <path
        d="M36.5 4.5L3.5 18.2L15.2 22.8L31.2 9.5L19.1 24.4L29.8 33.5L36.5 4.5Z"
        fill="#4B5E35"
      />
      <path d="M15.2 22.8L17.4 33.2L21.6 26.5" fill="#354425" />
    </svg>
  );
}

/**
 * Sticky / Inline Progress-Filled Submit CTA
 */
function SubmitProgressCTA({
  btnRef,
  doneCount,
  totalHabits,
  completionRatio,
  submitted,
  sending,
  pressing,
  ripple,
  isDark,
  onClick,
}) {
  const isPerfect = doneCount === totalHabits && !submitted;
  const fillPercent = submitted ? 100 : Math.round(completionRatio * 100);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={onClick}
      className={`radius-control relative h-[52px] w-full overflow-hidden text-white shadow-lg transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5E35] ${
        pressing ? 'scale-[0.97]' : 'scale-100'
      } ${isPerfect ? 'cta-breathing-glow' : ''}`}
      style={{
        backgroundColor: isDark ? '#1E2815' : '#2C391E',
      }}
    >
      {/* Proportional Dark Olive Progress Fill (doneCount / 6) */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 transition-all duration-300 ease-out"
        style={{
          width: `${fillPercent}%`,
          backgroundColor: isDark ? '#728C52' : '#4B5E35',
        }}
      />

      {/* Tap Point Ripple (0–150ms) */}
      {ripple && (
        <span
          key={ripple.key}
          aria-hidden="true"
          className="animate-btn-ripple pointer-events-none absolute h-16 w-16 rounded-full bg-white/40"
          style={{ left: ripple.x, top: ripple.y }}
        />
      )}

      {/* Foreground Label */}
      <span className="relative z-10 flex items-center justify-center gap-2 px-4 text-[15px] font-semibold tracking-[-0.01em]">
        {sending ? (
          <span>Sending…</span>
        ) : submitted ? (
          <>
            <span>Sent to Coach ✓</span>
          </>
        ) : (
          <>
            <span>
              Submit check-in · {doneCount}/{totalHabits} habits
            </span>
            <ArrowUpRight className="h-4 w-4 opacity-85" />
          </>
        )}
      </span>
    </button>
  );
}

/**
 * Collapsible Recent Check-ins List
 * Latest starts expanded; older check-ins start collapsed.
 */
function RecentCheckinsList({ checkins, expandedId, onToggle, isDark }) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[20px] leading-[1.25] tracking-[-0.015em]">
            Recent check-ins
          </h2>
          <p className="mt-0.5 text-[12px] font-medium ink-caption">
            Tap any entry to view macros and coach note
          </p>
        </div>

        <span className="sage-tint shrink-0 rounded-full px-3 py-1 text-[12px] font-bold tracking-[0.06em] uppercase">
          {checkins.length} LOGGED
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {checkins.map((item) => {
          const isExpanded = expandedId === item.id;
          return (
            <article key={item.id} className="surface-card overflow-hidden">
              <button
                type="button"
                onClick={() => onToggle(item.id)}
                aria-expanded={isExpanded}
                className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#4B5E35]"
              >
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold leading-snug">
                    {item.title}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[12px] font-medium ink-secondary">
                    <span>{item.summary}</span>
                    <span>·</span>
                    <span className="ink-caption">{item.timeAgo}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="sage-tint rounded-full px-2.5 py-1 text-[12px] font-bold tracking-[0.05em] uppercase">
                    {item.badge}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 ink-secondary transition-transform duration-300 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              {/* Smooth Accordion Grid Transition */}
              <div
                className="grid transition-all duration-300"
                style={{
                  gridTemplateRows: isExpanded ? '1fr' : '0fr',
                  transitionTimingFunction: 'cubic-bezier(0.34, 1.25, 0.64, 1)',
                }}
              >
                <div className="overflow-hidden">
                  <div className="px-4 pb-4">
                    {/* Staggered Macro Chips */}
                    <div className="mb-2.5 grid grid-cols-4 gap-1.5 text-center text-[12px]">
                      {item.macros.map((val, mIdx) => (
                        <div
                          key={val}
                          style={{
                            transitionDelay: isExpanded
                              ? `${mIdx * 45}ms`
                              : '0ms',
                          }}
                          className={`surface-well py-1.5 font-semibold ink-secondary transition-all duration-300 ${
                            isExpanded
                              ? 'translate-y-0 opacity-100'
                              : 'translate-y-1.5 opacity-0'
                          }`}
                        >
                          {val}
                        </div>
                      ))}
                    </div>

                    {/* Line-by-Line Newsreader Italic Coach Quote */}
                    <div className="surface-well px-3.5 py-3">
                      <p className="font-quote text-[14px] leading-[1.55]">
                        {item.quoteLines.map((line, lIdx) => (
                          <span
                            key={lIdx}
                            style={{
                              transitionDelay: isExpanded
                                ? `${140 + lIdx * 90}ms`
                                : '0ms',
                            }}
                            className={`block transition-all duration-300 ${
                              isExpanded
                                ? 'translate-y-0 opacity-100'
                                : 'translate-y-1 opacity-0'
                            }`}
                          >
                            {lIdx === 0 ? `“${line}` : `${line}”`}
                          </span>
                        ))}
                      </p>
                      <span className="mt-1.5 block text-[12px] font-semibold ink-caption">
                        — Coach
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
