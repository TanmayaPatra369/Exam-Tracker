const STORAGE_KEY = "examforge-state-v1";
const DEFAULT_TAB = "dashboard";
const REVISION_OFFSETS = [1, 3, 7, 15, 30];

const examCatalog = {
  gate_cse: {
    label: "GATE CSE",
    track: "gate",
    targetLabel: "Target score",
    predictionLabel: "Estimated Rank",
    subjects: [
      "Engineering Mathematics",
      "Programming Basics",
      "Data Structures",
      "Algorithms",
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "TOC",
      "Compiler Design",
      "Aptitude"
    ]
  },
  gate_da: {
    label: "GATE DA",
    track: "gate",
    targetLabel: "Target score",
    predictionLabel: "Estimated Rank",
    subjects: [
      "Linear Algebra",
      "Calculus",
      "Probability",
      "Programming",
      "Data Science",
      "Machine Learning",
      "Databases",
      "Data Structures",
      "Statistics",
      "Aptitude"
    ]
  },
  gate_ee: {
    label: "GATE EE",
    track: "gate",
    targetLabel: "Target score",
    predictionLabel: "Estimated Rank",
    subjects: [
      "Engineering Mathematics",
      "Networks",
      "Signals",
      "Control Systems",
      "Power Systems",
      "Machines",
      "Power Electronics",
      "Analog",
      "Digital",
      "Aptitude"
    ]
  },
  cat: {
    label: "CAT",
    track: "cat",
    targetLabel: "Target percentile",
    predictionLabel: "Estimated Percentile",
    subjects: ["VARC", "LRDI", "Quant", "Arithmetic", "Algebra", "Geometry", "Mocks", "Revision"]
  }
};

const baseTemplates = [
  {
    id: "gate-cse-6",
    exam: "gate_cse",
    name: "GATE CSE 6-Month Plan",
    weeks: 24,
    weeklyHours: 20,
    target: 78,
    revisions: 4,
    mocks: 5,
    focus: "Balanced theory, PYQs, and structured revisions."
  },
  {
    id: "gate-da-fast",
    exam: "gate_da",
    name: "GATE DA Fast Track",
    weeks: 16,
    weeklyHours: 24,
    target: 72,
    revisions: 3,
    mocks: 4,
    focus: "Higher-intensity data science track with ML and statistics recaps."
  },
  {
    id: "cat-100",
    exam: "cat",
    name: "CAT 100-Day Plan",
    weeks: 14,
    weeklyHours: 18,
    target: 94,
    revisions: 3,
    mocks: 6,
    focus: "Daily VARC rhythm, alternate-day LRDI, and weekly full mocks."
  },
  {
    id: "cat-working",
    exam: "cat",
    name: "CAT Working Professional Plan",
    weeks: 20,
    weeklyHours: 12,
    target: 90,
    revisions: 4,
    mocks: 5,
    focus: "Weeknight concept work with weekend mock deep-dives."
  }
];

const seedResources = {
  gate: [
    { title: "PYQ Vault", type: "Question Bank", note: "Filter by subject, year, and difficulty." },
    { title: "Formula Sprint Sheets", type: "PDF", note: "Last-week revision one-pagers." },
    { title: "Mock Review Canvas", type: "Template", note: "Post-test error analysis workflow." }
  ],
  cat: [
    { title: "VARC Reading Ladder", type: "Playlist", note: "Alternating dense and fast comprehension sets." },
    { title: "LRDI Set Bank", type: "Workbook", note: "Curated progressive set difficulty." },
    { title: "Quant Formula Deck", type: "PDF", note: "Arithmetic and algebra quick recalls." }
  ]
};

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

function addDays(date, amount) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short"
  }).format(date);
}

