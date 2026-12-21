/* ==========================================================================
   COACH REGISTRY, URL PERSONALIZATION & LOCAL PERSISTENCE (coaches.js)
   Add a new coach block below to share: https://yoursite.vercel.app/?c=slug
   ========================================================================== */

window.COACHES = {
  default: {
    brand: "Coach Studio",
    coachName: "Coach Arjun",
    accent: "#6D874E",
    theme: "dark",
    defaultCadence: "weekly",
    depositAmount: 500,
    maxBonus: 500,
    clients: [
      {
        id: "c1",
        name: "Rahul Verma",
        week: 4,
        cadence: "weekly",
        kcalTarget: 2100,
        kcalToday: 1940,
        kcalAvg7d: 2020,
        daysLogged: 5,
        weekLogDots: [true, true, true, false, true, true, false],
        weightStart: 78.6,
        weightPrev: 74.8,
        weightNow: 74.2,
        weightGoal: 72.0,
        habits: [
          { id: "steps", label: "10,000 steps", done: true },
          { id: "kcal", label: "2,100 kcal hit", done: true },
          { id: "prot", label: "145g protein", done: true },
          { id: "water", label: "3.5L water", done: true },
          { id: "sleep", label: "7.5h sleep", done: true },
          { id: "sugar", label: "Zero sugar", done: false }
        ],
        habitsDone: 5,
        habitsTotal: 6,
        photosUploaded: 2,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 14,
        reviewed: false,
        lastCheckIn: "Today, 9:12 AM",
        deposit: 500,
        deductions: [],
        streakBonus: 200,
        coachNote: "Waistline tightened nicely in the side view—keep protein steady at 145g this week."
      },
      {
        id: "c2",
        name: "Meera Nair",
        week: 3,
        cadence: "daily",
        kcalTarget: 1750,
        kcalToday: 1680,
        kcalAvg7d: 1810,
        daysLogged: 3,
        weekLogDots: [true, false, true, false, false, true, false],
        weightStart: 67.2,
        weightPrev: 64.6,
        weightNow: 64.5,
        weightGoal: 60.0,
        habits: [
          { id: "steps", label: "10,000 steps", done: true },
          { id: "kcal", label: "1,750 kcal hit", done: true },
          { id: "prot", label: "115g protein", done: false },
          { id: "water", label: "3L water", done: false },
          { id: "sleep", label: "7.5h sleep", done: false },
          { id: "sugar", label: "Zero sugar", done: false }
        ],
        habitsDone: 2,
        habitsTotal: 6,
        photosUploaded: 0,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 4,
        reviewed: false,
        lastCheckIn: "Yesterday, 7:40 PM",
        deposit: 500,
        deductions: [{ amount: 100, reason: "Missed Week 2 photo check-in", date: "Dec 12" }],
        streakBonus: 100,
        coachNote: "Travel threw off sleep—focus on 7.5h sleep and send a quick front photo tomorrow morning."
      },
      {
        id: "c3",
        name: "Kabir Malhotra",
        week: 6,
        cadence: "weekly",
        kcalTarget: 2800,
        kcalToday: 2760,
        kcalAvg7d: 2790,
        daysLogged: 7,
        weekLogDots: [true, true, true, true, true, true, true],
        weightStart: 71.0,
        weightPrev: 72.9,
        weightNow: 73.4,
        weightGoal: 78.0,
        habits: [
          { id: "steps", label: "8,000 steps", done: true },
          { id: "kcal", label: "2,800 kcal hit", done: true },
          { id: "prot", label: "165g protein", done: true },
          { id: "water", label: "3.5L water", done: true },
          { id: "sleep", label: "8h sleep", done: true },
          { id: "sugar", label: "Clean surplus", done: true }
        ],
        habitsDone: 6,
        habitsTotal: 6,
        photosUploaded: 3,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 21,
        reviewed: true,
        lastCheckIn: "Yesterday, 10:15 AM",
        deposit: 500,
        deductions: [],
        streakBonus: 300,
        coachNote: "Clean +0.5 kg lean gain with waist tight. Hold calories at 2,800 kcal for Week 7."
      }
    ]
  },

  kush: {
    brand: "Coach Kush Fitness",
    coachName: "Coach Kush",
    accent: "#6D874E",
    theme: "dark",
    defaultCadence: "weekly",
    depositAmount: 500,
    maxBonus: 500,
    clients: [
      {
        id: "k1",
        name: "Rohan Mehta",
        week: 5,
        cadence: "weekly",
        kcalTarget: 2150,
        kcalToday: 2040,
        kcalAvg7d: 2110,
        daysLogged: 6,
        weekLogDots: [true, true, true, true, false, true, true],
        weightStart: 81.4,
        weightPrev: 77.2,
        weightNow: 76.6,
        weightGoal: 74.0,
        habits: [
          { id: "steps", label: "10,000 steps", done: true },
          { id: "kcal", label: "2,150 kcal hit", done: true },
          { id: "prot", label: "150g protein", done: true },
          { id: "water", label: "3.5L water", done: true },
          { id: "sleep", label: "7.5h sleep", done: false },
          { id: "sugar", label: "Zero sugar", done: true }
        ],
        habitsDone: 5,
        habitsTotal: 6,
        photosUploaded: 3,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 18,
        reviewed: false,
        lastCheckIn: "Today, 8:50 AM",
        deposit: 500,
        deductions: [],
        streakBonus: 300,
        coachNote: "Strong drop this week—shoulders look fuller despite being 4.8 kg down."
      },
      {
        id: "k2",
        name: "Ananya Kapoor",
        week: 3,
        cadence: "daily",
        kcalTarget: 1650,
        kcalToday: 1590,
        kcalAvg7d: 1710,
        daysLogged: 3,
        weekLogDots: [true, false, false, true, true, false, false],
        weightStart: 64.0,
        weightPrev: 62.4,
        weightNow: 62.3,
        weightGoal: 58.0,
        habits: [
          { id: "steps", label: "9,000 steps", done: true },
          { id: "kcal", label: "1,650 kcal hit", done: true },
          { id: "prot", label: "110g protein", done: false },
          { id: "water", label: "3L water", done: false },
          { id: "sleep", label: "7.5h sleep", done: false },
          { id: "sugar", label: "Zero sugar", done: false }
        ],
        habitsDone: 2,
        habitsTotal: 6,
        photosUploaded: 0,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 3,
        reviewed: false,
        lastCheckIn: "Yesterday, 9:05 PM",
        deposit: 500,
        deductions: [{ amount: 100, reason: "Skipped Sunday check-in photos", date: "Dec 14" }],
        streakBonus: 100,
        coachNote: "Missed photos this week—upload front/side tomorrow morning so we can adjust carbs."
      },
      {
        id: "k3",
        name: "Devansh Rao",
        week: 8,
        cadence: "weekly",
        kcalTarget: 2300,
        kcalToday: 2280,
        kcalAvg7d: 2290,
        daysLogged: 7,
        weekLogDots: [true, true, true, true, true, true, true],
        weightStart: 89.0,
        weightPrev: 82.9,
        weightNow: 82.2,
        weightGoal: 80.0,
        habits: [
          { id: "steps", label: "10,000 steps", done: true },
          { id: "kcal", label: "2,300 kcal hit", done: true },
          { id: "prot", label: "160g protein", done: true },
          { id: "water", label: "4L water", done: true },
          { id: "sleep", label: "7.5h sleep", done: true },
          { id: "sugar", label: "Zero sugar", done: true }
        ],
        habitsDone: 6,
        habitsTotal: 6,
        photosUploaded: 3,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 29,
        reviewed: true,
        lastCheckIn: "2 days ago",
        deposit: 500,
        deductions: [],
        streakBonus: 400,
        coachNote: "Down 6.8 kg with zero drop in bench or rows. Month 2 credit fully unlocked."
      }
    ]
  },

  rohith: {
    brand: "Rohfitzzz Coaching",
    coachName: "Coach Rohith",
    accent: "#4B5E35",
    theme: "paper",
    defaultCadence: "daily",
    depositAmount: 500,
    maxBonus: 300,
    clients: [
      {
        id: "r1",
        name: "Karthik Subramanian",
        week: 4,
        cadence: "daily",
        kcalTarget: 2050,
        kcalToday: 1980,
        kcalAvg7d: 2015,
        daysLogged: 6,
        weekLogDots: [true, true, true, true, true, false, true],
        weightStart: 83.0,
        weightPrev: 80.1,
        weightNow: 79.4,
        weightGoal: 75.0,
        habits: [
          { id: "steps", label: "10,000 steps", done: true },
          { id: "kcal", label: "2,050 kcal hit", done: true },
          { id: "prot", label: "145g protein", done: true },
          { id: "water", label: "3.5L water", done: true },
          { id: "sleep", label: "7.5h sleep", done: true },
          { id: "sugar", label: "Zero sugar", done: false }
        ],
        habitsDone: 5,
        habitsTotal: 6,
        photosUploaded: 1,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 12,
        reviewed: false,
        lastCheckIn: "Today, 9:30 AM",
        deposit: 500,
        deductions: [],
        streakBonus: 200,
        coachNote: "Broke the 80 kg mark! Upload side and back poses before Sunday evening."
      },
      {
        id: "r2",
        name: "Priya Menon",
        week: 5,
        cadence: "daily",
        kcalTarget: 1700,
        kcalToday: 1640,
        kcalAvg7d: 1690,
        daysLogged: 5,
        weekLogDots: [true, true, false, true, true, true, false],
        weightStart: 63.5,
        weightPrev: 60.8,
        weightNow: 60.3,
        weightGoal: 57.5,
        habits: [
          { id: "steps", label: "9,500 steps", done: true },
          { id: "kcal", label: "1,700 kcal hit", done: true },
          { id: "prot", label: "120g protein", done: true },
          { id: "water", label: "3L water", done: true },
          { id: "sleep", label: "7.5h sleep", done: false },
          { id: "sugar", label: "Zero sugar", done: true }
        ],
        habitsDone: 5,
        habitsTotal: 6,
        photosUploaded: 3,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 16,
        reviewed: true,
        lastCheckIn: "Yesterday, 11:00 AM",
        deposit: 500,
        deductions: [],
        streakBonus: 300,
        coachNote: "Consistent 0.5 kg weekly pace—keep lunch protein above 35g."
      },
      {
        id: "r3",
        name: "Siddharth Iyer",
        week: 3,
        cadence: "weekly",
        kcalTarget: 2200,
        kcalToday: 2420,
        kcalAvg7d: 2380,
        daysLogged: 2,
        weekLogDots: [false, true, false, false, true, false, false],
        weightStart: 91.2,
        weightPrev: 89.5,
        weightNow: 89.8,
        weightGoal: 82.0,
        habits: [
          { id: "steps", label: "10,000 steps", done: false },
          { id: "kcal", label: "2,200 kcal hit", done: false },
          { id: "prot", label: "155g protein", done: true },
          { id: "water", label: "3.5L water", done: true },
          { id: "sleep", label: "7.5h sleep", done: false },
          { id: "sugar", label: "Zero sugar", done: false }
        ],
        habitsDone: 2,
        habitsTotal: 6,
        photosUploaded: 0,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 2,
        reviewed: false,
        lastCheckIn: "3 days ago",
        deposit: 500,
        deductions: [{ amount: 100, reason: "Missed 4 daily food logs", date: "Dec 15" }],
        streakBonus: 0,
        coachNote: "Let's reset Monday—log breakfast and dinner right after eating to stay under 2,200 kcal."
      }
    ]
  },

  ankit: {
    brand: "Ankit Transform",
    coachName: "Coach Ankit",
    accent: "#4B5E35",
    theme: "paper",
    defaultCadence: "weekly",
    depositAmount: 500,
    maxBonus: 500,
    clients: [
      {
        id: "a1",
        name: "Vikram Joshi",
        week: 6,
        cadence: "weekly",
        kcalTarget: 2250,
        kcalToday: 2190,
        kcalAvg7d: 2210,
        daysLogged: 6,
        weekLogDots: [true, true, true, true, true, true, false],
        weightStart: 88.0,
        weightPrev: 83.2,
        weightNow: 82.5,
        weightGoal: 79.0,
        habits: [
          { id: "steps", label: "10,000 steps", done: true },
          { id: "kcal", label: "2,250 kcal hit", done: true },
          { id: "prot", label: "160g protein", done: true },
          { id: "water", label: "3.5L water", done: true },
          { id: "sleep", label: "7.5h sleep", done: true },
          { id: "sugar", label: "Zero sugar", done: true }
        ],
        habitsDone: 6,
        habitsTotal: 6,
        photosUploaded: 3,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 24,
        reviewed: false,
        lastCheckIn: "Today, 7:55 AM",
        deposit: 500,
        deductions: [],
        streakBonus: 400,
        coachNote: "Textbook fat loss curve—energy stays high and all 6 habits locked."
      },
      {
        id: "a2",
        name: "Neha Deshmukh",
        week: 4,
        cadence: "weekly",
        kcalTarget: 1800,
        kcalToday: 1750,
        kcalAvg7d: 1840,
        daysLogged: 3,
        weekLogDots: [true, false, true, false, true, false, false],
        weightStart: 69.0,
        weightPrev: 66.8,
        weightNow: 66.7,
        weightGoal: 62.0,
        habits: [
          { id: "steps", label: "10,000 steps", done: true },
          { id: "kcal", label: "1,800 kcal hit", done: true },
          { id: "prot", label: "120g protein", done: false },
          { id: "water", label: "3L water", done: false },
          { id: "sleep", label: "7.5h sleep", done: false },
          { id: "sugar", label: "Zero sugar", done: false }
        ],
        habitsDone: 2,
        habitsTotal: 6,
        photosUploaded: 0,
        photosExpected: 3,
        photoUrls: [],
        streakDays: 5,
        reviewed: false,
        lastCheckIn: "Yesterday, 6:15 PM",
        deposit: 500,
        deductions: [],
        streakBonus: 100,
        coachNote: "Check-in received without photos—send a quick Sunday morning snap so we track waist progress."
      }
    ]
  }
};