function titleCase(text) {
  return text
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function parseCSV(input) {
  return input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function dedupe(items) {
  return [...new Set(items)];
}

function calculateWeeksToExam(targetYear) {
  const now = new Date();
  const examDate = new Date(Number(targetYear), 1, 1);
  const diff = Math.max(28, Math.round((examDate - now) / (1000 * 60 * 60 * 24 * 7)));
  return Math.min(52, diff);
}

function createTemplatePlan(template) {
  return generatePlan({
    examType: template.exam,
    targetScore: template.target,
    weeklyHours: template.weeklyHours,
    weeks: template.weeks,
    revisions: template.revisions,
    mocks: template.mocks,
    prepLevel: "Intermediate",
    weakSubjects: [],
    strongSubjects: []
  });
}

function getRevisionStatus(dateString) {
  const today = new Date();
  const date = new Date(dateString);
  if (date < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
    return "rescheduled";
  }
  return "scheduled";
}

function createInitialState() {
  const seedTemplate = baseTemplates[0];
  const seedPlan = createTemplatePlan(seedTemplate);
  return {
    user: {
      name: "Guest Aspirant",
      email: "",
      examType: seedTemplate.exam,
      status: "Student",
      weeklyHours: 20,
      targetScore: 78,
      targetYear: new Date().getFullYear() + 1,
      prepLevel: "intermediate",
      dailyHours: 3,
      strongSubjects: ["Programming Basics"],
      weakSubjects: ["Operating Systems", "TOC"]
    },
    auth: {
      loggedIn: false,
      provider: "email"
    },
    ui: {
      activeTab: DEFAULT_TAB,
      theme: "dark"
    },
    planSettings: {
      examType: seedTemplate.exam,
      targetScore: seedTemplate.target,
      weeklyHours: seedTemplate.weeklyHours,
      weeks: seedTemplate.weeks,
      revisions: seedTemplate.revisions,
      mocks: seedTemplate.mocks
    },
    selectedTemplateId: seedTemplate.id,
    templates: [...baseTemplates],
    tasks: seedPlan.tasks,
    resources: [...seedResources.gate],
    playlists: [
      { id: uid("playlist"), name: "Gate Smashers DSA", total: 84, watched: 31 },
      { id: uid("playlist"), name: "OS Revision Playlist", total: 22, watched: 10 }
    ],
    mockResults: [
      { id: uid("mock"), name: "GATE CSE Mock 4", section: "Full Length", score: 58, accuracy: 69, timeTaken: 148, date: new Date().toISOString() },
      { id: uid("mock"), name: "GATE CSE Subject Test", section: "DBMS", score: 71, accuracy: 78, timeTaken: 56, date: addDays(new Date(), -6).toISOString() },
      { id: uid("mock"), name: "Aptitude Sprint", section: "Aptitude", score: 82, accuracy: 84, timeTaken: 30, date: addDays(new Date(), -10).toISOString() }
    ],
    revisionQueue: seedPlan.revisionQueue,
    coachMessages: [
      {
        id: uid("msg"),
        role: "assistant",
        text: "Welcome back. I can rebalance your plan, suggest daily recoveries, and highlight weak areas from your mock trend."
      }
    ],
    pyq: {
      solved: 148,
      incorrect: 29,
      flagged: 17
    },
    habits: [
      { id: uid("habit"), name: "Study Hours", current: 5, target: 7, streak: 12 },
      { id: uid("habit"), name: "Revision Sessions", current: 4, target: 5, streak: 8 },
      { id: uid("habit"), name: "Mocks Reviewed", current: 1, target: 2, streak: 3 }
    ],
    lastRebalance: null,
    progressLog: [addDays(new Date(), -3).toISOString(), addDays(new Date(), -2).toISOString(), addDays(new Date(), -1).toISOString()],
    admin: {
      templatesAdded: 0
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialState();
    }
    return { ...createInitialState(), ...JSON.parse(raw) };
  } catch (error) {
    return createInitialState();
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getExamConfig(examType) {
  return examCatalog[examType] || examCatalog.gate_cse;
}

function getTrack(examType) {
  return getExamConfig(examType).track;
}

function subjectWeight(subject, weakSubjects, strongSubjects) {
  if (weakSubjects.includes(subject)) {
    return 1.35;
  }
  if (strongSubjects.includes(subject)) {
    return 0.82;
  }
  return 1;
}

function generatePlan(settings) {
  const config = getExamConfig(settings.examType);
  const weakSubjects = settings.weakSubjects || [];
  const strongSubjects = settings.strongSubjects || [];
  const weeks = Number(settings.weeks);
  const studyWeeks = Math.max(2, weeks - Number(settings.revisions) - Number(settings.mocks));
  const weightedSubjects = config.subjects.map((subject) => ({
    subject,
    weight: subjectWeight(subject, weakSubjects, strongSubjects)
  }));

  const totalWeight = weightedSubjects.reduce((sum, item) => sum + item.weight, 0);
  const subjectAllocations = weightedSubjects.map((item) => ({
    subject: item.subject,
    slots: Math.max(1, Math.round((item.weight / totalWeight) * studyWeeks))
  }));

  let weekCursor = 1;
  const tasks = [];
  const completedSeed = new Set(config.subjects.slice(0, 2));

  subjectAllocations.forEach((allocation, index) => {
    for (let count = 0; count < allocation.slots && weekCursor <= studyWeeks; count += 1) {
      const isCompleted = index < 2 && count === 0;
      tasks.push({
        id: uid("task"),
        title: `${allocation.subject} ${index % 2 === 0 ? "Core Concepts" : "Problem Set"}`,
        subject: allocation.subject,
        type: index % 3 === 0 ? "study" : "practice",
        week: weekCursor,
        hours: Math.max(2, Math.round(Number(settings.weeklyHours) / 5)),
        completed: isCompleted,
        locked: false
      });
      weekCursor += 1;
    }
  });

  for (let index = 0; index < Number(settings.revisions); index += 1) {
    tasks.push({
      id: uid("task"),
      title: `Revision Loop ${index + 1}`,
      subject: index % 2 === 0 ? config.subjects[0] : config.subjects[Math.min(index + 2, config.subjects.length - 1)],
      type: "revision",
      week: studyWeeks + index + 1,
      hours: Math.max(3, Math.round(Number(settings.weeklyHours) / 4)),
      completed: false,
      locked: true
    });
  }

  for (let index = 0; index < Number(settings.mocks); index += 1) {
    tasks.push({
      id: uid("task"),
      title: `${config.label} Mock ${index + 1}`,
      subject: "Mock Analysis",
      type: "mock",
      week: weeks - Number(settings.mocks) + index + 1,
      hours: Math.max(2, Math.round(Number(settings.weeklyHours) / 3)),
      completed: false,
      locked: true
    });
  }

  tasks.sort((left, right) => left.week - right.week);

  const revisionQueue = tasks
    .filter((task) => task.completed && task.type !== "mock")
    .flatMap((task) =>
      REVISION_OFFSETS.map((offset) => ({
        id: uid("rev"),
        topic: task.subject,
        sourceTaskId: task.id,
        dueDate: addDays(new Date(), offset).toISOString(),
        status: "scheduled"
      }))
    );

  return {
    tasks,
    revisionQueue,
    completedSeed
  };
}

function getCompletion(tasks) {
  if (!tasks.length) {
    return 0;
  }
  return Math.round((tasks.filter((task) => task.completed).length / tasks.length) * 100);
}

function getCurrentStreak() {
  const dates = dedupe(state.progressLog.map((entry) => new Date(entry).toDateString())).sort(
    (left, right) => new Date(right) - new Date(left)
  );
  if (!dates.length) {
    return 0;
  }
  let streak = 0;
  let cursor = new Date();
  for (const dayText of dates) {
    const day = new Date(dayText);
    const normalizedCursor = new Date(cursor.toDateString());
    const normalizedDay = new Date(day.toDateString());
    if (normalizedCursor.getTime() === normalizedDay.getTime()) {
      streak += 1;
      cursor = addDays(cursor, -1);
      continue;
    }
    if (streak === 0 && addDays(normalizedCursor, -1).getTime() === normalizedDay.getTime()) {
      streak += 1;
      cursor = addDays(cursor, -2);
      continue;
    }
    break;
  }
  return streak;
}

function getDailyTasks() {
  const dailyCapacity = Number(state.user.dailyHours || 3);
  let remaining = dailyCapacity;
  const nextTasks = [];
  state.tasks
    .filter((task) => !task.completed)
    .sort((left, right) => left.week - right.week)
    .forEach((task) => {
      if (remaining <= 0) {
        return;
      }
      const focusHours = Math.min(remaining, Math.max(1, Math.ceil(task.hours / 2)));
      nextTasks.push({ ...task, focusHours });
      remaining -= focusHours;
    });
  return nextTasks;
}

function getSubjectAnalytics() {
  const grouped = {};
  state.tasks.forEach((task) => {
    if (!grouped[task.subject]) {
      grouped[task.subject] = {
        subject: task.subject,
        total: 0,
        completed: 0,
        hours: 0
      };
    }
    grouped[task.subject].total += 1;
    grouped[task.subject].hours += Number(task.hours);
    if (task.completed) {
      grouped[task.subject].completed += 1;
    }
  });

  const mockBySubject = state.mockResults.reduce((accumulator, result) => {
    if (!accumulator[result.section]) {
      accumulator[result.section] = [];
    }
    accumulator[result.section].push(result.accuracy);
    return accumulator;
  }, {});

  return Object.values(grouped)
    .map((item) => {
      const coverage = Math.round((item.completed / item.total) * 100);
      const relatedMocks = mockBySubject[item.subject] || [];
      const accuracy = relatedMocks.length
        ? Math.round(relatedMocks.reduce((sum, value) => sum + value, 0) / relatedMocks.length)
        : Math.max(48, Math.round(coverage * 0.72));
      return {
        ...item,
        coverage,
        accuracy
      };
    })
    .sort((left, right) => left.coverage - right.coverage);
}

function getPrediction() {
  const completion = getCompletion(state.tasks);
  const streak = getCurrentStreak();
  const accuracyValues = state.mockResults.map((result) => result.accuracy);
  const accuracy = accuracyValues.length
    ? Math.round(accuracyValues.reduce((sum, value) => sum + value, 0) / accuracyValues.length)
    : 60;
  const consistency = Math.min(100, streak * 8 + state.habits.reduce((sum, item) => sum + (item.current / item.target) * 12, 0));

  if (getTrack(state.user.examType) === "cat") {
    const percentile = Math.min(99.8, Number((42 + accuracy * 0.34 + completion * 0.18 + consistency * 0.08).toFixed(1)));
    return {
      primary: `${percentile}%ile`,
      secondary: `Accuracy ${accuracy}% | Coverage ${completion}% | Confidence ${Math.min(92, 50 + state.mockResults.length * 8)}%`
    };
  }

  const score = Math.round(accuracy * 0.52 + completion * 0.26 + consistency * 0.18);
  const rank = Math.max(1, Math.round(2400 - score * 19));
  return {
    primary: `AIR ${rank}`,
    secondary: `Projected score ${score} | Accuracy ${accuracy}% | Coverage ${completion}%`
  };
}

function getInsights() {
  const completion = getCompletion(state.tasks);
  const weakAreas = getWeakAreas();
  const dueRevisions = getDueRevisions();
  const insights = [
    `${completion}% of the active roadmap is complete. Closing the next 3 tasks will meaningfully improve prediction confidence.`,
    weakAreas.length
      ? `${weakAreas[0].subject} is your lowest-coverage area. Prioritize a focused block before the next mock.`
      : "Your coverage is well-distributed. Maintain momentum with revision loops.",
    dueRevisions.length
      ? `${dueRevisions.length} revision sessions need attention. Missed reviews have been softly rescheduled.`
      : "Revision queue is healthy. You can lean into concept acquisition today."
  ];

  if (state.lastRebalance) {
    insights.push(`Last adaptive rebalance shifted ${state.lastRebalance.missedDays} missed days without removing locked revisions or mocks.`);
  }
  return insights;
}

function getDueRevisions() {
  return state.revisionQueue.filter((item) => getRevisionStatus(item.dueDate) === "rescheduled");
}

function getWeakAreas() {
  return getSubjectAnalytics().filter((item) => item.coverage < 60 || item.accuracy < 65).slice(0, 4);
}

function getMockInsights() {
  const recent = [...state.mockResults].sort((left, right) => new Date(right.date) - new Date(left.date)).slice(0, 3);
  return recent.map((result) => {
    const notes = [];
    if (result.accuracy < 70) {
      notes.push("accuracy needs tighter error review");
    }
    if (result.timeTaken > 120) {
      notes.push("time management is slipping");
    }
    if (!notes.length) {
      notes.push("strong attempt, keep difficulty climbing");
    }
    return `${result.name}: ${notes.join(" and ")}.`;
  });
}

function getStudyCalendar() {
  const start = new Date();
  const tasksByDay = {};
  state.tasks
    .filter((task) => !task.completed)
    .forEach((task) => {
      const dayOffset = Math.min(13, Math.max(0, task.week - 1));
      const date = formatDate(addDays(start, dayOffset));
      if (!tasksByDay[date]) {
        tasksByDay[date] = [];
      }
      tasksByDay[date].push(task.title);
    });
  return Array.from({ length: 14 }, (_, index) => {
    const date = addDays(start, index);
    const label = formatDate(date);
    return {
      label,
      items: (tasksByDay[label] || []).slice(0, 2)
    };
  });
}

function getCoachReply(prompt) {
  const lower = prompt.toLowerCase();
  const weakAreas = getWeakAreas();
  if (lower.includes("missed") || lower.includes("recover") || lower.includes("rebalance")) {
    return "Use adaptive rebalancing for missed days, then keep revision and mock slots locked. Recover with shorter theory blocks and one high-yield PYQ set per day.";
  }
  if (lower.includes("weak") || lower.includes("improve")) {
    return weakAreas.length
      ? `Your next weak zone is ${weakAreas[0].subject}. Spend two sessions on concept repair, then retest with a sectional mock.`
      : "You do not have a sharp weak area right now. Shift effort toward mock review depth and revision speed.";
  }
  if (lower.includes("schedule") || lower.includes("plan")) {
    const nextTasks = getDailyTasks().slice(0, 3).map((task) => task.title).join(", ");
    return `For the next 48 hours, focus on ${nextTasks || "one concept block, one revision loop, and one mock review"}. Keep total effort within your daily hour budget.`;
  }
  if (lower.includes("cat")) {
    return "For CAT, preserve daily VARC exposure, rotate LRDI every other day, and keep one timed Quant drill in the evening.";
  }
  return "Stay on the smallest next step. Finish the earliest pending task, review one old mistake set, and then check whether your weak-area coverage moved.";
}

function rebalanceSchedule(missedDays) {
  let carry = Number(missedDays);
  const reordered = state.tasks
    .slice()
    .sort((left, right) => left.week - right.week)
    .map((task) => ({ ...task }));

  reordered.forEach((task) => {
    if (task.completed) {
      return;
    }
    if (task.locked) {
      return;
    }
    task.week += carry;
    if (carry > 0) {
      carry = Math.max(0, carry - 1);
    }
  });

  state.tasks = reordered.sort((left, right) => left.week - right.week);
  state.lastRebalance = {
    missedDays: Number(missedDays),
    at: new Date().toISOString()
  };
}

function syncResourcesToExam() {
  state.resources = [
    ...seedResources[getTrack(state.user.examType)],
    ...state.resources.filter((item) => item.custom)
  ];
}

function scheduleRevisionsForTask(task) {
  if (task.type === "mock") {
    return;
  }
  const existing = state.revisionQueue.filter((item) => item.sourceTaskId === task.id);
  if (existing.length) {
    return;
  }
  const entries = REVISION_OFFSETS.map((offset) => ({
    id: uid("rev"),
    topic: task.subject,
    sourceTaskId: task.id,
    dueDate: addDays(new Date(), offset).toISOString(),
    status: "scheduled"
  }));
  state.revisionQueue = [...state.revisionQueue, ...entries];
}

function refreshRevisionQueue() {
  state.revisionQueue = state.revisionQueue.map((item) => {
    if (getRevisionStatus(item.dueDate) === "rescheduled") {
      return {
        ...item,
        dueDate: addDays(new Date(), 1).toISOString(),
        status: "rescheduled"
      };
    }
    return item;
  });
}

function updateHabitsForTask(task, completed) {
  state.habits = state.habits.map((habit) => {
    if (habit.name === "Study Hours" && task.type !== "mock") {
      return {
        ...habit,
        current: completed ? Math.min(habit.target, habit.current + 1) : Math.max(0, habit.current - 1)
      };
    }
    if (habit.name === "Revision Sessions" && task.type === "revision") {
      return {
        ...habit,
        current: completed ? Math.min(habit.target, habit.current + 1) : Math.max(0, habit.current - 1)
      };
    }
    return habit;
  });
}

function renderSelectOptions(select, selectedValue) {
  select.innerHTML = Object.entries(examCatalog)
    .map(
      ([key, value]) =>
        `<option value="${key}" ${selectedValue === key ? "selected" : ""}>${value.label}</option>`
    )
    .join("");
}

function renderHeroStats() {
  const prediction = getPrediction();
  const metrics = [
    { label: "Adaptive rebalancing", value: state.lastRebalance ? `${state.lastRebalance.missedDays} days recovered` : "Always-on" },
    { label: "Active tasks", value: `${state.tasks.filter((task) => !task.completed).length}` },
    { label: "Current prediction", value: prediction.primary }
  ];
  document.getElementById("hero-stats").innerHTML = metrics
    .map(
      (item) => `
        <div class="metric-pill">
          <span class="section-label">${item.label}</span>
          <strong>${item.value}</strong>
        </div>
      `
    )
    .join("");
}

function renderProfile() {
  const config = getExamConfig(state.user.examType);
  document.body.classList.toggle("theme-light", state.ui.theme === "light");
  document.body.classList.toggle("theme-dark", state.ui.theme !== "light");
  document.getElementById("profile-name").textContent = state.user.name || "Guest Aspirant";
  document.getElementById("profile-summary").textContent = `${config.label} | ${state.user.status} | ${state.user.weeklyHours} hrs/week | ${titleCase(state.user.prepLevel)}`;
  const prediction = getPrediction();
  document.getElementById("prediction-primary").textContent = prediction.primary;
  document.getElementById("prediction-secondary").textContent = prediction.secondary;
}

function renderSidebar() {
  const revisions = [...state.revisionQueue]
    .sort((left, right) => new Date(left.dueDate) - new Date(right.dueDate))
    .slice(0, 4);
  document.getElementById("revision-alerts").innerHTML = revisions
    .map(
      (item) => `
        <div class="stack-item">
          <strong>${item.topic}</strong>
          <div class="pill-row">
            <span class="tag ${item.status === "rescheduled" ? "warning" : ""}">${item.status}</span>
            <span class="tag">${formatDate(new Date(item.dueDate))}</span>
          </div>
        </div>
      `
    )
    .join("");

  document.getElementById("habit-summary").innerHTML = state.habits
    .map(
      (habit) => `
        <div class="stack-item">
          <strong>${habit.name}</strong>
          <span class="muted-text">${habit.current}/${habit.target} this week • ${habit.streak} day streak</span>
        </div>
      `
    )
    .join("");
}

function renderDashboard() {
  const completion = getCompletion(state.tasks);
  const ring = document.getElementById("completion-ring");
  ring.dataset.value = `${completion}%`;
  ring.style.background = `conic-gradient(var(--secondary) 0deg, var(--secondary) ${completion * 3.6}deg, rgba(255,255,255,0.08) ${completion * 3.6}deg)`;
  document.getElementById("completion-copy").textContent = `${state.tasks.filter((task) => task.completed).length} of ${state.tasks.length} roadmap blocks finished.`;

  const streak = getCurrentStreak();
  document.getElementById("streak-count").textContent = `${streak}d`;
  document.getElementById("streak-copy").textContent = streak ? "Consistency is compounding." : "Log one session to start the streak.";

  const dailyTasks = getDailyTasks();
  const todayHours = dailyTasks.reduce((sum, task) => sum + Number(task.focusHours || 0), 0);
  document.getElementById("today-hours").textContent = `${todayHours}h`;
  document.getElementById("today-copy").textContent = `${dailyTasks.length} focused blocks queued for today.`;

  const mockReadiness = Math.min(100, Math.round((completion * 0.55) + (state.mockResults.length * 8)));
  document.getElementById("mock-readiness").textContent = `${mockReadiness}%`;
  document.getElementById("mock-copy").textContent = "Based on coverage, revision density, and test volume.";

  document.getElementById("daily-tasks").innerHTML = dailyTasks
    .map(
      (task) => `
        <div class="task-card ${task.completed ? "completed" : ""}">
          <strong>${task.title}</strong>
          <div class="task-meta">
            <span class="tag">Week ${task.week}</span>
            <span class="tag">${task.subject}</span>
            <span class="tag">${task.focusHours}h today</span>
            <span class="tag">${task.hours}h total</span>
          </div>
          <button class="mini-button task-toggle" data-task-id="${task.id}" type="button" aria-label="${task.completed ? "Completed" : "Mark complete"} ${task.title}">
            ${task.completed ? "Completed" : "Mark Complete"}
          </button>
        </div>
      `
    )
    .join("");

  document.getElementById("coach-feed").innerHTML = state.coachMessages
    .slice(-6)
    .map(
      (message) => `
        <div class="coach-bubble ${message.role}">
          <strong>${message.role === "assistant" ? "Coach" : "You"}</strong>
          <div>${message.text}</div>
        </div>
      `
    )
    .join("");

  document.getElementById("calendar-grid").innerHTML = getStudyCalendar()
    .map(
      (day) => `
        <div class="calendar-day">
          <strong>${day.label}</strong>
          ${
            day.items.length
              ? `
                <div class="muted-text">${day.items[0]}</div>
                ${day.items.length > 1 ? `<div class="muted-text">+${day.items.length - 1} more</div>` : ""}
              `
              : '<div class="muted-text">Buffer / revision</div>'
          }
        </div>
      `
    )
    .join("");

  document.getElementById("insight-list").innerHTML = getInsights()
    .map((text) => `<div class="stack-item">${text}</div>`)
    .join("");
}

function renderPlanner() {
  const plannerExam = document.getElementById("planner-exam");
  renderSelectOptions(plannerExam, state.planSettings.examType);
  document.getElementById("planner-target").value = state.planSettings.targetScore;
  document.getElementById("planner-hours").value = state.planSettings.weeklyHours;
  document.getElementById("planner-weeks").value = state.planSettings.weeks;
  document.getElementById("planner-revisions").value = state.planSettings.revisions;
  document.getElementById("planner-mocks").value = state.planSettings.mocks;

  document.getElementById("template-list").innerHTML = state.templates
    .map(
      (template) => `
        <div class="template-card">
          <strong>${template.name}</strong>
          <div class="template-meta">
            <span class="tag">${getExamConfig(template.exam).label}</span>
            <span class="tag">${template.weeks} weeks</span>
            <span class="tag">${template.weeklyHours} hrs/week</span>
          </div>
          <p class="muted-text">${template.focus}</p>
          <button class="ghost-button template-apply" data-template-id="${template.id}" type="button">Use ${template.name}</button>
        </div>
      `
    )
    .join("");

  const summaryItems = [
    { label: "Exam track", value: getExamConfig(state.planSettings.examType).label },
    { label: "Intensity", value: `${state.planSettings.weeklyHours} hrs/week` },
    { label: "Revision blocks", value: `${state.planSettings.revisions}` },
    { label: "Mock load", value: `${state.planSettings.mocks}` }
  ];
  document.getElementById("plan-summary").innerHTML = summaryItems
    .map(
      (item) => `
        <div class="summary-card">
          <span class="section-label">${item.label}</span>
          <strong>${item.value}</strong>
        </div>
      `
    )
    .join("");
}

function renderTimeline() {
  document.getElementById("timeline-list").innerHTML = state.tasks
    .slice()
    .sort((left, right) => left.week - right.week)
    .map(
      (task) => `
        <div class="timeline-card ${task.completed ? "completed" : ""}" draggable="true" data-task-id="${task.id}">
          <div class="timeline-topline">
            <div>
              <strong>${task.title}</strong>
              <div class="timeline-meta">
                <span class="tag">Week ${task.week}</span>
                <span class="tag">${task.subject}</span>
                <span class="tag">${titleCase(task.type)}</span>
                <span class="tag">${task.hours}h</span>
                ${task.locked ? '<span class="tag locked">Locked</span>' : ""}
              </div>
            </div>
            <div class="timeline-actions">
              <button class="mini-button timeline-toggle" data-task-id="${task.id}" type="button" aria-label="${task.completed ? "Undo" : "Complete"} ${task.title}">${task.completed ? "Undo" : "Complete"}</button>
              <button class="mini-button timeline-up" data-task-id="${task.id}" type="button" aria-label="Move up ${task.title}">Up</button>
              <button class="mini-button timeline-down" data-task-id="${task.id}" type="button" aria-label="Move down ${task.title}">Down</button>
            </div>
          </div>
        </div>
      `
    )
    .join("");

  document.getElementById("revision-queue").innerHTML = [...state.revisionQueue]
    .sort((left, right) => new Date(left.dueDate) - new Date(right.dueDate))
    .slice(0, 8)
    .map(
      (item) => `
        <div class="stack-item">
          <strong>${item.topic}</strong>
          <div class="pill-row">
            <span class="tag ${item.status === "rescheduled" ? "warning" : ""}">${item.status}</span>
            <span class="tag">${formatDate(new Date(item.dueDate))}</span>
          </div>
        </div>
      `
    )
    .join("");
}

function renderAnalytics() {
  const items = getSubjectAnalytics();
  document.getElementById("subject-analytics").innerHTML = items
    .map(
      (item) => `
        <div class="analytics-item">
          <strong>${item.subject}</strong>
          <div class="pill-row">
            <span class="tag">Coverage ${item.coverage}%</span>
            <span class="tag">Accuracy ${item.accuracy}%</span>
            <span class="tag">${item.hours}h planned</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${item.coverage}%"></div></div>
        </div>
      `
    )
    .join("");

  const weakAreas = getWeakAreas();
  document.getElementById("weak-area-list").innerHTML = weakAreas.length
    ? weakAreas
        .map(
          (item) => `
            <div class="stack-item">
              <strong>${item.subject}</strong>
              <span class="muted-text">${item.coverage}% coverage • ${item.accuracy}% accuracy</span>
            </div>
          `
        )
        .join("")
    : '<div class="stack-item">No critical weak areas detected. Use the next mock to sharpen timing.</div>';

  const trendData = [...state.mockResults]
    .sort((left, right) => new Date(left.date) - new Date(right.date))
    .slice(-6)
    .map((item) => item.accuracy);
  document.getElementById("trend-chart").innerHTML = buildTrendSVG(trendData);
}

function buildTrendSVG(values) {
  const width = 420;
  const height = 220;
  const padding = 26;
  const safeValues = values.length ? values : [60, 63, 67, 69];
  const step = safeValues.length > 1 ? (width - padding * 2) / (safeValues.length - 1) : 0;
  const points = safeValues.map((value, index) => {
    const x = padding + index * step;
    const y = height - padding - ((value - 40) / 60) * (height - padding * 2);
    return [x, Math.max(padding, Math.min(height - padding, y))];
  });
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"}${point[0]},${point[1]}`).join(" ");

  return `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Accuracy trend">
      <line class="chart-axis" x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}"></line>
      <line class="chart-axis" x1="${padding}" y1="${padding}" x2="${padding}" y2="${height - padding}"></line>
      <path class="chart-path" d="${path}"></path>
      ${points.map((point) => `<circle class="chart-dot" cx="${point[0]}" cy="${point[1]}" r="4"></circle>`).join("")}
    </svg>
  `;
}

function renderTests() {
  document.getElementById("test-insights").innerHTML = getMockInsights()
    .map((item) => `<div class="stack-item">${item}</div>`)
    .join("");

  document.getElementById("mock-history").innerHTML = [...state.mockResults]
    .sort((left, right) => new Date(right.date) - new Date(left.date))
    .map(
      (result) => `
        <div class="stack-item">
          <strong>${result.name}</strong>
          <div class="pill-row">
            <span class="tag">${result.section}</span>
            <span class="tag">${result.score} score</span>
            <span class="tag">${result.accuracy}% accuracy</span>
            <span class="tag">${result.timeTaken} min</span>
          </div>
        </div>
      `
    )
    .join("");
}

function renderResources() {
  document.getElementById("resource-library").innerHTML = state.resources
    .map(
      (resource) => `
        <div class="resource-item">
          <strong>${resource.title}</strong>
          <div class="pill-row">
            <span class="tag">${resource.type}</span>
          </div>
          <span class="muted-text">${resource.note}</span>
        </div>
      `
    )
    .join("");

  document.getElementById("playlist-list").innerHTML = state.playlists
    .map((playlist) => {
      const progress = Math.round((playlist.watched / playlist.total) * 100);
      return `
        <div class="playlist-card">
          <strong>${playlist.name}</strong>
          <div class="pill-row">
            <span class="tag">${playlist.watched}/${playlist.total} videos</span>
            <span class="tag">${progress}% complete</span>
          </div>
          <div class="playlist-track"><div class="playlist-fill" style="width:${progress}%"></div></div>
          <div class="playlist-actions">
            <button class="mini-button playlist-progress" data-playlist-id="${playlist.id}" type="button">+1 watched</button>
          </div>
        </div>
      `;
    })
    .join("");

  document.getElementById("pyq-card").innerHTML = `
    <div class="stack-item">
      <strong>PYQ Tracker</strong>
      <span class="muted-text">${state.pyq.solved} solved • ${state.pyq.incorrect} incorrect • ${state.pyq.flagged} marked for revision</span>
    </div>
  `;

  document.getElementById("habit-cards").innerHTML = state.habits
    .map(
      (habit) => `
        <div class="stack-item">
          <strong>${habit.name}</strong>
          <span class="muted-text">${habit.current}/${habit.target} this week • ${habit.streak} day streak</span>
        </div>
      `
    )
    .join("");
}

function renderAdmin() {
  renderSelectOptions(document.getElementById("admin-template-exam"), "gate_cse");
  const metrics = [
    { label: "Templates", value: `${state.templates.length}` },
    { label: "Resources", value: `${state.resources.length}` },
    { label: "Playlists", value: `${state.playlists.length}` },
    { label: "Mocks logged", value: `${state.mockResults.length}` }
  ];

  document.getElementById("admin-metrics").innerHTML = metrics
    .map(
      (item) => `
        <div class="summary-card">
          <span class="section-label">${item.label}</span>
          <strong>${item.value}</strong>
        </div>
      `
    )
    .join("");

  document.getElementById("admin-template-list").innerHTML = state.templates
    .map(
      (template) => `
        <div class="template-card">
          <strong>${template.name}</strong>
          <div class="template-meta">
            <span class="tag">${getExamConfig(template.exam).label}</span>
            <span class="tag">${template.weeks} weeks</span>
          </div>
          <p class="muted-text">${template.focus}</p>
        </div>
      `
    )
    .join("");
}

function renderHeader() {
  const activeButton = document.querySelector(".nav-button.active");
  document.getElementById("header-title").textContent = activeButton ? activeButton.textContent : "Dashboard";
}

function renderTabs() {
  document.querySelectorAll(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === state.ui.activeTab);
  });
  document.querySelectorAll("[data-tab-panel]").forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.tabPanel === state.ui.activeTab);
  });
  renderHeader();
}

function rerender() {
  refreshRevisionQueue();
  renderHeroStats();
  renderProfile();
  renderSidebar();
  renderTabs();
  renderDashboard();
  renderPlanner();
  renderTimeline();
  renderAnalytics();
  renderTests();
  renderResources();
  renderAdmin();
  saveState();
}

function updateAuthForm() {
  document.getElementById("name").value = state.user.name === "Guest Aspirant" ? "" : state.user.name;
  document.getElementById("email").value = state.user.email || "";
  document.getElementById("examType").value = state.user.examType;
  document.getElementById("status").value = state.user.status;
  document.getElementById("weeklyHours").value = state.user.weeklyHours;
  document.getElementById("targetScore").value = state.user.targetScore;
  document.getElementById("targetYear").value = state.user.targetYear;
  document.getElementById("prepLevel").value = state.user.prepLevel;
  document.getElementById("dailyHours").value = state.user.dailyHours;
  document.getElementById("strongSubjects").value = state.user.strongSubjects.join(", ");
  document.getElementById("weakSubjects").value = state.user.weakSubjects.join(", ");
}

function setUserAndPlan(profile, provider = "email") {
  const weeks = calculateWeeksToExam(profile.targetYear);
  state.user = profile;
  state.auth = {
    loggedIn: true,
    provider
  };
  state.planSettings = {
    examType: profile.examType,
    targetScore: profile.targetScore,
    weeklyHours: profile.weeklyHours,
    weeks: Math.min(weeks, 24),
    revisions: Math.max(2, Math.round(weeks / 8)),
    mocks: Math.max(3, Math.round(weeks / 6))
  };
  const generated = generatePlan({
    ...state.planSettings,
    prepLevel: profile.prepLevel,
    weakSubjects: profile.weakSubjects,
    strongSubjects: profile.strongSubjects
  });
  state.tasks = generated.tasks;
  state.revisionQueue = generated.revisionQueue;
  syncResourcesToExam();
}

function handleAuthSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const profile = {
    name: formData.get("name").trim(),
    email: formData.get("email").trim(),
    examType: formData.get("examType"),
    status: formData.get("status"),
    weeklyHours: Number(formData.get("weeklyHours")),
    targetScore: Number(formData.get("targetScore")),
    targetYear: Number(formData.get("targetYear")),
    prepLevel: formData.get("prepLevel").toLowerCase(),
    dailyHours: Number(formData.get("dailyHours")),
    strongSubjects: parseCSV(String(formData.get("strongSubjects"))),
    weakSubjects: parseCSV(String(formData.get("weakSubjects")))
  };
  setUserAndPlan(profile, "email");
  state.ui.activeTab = "dashboard";
  state.coachMessages.push({
    id: uid("msg"),
    role: "assistant",
    text: `Built a ${getExamConfig(profile.examType).label} roadmap for ${profile.targetScore}. Keep your weakest subjects visible and let the revision queue do the remembering.`
  });
  rerender();
  document.getElementById("workspace").scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleGoogleLogin() {
  const profile = {
    ...state.user,
    name: state.user.name === "Guest Aspirant" ? "Google User" : state.user.name,
    email: state.user.email || "google-user@example.com"
  };
  setUserAndPlan(profile, "google");
  state.coachMessages.push({
    id: uid("msg"),
    role: "assistant",
    text: "Google sign-in simulated. Your workspace is ready with a personalized timeline and active revision queue."
  });
  rerender();
}