window.STORAGE_PREFIX = "coach_portal_v2_";

window.loadActiveCoach = function () {
  const params = new URLSearchParams(window.location.search);
  const rawSlug = (params.get("c") || params.get("coach") || "default").toLowerCase().trim();
  const slug = window.COACHES[rawSlug] ? rawSlug : "default";
  const base = window.COACHES[slug];

  let saved = null;
  try {
    const raw = localStorage.getItem(window.STORAGE_PREFIX + slug);
    if (raw) saved = JSON.parse(raw);
  } catch (_) {}

  const accentParam = params.get("accent");
  const validAccent = accentParam && /^#?[0-9a-f]{6}$/i.test(accentParam)
    ? (accentParam.startsWith("#") ? accentParam : "#" + accentParam)
    : null;

  const themeParam = params.get("theme");
  const validTheme = themeParam === "dark" || themeParam === "paper" ? themeParam : null;

  const cadenceParam = params.get("cadence");
  const validCadence = cadenceParam === "daily" || cadenceParam === "weekly" ? cadenceParam : null;

  const modeParam = params.get("mode");
  const clientParam = params.get("client");

  const clients = saved && Array.isArray(saved.clients) && saved.clients.length
    ? saved.clients
    : structuredClone(base.clients);

  let activeClientId = clients[0]?.id || null;
  if (clientParam) {
    const match = clients.find(
      (c) => c.id.toLowerCase() === clientParam.toLowerCase() ||
             c.name.toLowerCase().includes(clientParam.toLowerCase())
    );
    if (match) activeClientId = match.id;
  }

  return {
    slug,
    brand: params.get("brand") || (saved && saved.brand) || base.brand,
    coachName: params.get("coachName") || (saved && saved.coachName) || base.coachName,
    accent: validAccent || (saved && saved.accent) || base.accent || "#6D874E",
    theme: validTheme || (saved && saved.theme) || base.theme || "dark",
    defaultCadence: validCadence || base.defaultCadence || "weekly",
    depositAmount: base.depositAmount || 500,
    maxBonus: base.maxBonus || 500,
    initialMode: modeParam === "client" || clientParam ? "client" : "coach",
    lockClient: params.get("lock") === "1",
    activeClientId,
    clients
  };
};

window.saveAppState = function () {
  if (!window.APP) return;
  try {
    const payload = {
      brand: window.APP.brand,
      coachName: window.APP.coachName,
      accent: window.APP.accent,
      theme: window.APP.theme,
      clients: window.APP.clients
    };
    localStorage.setItem(window.STORAGE_PREFIX + window.APP.slug, JSON.stringify(payload));
  } catch (err) {
    console.warn("[saveAppState] Could not persist to localStorage:", err);
  }
};

window.resetAppState = function () {
  if (!window.APP) return;
  try {
    localStorage.removeItem(window.STORAGE_PREFIX + window.APP.slug);
  } catch (_) {}
  window.APP = window.loadActiveCoach();
};