function handlePlanSubmit(event) {
  event.preventDefault();
  state.planSettings = {
    examType: document.getElementById("planner-exam").value,
    targetScore: Number(document.getElementById("planner-target").value),
    weeklyHours: Number(document.getElementById("planner-hours").value),
    weeks: Number(document.getElementById("planner-weeks").value),
    revisions: Number(document.getElementById("planner-revisions").value),
    mocks: Number(document.getElementById("planner-mocks").value)
  };
  state.user.examType = state.planSettings.examType;
  state.user.weeklyHours = state.planSettings.weeklyHours;
  state.user.targetScore = state.planSettings.targetScore;
  const generated = generatePlan({
    ...state.planSettings,
    prepLevel: state.user.prepLevel,
    weakSubjects: state.user.weakSubjects,
    strongSubjects: state.user.strongSubjects
  });
  state.tasks = generated.tasks;
  state.revisionQueue = generated.revisionQueue;
  syncResourcesToExam();
  state.coachMessages.push({
    id: uid("msg"),
    role: "assistant",
    text: `Generated a fresh ${getExamConfig(state.planSettings.examType).label} roadmap with ${state.planSettings.revisions} revision waves and ${state.planSettings.mocks} mock anchors.`
  });
  state.ui.activeTab = "timeline";
  rerender();
}

function applyTemplate(templateId) {
  const template = state.templates.find((item) => item.id === templateId);
  if (!template) {
    return;
  }
  state.selectedTemplateId = template.id;
  state.planSettings = {
    examType: template.exam,
    targetScore: template.target,
    weeklyHours: template.weeklyHours,
    weeks: template.weeks,
    revisions: template.revisions,
    mocks: template.mocks
  };
  state.user.examType = template.exam;
  state.user.weeklyHours = template.weeklyHours;
  state.user.targetScore = template.target;
  const generated = createTemplatePlan(template);
  state.tasks = generated.tasks;
  state.revisionQueue = generated.revisionQueue;
  syncResourcesToExam();
  state.ui.activeTab = "timeline";
  rerender();
}

function moveTask(taskId, direction) {
  const ordered = state.tasks.slice().sort((left, right) => left.week - right.week);
  const index = ordered.findIndex((task) => task.id === taskId);
  if (index < 0) {
    return;
  }
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= ordered.length) {
    return;
  }
  const currentWeek = ordered[index].week;
  ordered[index].week = ordered[targetIndex].week;
  ordered[targetIndex].week = currentWeek;
  state.tasks = ordered.sort((left, right) => left.week - right.week);
}

function toggleTask(taskId) {
  state.tasks = state.tasks.map((task) => {
    if (task.id !== taskId) {
      return task;
    }
    const updated = { ...task, completed: !task.completed };
    if (updated.completed) {
      scheduleRevisionsForTask(updated);
      state.progressLog.push(new Date().toISOString());
    } else {
      state.revisionQueue = state.revisionQueue.filter((item) => item.sourceTaskId !== updated.id);
    }
    updateHabitsForTask(updated, updated.completed);
    return updated;
  });
}

function handleCustomTask(event) {
  event.preventDefault();
  state.tasks.push({
    id: uid("task"),
    title: document.getElementById("custom-title").value.trim(),
    subject: document.getElementById("custom-subject").value.trim(),
    type: document.getElementById("custom-type").value,
    week: Number(document.getElementById("custom-week").value),
    hours: Number(document.getElementById("custom-hours").value),
    completed: false,
    locked: document.getElementById("custom-type").value !== "study"
  });
  event.currentTarget.reset();
  document.getElementById("custom-week").value = 5;
  document.getElementById("custom-hours").value = 4;
  rerender();
}

function handleRebalance(event) {
  event.preventDefault();
  const missedDays = Number(document.getElementById("missed-days").value);
  rebalanceSchedule(missedDays);
  state.coachMessages.push({
    id: uid("msg"),
    role: "assistant",
    text: `Rebalanced ${missedDays} missed days. Revision loops and mock anchors stayed locked while unfinished study blocks moved outward.`
  });
  event.currentTarget.reset();
  rerender();
}

function handleCoach(event) {
  event.preventDefault();
  const input = document.getElementById("coach-input");
  const prompt = input.value.trim();
  if (!prompt) {
    return;
  }
  state.coachMessages.push({ id: uid("msg"), role: "user", text: prompt });
  state.coachMessages.push({ id: uid("msg"), role: "assistant", text: getCoachReply(prompt) });
  input.value = "";
  rerender();
}

function handleMock(event) {
  event.preventDefault();
  const result = {
    id: uid("mock"),
    name: document.getElementById("mock-name").value.trim(),
    section: document.getElementById("mock-section").value.trim(),
    score: Number(document.getElementById("mock-score").value),
    accuracy: Number(document.getElementById("mock-accuracy").value),
    timeTaken: Number(document.getElementById("mock-time").value),
    date: new Date().toISOString()
  };
  state.mockResults = [result, ...state.mockResults];
  if (result.accuracy >= 75) {
    state.habits = state.habits.map((habit) =>
      habit.name === "Mocks Reviewed" ? { ...habit, current: Math.min(habit.target, habit.current + 1) } : habit
    );
  }
  event.currentTarget.reset();
  document.getElementById("mock-score").value = 64;
  document.getElementById("mock-accuracy").value = 71;
  document.getElementById("mock-time").value = 110;
  rerender();
}

function handlePlaylist(event) {
  event.preventDefault();
  state.playlists.push({
    id: uid("playlist"),
    name: document.getElementById("playlist-name").value.trim(),
    total: Number(document.getElementById("playlist-total").value),
    watched: 0
  });
  event.currentTarget.reset();
  rerender();
}

function incrementPlaylist(playlistId) {
  state.playlists = state.playlists.map((playlist) =>
    playlist.id === playlistId ? { ...playlist, watched: Math.min(playlist.total, playlist.watched + 1) } : playlist
  );
}

function handleAdminTemplate(event) {
  event.preventDefault();
  const template = {
    id: uid("template"),
    exam: document.getElementById("admin-template-exam").value,
    name: document.getElementById("admin-template-name").value.trim(),
    weeks: Number(document.getElementById("admin-template-weeks").value),
    weeklyHours: state.user.weeklyHours,
    target: state.user.targetScore,
    revisions: Math.max(2, Math.round(Number(document.getElementById("admin-template-weeks").value) / 7)),
    mocks: Math.max(3, Math.round(Number(document.getElementById("admin-template-weeks").value) / 5)),
    focus: document.getElementById("admin-template-focus").value.trim()
  };
  state.templates = [template, ...state.templates];
  state.admin.templatesAdded += 1;
  event.currentTarget.reset();
  rerender();
}

function handleNav(button) {
  state.ui.activeTab = button.dataset.tab;
  rerender();
}

function handleThemeToggle() {
  state.ui.theme = state.ui.theme === "dark" ? "light" : "dark";
  rerender();
}

function resetDemo() {
  localStorage.removeItem(STORAGE_KEY);
  state = createInitialState();
  initializeStaticSelections();
  rerender();
}

function initializeStaticSelections() {
  renderSelectOptions(document.getElementById("examType"), state.user.examType);
  renderSelectOptions(document.getElementById("planner-exam"), state.planSettings.examType);
  renderSelectOptions(document.getElementById("admin-template-exam"), state.user.examType);
  updateAuthForm();
}

function attachEvents() {
  document.getElementById("auth-form").addEventListener("submit", handleAuthSubmit);
  document.getElementById("google-login").addEventListener("click", handleGoogleLogin);
  document.getElementById("plan-form").addEventListener("submit", handlePlanSubmit);
  document.getElementById("custom-task-form").addEventListener("submit", handleCustomTask);
  document.getElementById("rebalance-form").addEventListener("submit", handleRebalance);
  document.getElementById("coach-form").addEventListener("submit", handleCoach);
  document.getElementById("mock-form").addEventListener("submit", handleMock);
  document.getElementById("playlist-form").addEventListener("submit", handlePlaylist);
  document.getElementById("admin-template-form").addEventListener("submit", handleAdminTemplate);
  document.getElementById("theme-toggle").addEventListener("click", handleThemeToggle);
  document.getElementById("reset-demo").addEventListener("click", resetDemo);
  document.getElementById("hero-start").addEventListener("click", () => document.getElementById("auth-form").scrollIntoView({ behavior: "smooth" }));
  document.getElementById("hero-templates").addEventListener("click", () => {
    state.ui.activeTab = "planner";
    rerender();
    document.getElementById("workspace").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("jump-to-app").addEventListener("click", () => document.getElementById("workspace").scrollIntoView({ behavior: "smooth", block: "start" }));

  document.getElementById("tab-nav").addEventListener("click", (event) => {
    const button = event.target.closest(".nav-button");
    if (button) {
      handleNav(button);
    }
  });

  document.body.addEventListener("click", (event) => {
    const taskToggle = event.target.closest(".task-toggle, .timeline-toggle");
    if (taskToggle) {
      toggleTask(taskToggle.dataset.taskId);
      rerender();
      return;
    }

    const up = event.target.closest(".timeline-up");
    if (up) {
      moveTask(up.dataset.taskId, "up");
      rerender();
      return;
    }

    const down = event.target.closest(".timeline-down");
    if (down) {
      moveTask(down.dataset.taskId, "down");
      rerender();
      return;
    }

    const templateButton = event.target.closest(".template-apply");
    if (templateButton) {
      applyTemplate(templateButton.dataset.templateId);
      return;
    }

    const playlistButton = event.target.closest(".playlist-progress");
    if (playlistButton) {
      incrementPlaylist(playlistButton.dataset.playlistId);
      rerender();
    }
  });

  let draggedTaskId = null;
  document.body.addEventListener("dragstart", (event) => {
    const card = event.target.closest(".timeline-card");
    if (!card) {
      return;
    }
    draggedTaskId = card.dataset.taskId;
    card.classList.add("dragging");
  });

  document.body.addEventListener("dragend", (event) => {
    const card = event.target.closest(".timeline-card");
    if (card) {
      card.classList.remove("dragging");
    }
  });

  document.body.addEventListener("dragover", (event) => {
    if (event.target.closest(".timeline-card")) {
      event.preventDefault();
    }
  });

  document.body.addEventListener("drop", (event) => {
    const targetCard = event.target.closest(".timeline-card");
    if (!targetCard || !draggedTaskId || targetCard.dataset.taskId === draggedTaskId) {
      return;
    }
    const ordered = state.tasks.slice().sort((left, right) => left.week - right.week);
    const sourceIndex = ordered.findIndex((task) => task.id === draggedTaskId);
    const targetIndex = ordered.findIndex((task) => task.id === targetCard.dataset.taskId);
    if (sourceIndex < 0 || targetIndex < 0) {
      return;
    }
    const sourceWeek = ordered[sourceIndex].week;
    ordered[sourceIndex].week = ordered[targetIndex].week;
    ordered[targetIndex].week = sourceWeek;
    state.tasks = ordered.sort((left, right) => left.week - right.week);
    draggedTaskId = null;
    rerender();
  });
}

function init() {
  initializeStaticSelections();
  attachEvents();
  rerender();
}

init();
