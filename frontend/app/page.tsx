"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  Dashboard,
  DailyCheckIn,
  DailyChecklistItem,
  DropdownOption,
  ExpenseLog,
  FoodAnalysis,
  FoodLog,
  GymAttendance,
  GymCycle,
  HabitLog,
  HabitStatus,
  HabitStreak,
  HabitTrackerDay,
  HabitTrackerSettings,
  HealthMetric,
  IdeaNote,
  LoginResponse,
  MedLog,
  RecurringTask,
  Reminder,
  Report,
  SupplementDose,
  SupplementStatus,
  SupplementTest,
  TodoTask,
  TradeJournalEntry,
  TradeLessonsInsight,
  UserProfile,
  apiBase,
  apiGet,
  apiGetAuth,
  apiDelete,
  apiDeleteAuth,
  apiPatch,
  apiPatchAuth,
  apiPut,
  apiPost,
  apiPostAuth,
  userPath,
} from "@/lib/api";

// To-Do is archived (hidden) pending a redesign; its data, API and TodoView are kept.
const baseTabs = ["Dashboard", "Profile", "Journal", "Health", "Meds", "B12 & D3", "Food", "Exercise", "Sleep", "Career", "Habit Tracker", "Expense Tracker", "T-Journal", "Ideas", "Gym Attendance", "Reminders", "Reports"];
const CHALLENGE_TAB_EMAIL = "shyamdk@gmail.com";
// Gym Attendance is a shared household log (Bhumika, Shyam, Laya), but only these two
// accounts actually share Shyam's data (user_id 3). Anyone else with the module enabled
// still sees the tab, but falls back to their own (separate, unused) copy.
const GYM_ATTENDANCE_OWNER_USER_ID = 3;
const GYM_ATTENDANCE_SHARED_EMAILS = ["shyamdk@gmail.com", "bhumikashyam@yahoo.in"];
const legacyFastingTimerStorageKey = "plos_fasting_countdown";
const legacyFastingTimerClearedKey = "plos_fasting_countdown_cleared_at";
const expiredFastingPromptMs = 12 * 60 * 60 * 1000;
const dailyStepsName = "Daily Steps";
const dailyStepsTarget = 10000;
const HABIT_STEPS_VALUE = "Steps";
const moduleOptions = [
  { key: "health", label: "Health" },
  { key: "meds", label: "Meds" },
  { key: "supplements", label: "B12 & D3" },
  { key: "food", label: "Food" },
  { key: "exercise", label: "Exercise" },
  { key: "sleep", label: "Sleep" },
  { key: "career", label: "Career" },
  { key: "habit_tracker", label: "Habit Tracker" },
  { key: "expense_tracker", label: "Expense Tracker" },
  { key: "reminders", label: "Reminders" },
  { key: "journal", label: "Journal" },
  { key: "trade_journal", label: "Trade Journal" },
  { key: "ideas", label: "Ideas" },
  { key: "gym_attendance", label: "Gym Attendance" },
];
const tabModule: Record<string, string | null> = {
  Dashboard: null,
  Profile: null,
  Journal: "journal",
  Health: "health",
  Meds: "meds",
  "B12 & D3": "supplements",
  Food: "food",
  Exercise: "exercise",
  Sleep: "sleep",
  Career: "career",
  "Habit Tracker": "habit_tracker",
  "Expense Tracker": "expense_tracker",
  "T-Journal": "trade_journal",
  "To-Do": "todo",
  Ideas: "ideas",
  "Gym Attendance": "gym_attendance",
  Reminders: "reminders",
  Reports: null,
  "21 Day Challenge": null,
  Admin: null,
};
const defaultDropdownOptions: Record<string, string[]> = {
  role: ["user", "admin"],
  coaching_tone: ["firm_practical", "gentle_supportive", "hard_accountability"],
  fasting_plan: ["16:8", "18:6", "Full day", "Custom"],
  sugar_context: ["Fasting", "PP", "Random"],
  meal_type: ["Breakfast", "Lunch", "Dinner", "Snack", "Fasting"],
  physical_exercise_name: ["Yoga", "Walking", "Cycling", "Strength Training", dailyStepsName],
  mind_exercise_name: ["Meditation", "Pranayama"],
  spirit_exercise_name: ["Vishnu Sahasranamam"],
  sleep_name: ["Sleep Duration", "Sleep Quality", "Bed Time Consistency"],
  career_name: ["Job Application", "Interview", "Learning Session", "Networking"],
  bad_habit_name: ["Direct Sugar", "Processed Food", "Refined Food", "Smoking", "Alcohol", "Social Media"],
  idea_category: ["Stand-up Comedy", "Short Film"],
  habit_dont: ["Smoking", "Drinking", "Po"],
  habit_do: [HABIT_STEPS_VALUE, "VSN"],
  expense_type: [
    "Groceries",
    "Food & Dining",
    "Rent",
    "Utilities",
    "Fuel",
    "Transport",
    "Medical",
    "Insurance",
    "Education",
    "Entertainment",
    "Shopping",
    "Travel",
    "Investments",
    "EMI/Loan",
    "Subscriptions",
    "Gifts & Donations",
    "Household",
    "Personal Care",
    "Clothing",
    "Electronics",
    "Fitness",
    "Health Supplements",
    "Mobile & Internet",
    "Electricity",
    "Water",
    "Gas",
    "Home Maintenance",
    "Vehicle Maintenance",
    "Parking",
    "Tolls",
    "Taxes",
    "Professional Fees",
    "Child Education",
    "Pet Care",
    "Charity",
    "Festivals",
    "Vacation",
    "Business Expenses",
    "Miscellaneous",
  ],
  expense_category: ["need", "want", "give"],
  expense_mode: ["UPI", "Credit Card", "Debit Card", "Cash", "Net Banking", "Wallet", "Auto Debit", "Cheque"],
  med_name: ["Tazloc CT 40", "D3", "B12"],
  reminder_category: ["health", "food", "exercise", "sleep", "insurance", "career"],
  reminder_channel: ["app", "telegram"],
  trade_type: ["options", "equity"],
  trade_outcome: ["profit", "loss"],
  trade_feeling: ["Jittery and Tensed", "Relaxed"],
  task_type: ["Personal", "Official"],
  task_category: ["Urgent", "Important", "Critical"],
  task_group: ["Operational", "Strategic", "Finance", "Certification"],
  task_status: ["Open", "Cancelled", "Completed", "Not_Needed"],
  task_frequency: ["daily", "weekly", "monthly", "yearly"],
};
const dropdownLabels: Record<string, string> = {
  role: "Role",
  coaching_tone: "Coaching tone",
  fasting_plan: "Fasting plan",
  sugar_context: "Sugar type",
  meal_type: "Meal type",
  physical_exercise_name: "Physical exercise item",
  mind_exercise_name: "Mind exercise item",
  spirit_exercise_name: "Spirit exercise item",
  sleep_name: "Sleep item",
  career_name: "Career item",
  bad_habit_name: "Bad habit item",
  idea_category: "Idea category",
  habit_dont: "Habit Tracker - DON'T",
  habit_do: "Habit Tracker - DO (\"Steps\" = step count)",
  expense_type: "Expense type",
  expense_category: "Expense category",
  expense_mode: "Expense mode",
  med_name: "Medicine",
  reminder_category: "Reminder category",
  reminder_channel: "Reminder channel",
  trade_type: "Trade type",
  trade_outcome: "Trade outcome",
  trade_feeling: "How I felt",
  task_type: "Task type",
  task_category: "Task category",
  task_group: "Task group",
  task_status: "Task status",
  task_frequency: "Task frequency",
};

type FastingCountdown = {
  userId: number;
  plan: string;
  timerType: "fasting" | "meal";
  mealType?: string | null;
  startAt: number;
  targetAt: number;
};

function numeric(form: FormData, key: string) {
  const value = form.get(key);
  if (value === null || value === "") return null;
  return Number(value);
}

function text(form: FormData, key: string) {
  const value = form.get(key);
  return value === null || value === "" ? null : String(value);
}

function setInputValue(form: HTMLFormElement, key: string, value: number | string | null) {
  const input = form.elements.namedItem(key);
  if (input instanceof HTMLInputElement && value !== null) {
    input.value = String(value);
  }
}

function setTextareaValue(form: HTMLFormElement, key: string, value: string) {
  const textarea = form.elements.namedItem(key);
  if (textarea instanceof HTMLTextAreaElement) {
    textarea.value = value;
  }
}

function setCheckboxValue(form: HTMLFormElement, key: string, checked: boolean) {
  const input = form.elements.namedItem(key);
  if (input instanceof HTMLInputElement) {
    input.checked = checked;
  }
}

function isoDate(offsetDays = 0) {
  const value = new Date();
  value.setDate(value.getDate() + offsetDays);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function currentTime() {
  return new Date().toTimeString().slice(0, 5);
}

function withDay(value: string | null | undefined): string {
  if (!value) return value ?? "-";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  const [, yearStr, monthStr, dayStr] = match;
  const date = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  if (Number.isNaN(date.getTime())) return value;
  const abbreviation = date.toLocaleDateString("en-US", { weekday: "short" });
  return `${value} (${abbreviation})`;
}

function parseUtcTimestamp(value: string) {
  return new Date(value.endsWith("Z") ? value : `${value}Z`);
}

function isToday(value: Date) {
  const now = new Date();
  return value.getFullYear() === now.getFullYear() && value.getMonth() === now.getMonth() && value.getDate() === now.getDate();
}

function timeValue(value?: string | null) {
  return value ? value.slice(0, 5) : null;
}

function hourFromTime(value?: string | null) {
  const normalized = timeValue(value) ?? currentTime();
  const hour = Number(normalized.split(":")[0]);
  return Number.isFinite(hour) ? hour : new Date().getHours();
}

function suggestedMealTypeForTime(value?: string | null) {
  const hour = hourFromTime(value);
  if (hour < 12) return "Breakfast";
  return hour < 17 ? "Lunch" : "Dinner";
}

const commonFoodMealTypes = ["Snack", "Drink"];

function allowedMealTypesForTime(value?: string | null) {
  return hourFromTime(value) < 12 ? ["Breakfast", ...commonFoodMealTypes] : ["Lunch", "Dinner", ...commonFoodMealTypes];
}

function mealTypeOptionsForTime(configuredOptions: string[], value?: string | null, current?: string | null) {
  const allowed = allowedMealTypesForTime(value);
  const options = configuredOptions.filter((item) => allowed.includes(item));
  for (const item of allowed) {
    if (!options.includes(item)) {
      options.push(item);
    }
  }
  return optionsWithCurrent(options, current);
}

function mealTimeValidationMessage(mealTime: string | null | undefined, mealType: string | null | undefined) {
  if (!mealType) return "Select a meal type.";
  const allowed = allowedMealTypesForTime(mealTime);
  if (allowed.includes(mealType)) return "";
  return hourFromTime(mealTime) < 12
    ? "AM food logs can only be saved as Breakfast, Snack, or Drink."
    : "PM food logs can only be saved as Lunch, Dinner, Snack, or Drink.";
}

function sameLocalDate(left: Date, right: Date) {
  return left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate();
}

function formatTimerEndTime(targetAt: number, now: number) {
  const target = new Date(targetAt);
  const today = new Date(now);
  const tomorrow = new Date(now);
  tomorrow.setDate(today.getDate() + 1);
  const time = target.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  if (sameLocalDate(target, today)) return `Ends today at ${time}`;
  if (sameLocalDate(target, tomorrow)) return `Ends tomorrow at ${time}`;
  return `Ends ${target.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} at ${time}`;
}

function fastingHours(plan?: string | null) {
  if (!plan) return 16;
  if (plan === "Full day") return 24;
  const match = plan.match(/^(\d+):/);
  return match ? Number(match[1]) : 16;
}

function mealGapHours(plan?: string | null) {
  if (plan === "18:6") return 3;
  if (plan === "16:8") return 4;
  return fastingHours(plan);
}

function timerDurationHoursForMeal(mealType: string | null | undefined, plan?: string | null) {
  if (!mealType || mealType === "Fasting" || mealType === "Drink") return null;
  if (mealType === "Dinner") return fastingHours(plan);
  return mealGapHours(plan);
}

function timerTypeForLatestMeal(latest: FoodLog, foods: FoodLog[]): FastingCountdown["timerType"] {
  if (latest.meal_type === "Dinner") return "fasting";
  const latestAt = localTimestamp(latest.entry_date, latest.meal_time);
  const latestDinner = foods
    .filter((row) => row.meal_type === "Dinner")
    .reduce<FoodLog | null>((current, row) => {
      const rowAt = localTimestamp(row.entry_date, row.meal_time);
      if (rowAt > latestAt) return current;
      if (!current) return row;
      return rowAt > localTimestamp(current.entry_date, current.meal_time) ? row : current;
    }, null);
  if (!latestDinner) return "meal";
  const latestDinnerAt = localTimestamp(latestDinner.entry_date, latestDinner.meal_time);
  return latest.entry_date === latestDinner.entry_date && latestAt > latestDinnerAt ? "fasting" : "meal";
}

function timerDurationHoursForLatestMeal(latest: FoodLog, foods: FoodLog[], plan?: string | null) {
  if (latest.meal_type === "Drink") return null;
  return timerTypeForLatestMeal(latest, foods) === "fasting" ? fastingHours(plan) : timerDurationHoursForMeal(latest.meal_type, plan);
}

function requiresPostMealWalk(mealType: string | null | undefined) {
  return mealType === "Breakfast" || mealType === "Lunch" || mealType === "Dinner";
}

function countsForFastingTimer(mealType: string | null | undefined) {
  return Boolean(mealType) && mealType !== "Fasting" && mealType !== "Drink";
}

function fastingTimerClearedKey(userId: number) {
  return `${legacyFastingTimerClearedKey}:${userId}`;
}

function removeLegacyFastingTimerStorage() {
  window.localStorage.removeItem(legacyFastingTimerStorageKey);
  window.localStorage.removeItem(legacyFastingTimerClearedKey);
}

function localTimestamp(entryDate: string | null, entryTime: string | null) {
  if (!entryDate) return Date.now();
  const time = entryTime || currentTime();
  const parsed = new Date(`${entryDate}T${time}`);
  return Number.isNaN(parsed.getTime()) ? Date.now() : parsed.getTime();
}

function fastingCountdownFromLatestMeal(foods: FoodLog[], plan: string, clearedAt: number, userId: number): FastingCountdown | null {
  const now = Date.now();
  const mealRows = foods.filter((row) => {
    if (!countsForFastingTimer(row.meal_type)) return false;
    return localTimestamp(row.entry_date, row.meal_time) <= now + 2 * 60 * 1000;
  });
  if (!mealRows.length) return null;
  const latest = mealRows.reduce((current, row) => {
    const rowTime = localTimestamp(row.entry_date, row.meal_time);
    const currentTimeValue = localTimestamp(current.entry_date, current.meal_time);
    return rowTime > currentTimeValue ? row : current;
  });
  const startAt = localTimestamp(latest.entry_date, latest.meal_time);
  const timerType = timerTypeForLatestMeal(latest, mealRows);
  const durationHours = timerDurationHoursForLatestMeal(latest, mealRows, plan);
  if (!durationHours) return null;
  const targetAt = startAt + durationHours * 60 * 60 * 1000;
  if (startAt <= clearedAt || targetAt <= Date.now() - expiredFastingPromptMs) return null;
  return { userId, plan, timerType, mealType: latest.meal_type, startAt, targetAt };
}

function enabledModules(user: UserProfile | null) {
  if (!user) return moduleOptions.map((item) => item.key);
  try {
    const parsed = JSON.parse(user.enabled_modules);
    return Array.isArray(parsed) ? parsed : moduleOptions.map((item) => item.key);
  } catch {
    return moduleOptions.map((item) => item.key);
  }
}

function dropdownValues(options: DropdownOption[], key: string) {
  const configured = options
    .filter((item) => item.dropdown_key === key)
    .sort((a, b) => a.sort_order - b.sort_order || a.label.localeCompare(b.label))
    .map((item) => item.value);
  return configured.length ? Array.from(new Set(configured)) : (defaultDropdownOptions[key] ?? []);
}

function optionsWithCurrent(options: string[], current?: string | null) {
  if (!current || options.includes(current)) return options;
  return [current, ...options];
}

function optionsWithRequired(options: string[], required: string) {
  return options.includes(required) ? options : [...options, required];
}

function dropdownGrouped(options: DropdownOption[]) {
  return Object.keys(dropdownLabels).map((key) => ({
    key,
    label: dropdownLabels[key],
    options: options
      .filter((item) => item.dropdown_key === key)
      .sort((a, b) => a.sort_order - b.sort_order || a.label.localeCompare(b.label)),
  }));
}

function isSessionError(error: unknown) {
  if (!(error instanceof Error)) return false;
  return ["Invalid or expired session", "Missing session token", "Session user not found"].some((message) => error.message.includes(message));
}

function sameFastingCountdown(left: FastingCountdown | null, right: FastingCountdown | null) {
  if (!left || !right) return left === right;
  return left.userId === right.userId && left.startAt === right.startAt && left.targetAt === right.targetAt && left.timerType === right.timerType;
}

export default function Home() {
  const [active, setActive] = useState("Dashboard");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [authMode, setAuthMode] = useState<"login" | "forgot" | "reset">("login");
  const [resetToken, setResetToken] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [checkins, setCheckins] = useState<DailyCheckIn[]>([]);
  const [dailyChecklist, setDailyChecklist] = useState<DailyChecklistItem[]>([]);
  const [health, setHealth] = useState<HealthMetric[]>([]);
  const [meds, setMeds] = useState<MedLog[]>([]);
  const [habits, setHabits] = useState<HabitLog[]>([]);
  const [foods, setFoods] = useState<FoodLog[]>([]);
  const [expenses, setExpenses] = useState<ExpenseLog[]>([]);
  const [tradeJournalEntries, setTradeJournalEntries] = useState<TradeJournalEntry[]>([]);
  const [tradeLessonsInsight, setTradeLessonsInsight] = useState<TradeLessonsInsight | null>(null);
  const [todoTasks, setTodoTasks] = useState<TodoTask[]>([]);
  const [recurringTasks, setRecurringTasks] = useState<RecurringTask[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [dropdownOptions, setDropdownOptions] = useState<DropdownOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fastingCountdown, setFastingCountdown] = useState<FastingCountdown | null>(null);
  const [restorableFastingCountdown, setRestorableFastingCountdown] = useState<FastingCountdown | null>(null);
  const [fastingTimerMode, setFastingTimerMode] = useState<"remaining" | "elapsed">("remaining");
  const [now, setNow] = useState(Date.now());

  const enabled = enabledModules(user);
  const tabsWithExtras = [
    ...baseTabs,
    ...(user?.email === CHALLENGE_TAB_EMAIL ? ["21 Day Challenge"] : []),
    ...(user?.role === "admin" ? ["Admin"] : []),
  ];
  const tabs = tabsWithExtras.filter((tab) => {
    const module = tabModule[tab];
    return !module || enabled.includes(module);
  });

  const habitsByCategory = useMemo(() => {
    return habits.reduce<Record<string, HabitLog[]>>((acc, item) => {
      acc[item.category] = [...(acc[item.category] ?? []), item];
      return acc;
    }, {});
  }, [habits]);

  function resetUserScopedState() {
    setDashboard(null);
    setCheckins([]);
    setDailyChecklist([]);
    setHealth([]);
    setMeds([]);
    setHabits([]);
    setFoods([]);
    setExpenses([]);
    setTradeJournalEntries([]);
    setTradeLessonsInsight(null);
    setTodoTasks([]);
    setRecurringTasks([]);
    setReminders([]);
    setReport(null);
    setAdminUsers([]);
    setFastingCountdown(null);
    setRestorableFastingCountdown(null);
    setFastingTimerMode("remaining");
  }

  async function loadAll(userOverride?: UserProfile, tokenOverride?: string) {
    const activeUser = userOverride ?? user;
    const activeToken = tokenOverride ?? token;
    if (!activeUser) return;
    setLoading(true);
    try {
      const currentUserId = activeUser.id;
      const [dash, checkinRows, checklistRows, healthRows, medRows, habitRows, foodRows, expenseRows, tradeJournalRows, todoRows, recurringRows, reminderRows, weeklyReport, userProfile, dropdownRows] = await Promise.all([
        apiGet<Dashboard>(userPath("/dashboard", currentUserId)),
        apiGet<DailyCheckIn[]>(userPath("/checkins", currentUserId)),
        apiGet<DailyChecklistItem[]>(userPath(`/daily-checklist?entry_date=${isoDate()}`, currentUserId)),
        apiGet<HealthMetric[]>(userPath("/health-metrics", currentUserId)),
        apiGet<MedLog[]>(userPath("/meds", currentUserId)),
        apiGet<HabitLog[]>(userPath("/habits", currentUserId)),
        apiGet<FoodLog[]>(userPath("/foods", currentUserId)),
        apiGet<ExpenseLog[]>(userPath("/expenses", currentUserId)),
        apiGet<TradeJournalEntry[]>(userPath("/trade-journal", currentUserId)),
        apiGet<TodoTask[]>(userPath("/todo-tasks", currentUserId)),
        apiGet<RecurringTask[]>(userPath("/recurring-tasks", currentUserId)),
        apiGet<Reminder[]>(userPath("/reminders", currentUserId)),
        apiGet<Report>(userPath("/reports/weekly", currentUserId)),
        apiGet<UserProfile>(`/users/${currentUserId}`),
        apiGet<DropdownOption[]>("/dropdown-options"),
      ]);
      setDashboard(dash);
      setCheckins(checkinRows);
      setDailyChecklist(checklistRows);
      setHealth(healthRows);
      setMeds(medRows);
      setHabits(habitRows);
      setFoods(foodRows);
      setExpenses(expenseRows);
      setTradeJournalEntries(tradeJournalRows);
      setTodoTasks(todoRows);
      setRecurringTasks(recurringRows);
      setReminders(reminderRows);
      setReport(weeklyReport);
      setUser(userProfile);
      setDropdownOptions(dropdownRows);
      if (userProfile.role === "admin" && activeToken) {
        try {
          setAdminUsers(await apiGetAuth<UserProfile[]>("/admin/users", activeToken));
        } catch (error) {
          if (isSessionError(error)) {
            expireSession();
            return;
          }
          throw error;
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const storedToken = window.localStorage.getItem("plos_token");
    const storedUser = window.localStorage.getItem("plos_user");
    if (!storedToken || !storedUser) {
      setLoading(false);
      return;
    }
    const parsedUser = JSON.parse(storedUser) as UserProfile;
    setToken(storedToken);
    setUser(parsedUser);
    loadAll(parsedUser, storedToken);
  }, []);

  useEffect(() => {
    removeLegacyFastingTimerStorage();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) return;
    if (!foods.length) {
      setFastingCountdown(null);
      setRestorableFastingCountdown(null);
      return;
    }
    const restorable = fastingCountdownFromLatestMeal(foods, user.fasting_plan ?? "16:8", 0, user.id);
    setRestorableFastingCountdown((current) => (sameFastingCountdown(current, restorable) ? current : restorable));
    const clearedAt = Number(window.localStorage.getItem(fastingTimerClearedKey(user.id)) ?? 0);
    const derived = fastingCountdownFromLatestMeal(foods, user.fasting_plan ?? "16:8", clearedAt, user.id);
    if (!derived) {
      setFastingCountdown(null);
      return;
    }
    setFastingCountdown((current) => (sameFastingCountdown(current, derived) ? current : derived));
  }, [foods, user?.id, user?.fasting_plan]);

  function startFastingCountdown(entryDate: string | null, entryTime: string | null, mealType: string | null) {
    if (!user) return;
    const plan = user?.fasting_plan ?? "16:8";
    const durationHours = timerDurationHoursForMeal(mealType, plan);
    if (!durationHours) return;
    const startAt = localTimestamp(entryDate, entryTime);
    const timerType: FastingCountdown["timerType"] = mealType === "Dinner" ? "fasting" : "meal";
    const nextCountdown: FastingCountdown = {
      userId: user.id,
      plan,
      timerType,
      mealType,
      startAt,
      targetAt: startAt + durationHours * 60 * 60 * 1000,
    };
    setFastingCountdown(nextCountdown);
    setRestorableFastingCountdown(nextCountdown);
    setFastingTimerMode("remaining");
    window.localStorage.removeItem(fastingTimerClearedKey(user.id));
  }

  function clearFastingCountdown() {
    if (fastingCountdown) {
      setRestorableFastingCountdown(fastingCountdown);
    }
    setFastingCountdown(null);
    if (user) {
      window.localStorage.setItem(fastingTimerClearedKey(user.id), String(Date.now()));
    }
    removeLegacyFastingTimerStorage();
  }

  function restoreFastingCountdown() {
    if (!user || !restorableFastingCountdown) return;
    setFastingCountdown(restorableFastingCountdown);
    setFastingTimerMode("remaining");
    window.localStorage.removeItem(fastingTimerClearedKey(user.id));
  }

  async function save(path: string, payload: unknown, form: HTMLFormElement, itemId?: number) {
    setSaving(true);
    try {
      const requestPath = itemId ? `${path}/${itemId}` : path;
      if (itemId) {
        await apiPatch(userPath(requestPath, user?.id ?? 1), payload);
      } else {
        await apiPost(userPath(requestPath, user?.id ?? 1), payload);
      }
      form.reset();
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function deleteEntry(path: string, itemId: number, confirmMessage: string) {
    if (!window.confirm(confirmMessage)) return false;
    setSaving(true);
    try {
      await apiDelete(userPath(`${path}/${itemId}`, user?.id ?? 1));
      await loadAll();
      return true;
    } finally {
      setSaving(false);
    }
  }

  async function submitJournal(event: FormEvent<HTMLFormElement>, checkinId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await save("/checkins", {
      entry_date: text(form, "entry_date"),
      feeling: text(form, "feeling"),
      mood: numeric(form, "mood"),
      energy: numeric(form, "energy"),
      stress: numeric(form, "stress"),
      day_rating: numeric(form, "day_rating"),
      gratitude: text(form, "gratitude"),
      journal_notes: text(form, "journal_notes"),
      notes: text(form, "notes"),
    }, event.currentTarget, checkinId);
  }

  async function deleteJournal(checkinId: number) {
    return deleteEntry("/checkins", checkinId, "Delete this journal entry?");
  }

  async function submitHealthMetric(event: FormEvent<HTMLFormElement>, metricId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await save("/health-metrics", {
      entry_date: text(form, "entry_date"),
      measurement_time: text(form, "measurement_time"),
      weight_kg: numeric(form, "weight_kg"),
      systolic_bp: numeric(form, "systolic_bp"),
      diastolic_bp: numeric(form, "diastolic_bp"),
      blood_sugar: numeric(form, "blood_sugar"),
      sugar_context: text(form, "sugar_context"),
      body_fat_percent: numeric(form, "body_fat_percent"),
      muscle_percent: numeric(form, "muscle_percent"),
      visceral_fat: numeric(form, "visceral_fat"),
      body_age: numeric(form, "body_age"),
      bmr: numeric(form, "bmr"),
      bmi: numeric(form, "bmi"),
      shite_count: numeric(form, "shite_count"),
      notes: text(form, "notes"),
    }, event.currentTarget, metricId);
  }

  async function deleteHealthMetric(metricId: number) {
    return deleteEntry("/health-metrics", metricId, "Delete this health log?");
  }

  async function submitMed(event: FormEvent<HTMLFormElement>, medId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await save("/meds", {
      med_date: text(form, "med_date"),
      med_time: text(form, "med_time"),
      med_name: text(form, "med_name"),
      notes: text(form, "notes"),
    }, event.currentTarget, medId);
  }

  async function deleteMed(medId: number) {
    return deleteEntry("/meds", medId, "Delete this meds log?");
  }

  async function submitHabit(event: FormEvent<HTMLFormElement>, categoryOverride?: string, habitId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const completedValue = text(form, "completed");
    const category = categoryOverride ?? text(form, "category");
    const name = text(form, "name");
    const isDailySteps = category === "exercise" && name === dailyStepsName;
    await save("/habits", {
      entry_date: text(form, "entry_date"),
      habit_time: text(form, "habit_time"),
      category,
      name,
      value: numeric(form, "value"),
      unit: isDailySteps ? "steps" : text(form, "unit"),
      target: numeric(form, "target") ?? (isDailySteps ? dailyStepsTarget : null),
      completed: completedValue === "on" || completedValue === "true",
      notes: text(form, "notes"),
    }, event.currentTarget, habitId);
  }

  async function deleteHabit(habitId: number) {
    return deleteEntry("/habits", habitId, "Delete this log?");
  }

  async function submitExpense(event: FormEvent<HTMLFormElement>, expenseId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await save("/expenses", {
      expense_date: text(form, "expense_date"),
      expense_time: text(form, "expense_time"),
      expense: text(form, "expense"),
      expense_type: text(form, "expense_type"),
      expense_category: text(form, "expense_category"),
      expense_mode: text(form, "expense_mode"),
      cost: numeric(form, "cost") ?? 0,
      notes: text(form, "notes"),
    }, event.currentTarget, expenseId);
  }

  async function deleteExpense(expenseId: number) {
    return deleteEntry("/expenses", expenseId, "Delete this expense?");
  }

  async function submitTradeJournal(event: FormEvent<HTMLFormElement>, entryId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await save("/trade-journal", {
      entry_date: text(form, "entry_date"),
      trade_type: text(form, "trade_type"),
      outcome: text(form, "outcome"),
      amount: numeric(form, "amount") ?? 0,
      how_i_felt: text(form, "how_i_felt"),
      what_happened: text(form, "what_happened"),
      lessons_learnt: text(form, "lessons_learnt"),
      comments: text(form, "comments"),
    }, event.currentTarget, entryId);
  }

  async function deleteTradeJournal(entryId: number) {
    return deleteEntry("/trade-journal", entryId, "Delete this trade journal entry?");
  }

  async function fetchTradeLessonsInsight() {
    if (!user) return;
    const insight = await apiGet<TradeLessonsInsight>(userPath("/trade-journal/insights", user.id));
    setTradeLessonsInsight(insight);
  }

  async function submitTodoTask(event: FormEvent<HTMLFormElement>, taskId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await save("/todo-tasks", {
      parent_task_id: numeric(form, "parent_task_id"),
      task: text(form, "task") ?? "",
      task_start: text(form, "task_start"),
      task_due: text(form, "task_due"),
      task_type: text(form, "task_type"),
      task_category: text(form, "task_category"),
      task_group: text(form, "task_group"),
      task_status: text(form, "task_status") ?? "Open",
      task_comments: text(form, "task_comments"),
    }, event.currentTarget, taskId);
  }

  async function deleteTodoTask(taskId: number) {
    return deleteEntry("/todo-tasks", taskId, "Delete this task?");
  }

  async function completeTodoTask(task: TodoTask) {
    setSaving(true);
    try {
      await apiPatch(userPath(`/todo-tasks/${task.id}`, user?.id ?? 1), {
        parent_task_id: task.parent_task_id,
        recurring_task_id: task.recurring_task_id,
        task: task.task,
        task_start: task.task_start,
        task_due: task.task_due,
        task_type: task.task_type,
        task_category: task.task_category,
        task_group: task.task_group,
        task_status: "Completed",
        task_comments: task.task_comments,
      });
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function followUpTodoTask(task: TodoTask) {
    setSaving(true);
    try {
      await apiPost(userPath(`/todo-tasks/${task.id}/follow-up?follow_up_date=${isoDate()}`, user?.id ?? 1), {});
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function submitRecurringTask(event: FormEvent<HTMLFormElement>, taskId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await save("/recurring-tasks", {
      task: text(form, "task") ?? "",
      task_type: text(form, "task_type"),
      task_category: text(form, "task_category"),
      task_group: text(form, "task_group"),
      task_status: text(form, "task_status") ?? "Open",
      task_comments: text(form, "task_comments"),
      frequency: text(form, "frequency") ?? "daily",
      day_of_week: text(form, "day_of_week"),
      day_of_month: numeric(form, "day_of_month"),
      month_of_year: numeric(form, "month_of_year"),
    }, event.currentTarget, taskId);
  }

  async function deleteRecurringTask(taskId: number) {
    return deleteEntry("/recurring-tasks", taskId, "Delete this recurring task? Already-generated tasks will not be removed.");
  }

  async function submitFood(event: FormEvent<HTMLFormElement>, foodId?: number) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      entry_date: text(form, "entry_date"),
      meal_time: text(form, "meal_time"),
      meal_type: text(form, "meal_type"),
      food_item: text(form, "food_item") ?? "",
      post_meal_walk_meters: numeric(form, "post_meal_walk_meters"),
      calories: numeric(form, "calories"),
      quality_score: numeric(form, "quality_score"),
      processed: form.get("processed") === "on",
      direct_sugar: form.get("direct_sugar") === "on",
      refined: form.get("refined") === "on",
      notes: text(form, "notes"),
    };
    const mealType = text(form, "meal_type");
    const entryDate = text(form, "entry_date");
    const entryTime = text(form, "meal_time");
    setSaving(true);
    try {
      if (foodId) {
        try {
          await apiPatch(userPath(`/foods/${foodId}`, user?.id ?? 1), payload);
        } catch (error) {
          if (error instanceof Error && error.message.includes("Food log not found")) {
            await loadAll();
            return;
          }
          throw error;
        }
      } else {
        await apiPost(userPath("/foods", user?.id ?? 1), payload);
      }
      formElement.reset();
      await loadAll();
      if (mealType) {
        startFastingCountdown(entryDate, entryTime, mealType);
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteFood(foodId: number) {
    if (!window.confirm("Delete this food log?")) return false;
    setSaving(true);
    try {
      await apiDelete(userPath(`/foods/${foodId}`, user?.id ?? 1));
      await loadAll();
      return true;
    } finally {
      setSaving(false);
    }
  }

  async function submitReminder(event: FormEvent<HTMLFormElement>, reminderId?: number) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await save("/reminders", {
      title: text(form, "title"),
      category: text(form, "category"),
      due_date: text(form, "due_date"),
      cadence: text(form, "cadence"),
      channel: text(form, "channel") ?? "app",
      completed: form.get("completed") === "on",
      notes: text(form, "notes"),
    }, event.currentTarget, reminderId);
  }

  async function deleteReminder(reminderId: number) {
    return deleteEntry("/reminders", reminderId, "Delete this reminder?");
  }

  async function submitProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      if (!token || !user) return;
      await apiPatchAuth<UserProfile>(`/users/${user.id}`, {
        name: text(form, "name"),
        email: text(form, "email"),
        current_weight_kg: numeric(form, "current_weight_kg"),
        daily_calorie_target: numeric(form, "daily_calorie_target") ?? 1800,
        bp_medication: text(form, "bp_medication"),
        coaching_tone: text(form, "coaching_tone"),
        fasting_plan: text(form, "fasting_plan"),
        enabled_modules: JSON.stringify(form.getAll("enabled_modules").map(String)),
        notes: text(form, "notes"),
      }, token);
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function toggleDailyChecklistItem(item: DailyChecklistItem, completed: boolean) {
    if (!user) return;
    const updated = await apiPatch<DailyChecklistItem>(
      userPath(`/daily-checklist/${item.item_key}?entry_date=${item.entry_date}`, user.id),
      { completed },
    );
    setDailyChecklist((rows) => rows.map((row) => (row.id === updated.id ? updated : row)));
  }

  async function submitChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      const updated = await apiPostAuth<UserProfile>("/auth/change-password", {
        current_password: text(form, "current_password"),
        new_password: text(form, "new_password"),
      }, token);
      setUser(updated);
      window.localStorage.setItem("plos_user", JSON.stringify(updated));
      event.currentTarget.reset();
      await loadAll(updated, token);
    } finally {
      setSaving(false);
    }
  }

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setAuthMessage("");
    try {
      const response = await apiPost<LoginResponse>("/auth/login", {
        email: text(form, "email"),
        password: text(form, "password"),
      });
      resetUserScopedState();
      removeLegacyFastingTimerStorage();
      setToken(response.token);
      setUser(response.user);
      window.localStorage.setItem("plos_token", response.token);
      window.localStorage.setItem("plos_user", JSON.stringify(response.user));
      await loadAll(response.user, response.token);
    } catch {
      setAuthMessage("Invalid email or password.");
    } finally {
      setSaving(false);
    }
  }

  function logout() {
    window.localStorage.removeItem("plos_token");
    window.localStorage.removeItem("plos_user");
    setToken(null);
    setUser(null);
    resetUserScopedState();
    removeLegacyFastingTimerStorage();
    setActive("Dashboard");
  }

  function expireSession() {
    logout();
    setAuthMode("login");
    setAuthMessage("Your admin session expired. Log in again, then retry the dropdown change.");
  }

  async function submitForgot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      const response = await apiPost<{ message: string; reset_token: string | null }>("/auth/forgot-password", {
        email: text(form, "email"),
      });
      setResetToken(response.reset_token ?? "");
      setAuthMessage(response.reset_token ? `Reset token: ${response.reset_token}` : response.message);
      setAuthMode("reset");
    } finally {
      setSaving(false);
    }
  }

  async function submitReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    try {
      await apiPost("/auth/reset-password", {
        token: text(form, "token"),
        new_password: text(form, "new_password"),
      });
      setAuthMessage("Password reset. Log in with the new password.");
      setAuthMode("login");
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return <AuthView mode={authMode} setMode={setAuthMode} resetToken={resetToken} message={authMessage} saving={saving} submitLogin={submitLogin} submitForgot={submitForgot} submitReset={submitReset} />;
  }

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <div className="eyebrow">Personal Life Operating System</div>
          <h1>{active === "Dashboard" ? "North Star Dashboard" : active}</h1>
          <p className="muted">
            Manual Phase 1 app for {user?.name ?? "the default user"}.
            {user ? ` Current baseline: ${user.current_weight_kg} kg.` : ""}
          </p>
          <p className="muted">Logs can be entered for today or up to 2 days back.</p>
        </div>
        <div className="actions">
          <button className="button secondary" onClick={() => loadAll()} disabled={loading}>Refresh</button>
          <button className="button secondary" onClick={logout}>Logout</button>
        </div>
      </header>

      {fastingCountdown && (
        <GlobalFastingTimer
          countdown={fastingCountdown}
          mode={fastingTimerMode}
          now={now}
          flipMode={() => setFastingTimerMode(fastingTimerMode === "remaining" ? "elapsed" : "remaining")}
          clearCountdown={clearFastingCountdown}
        />
      )}

      {!fastingCountdown && restorableFastingCountdown && (
        <FastingTimerRestore countdown={restorableFastingCountdown} now={now} restoreCountdown={restoreFastingCountdown} />
      )}

      <nav className="tabs">
        {tabs.map((tab) => (
          <button className={`tab ${active === tab ? "active" : ""}`} key={tab} onClick={() => setActive(tab)}>
            {tab}
          </button>
        ))}
      </nav>

      {active === "Dashboard" && dashboard && <DashboardView dashboard={dashboard} report={report} checklist={dailyChecklist} toggleChecklistItem={toggleDailyChecklistItem} />}
      {active === "Profile" && user && <ProfileView user={user} dropdownOptions={dropdownOptions} saving={saving} submitProfile={submitProfile} submitChangePassword={submitChangePassword} />}
      {active === "Journal" && <JournalView checkins={checkins} saving={saving} submitJournal={submitJournal} deleteJournal={deleteJournal} />}
      {active === "Health" && <HealthView health={health} dropdownOptions={dropdownOptions} saving={saving} submitHealthMetric={submitHealthMetric} deleteHealthMetric={deleteHealthMetric} />}
      {active === "Meds" && <MedsView meds={meds} dropdownOptions={dropdownOptions} saving={saving} submitMed={submitMed} deleteMed={deleteMed} />}
      {active === "B12 & D3" && <SupplementsView userId={user.id} reload={() => loadAll()} />}
      {active === "Food" && <FoodView foods={foods} dropdownOptions={dropdownOptions} fastingPlan={user.fasting_plan ?? "16:8"} calorieTarget={user.daily_calorie_target ?? 1800} saving={saving} submitFood={submitFood} deleteFood={deleteFood} />}
      {active === "Exercise" && <ExerciseView rows={[...(habitsByCategory.exercise ?? []), ...(habitsByCategory.mind ?? [])]} dropdownOptions={dropdownOptions} saving={saving} submitHabit={submitHabit} deleteHabit={deleteHabit} />}
      {active === "Sleep" && <HabitView title="Sleep" category="sleep" rows={habitsByCategory.sleep ?? []} saving={saving} submitHabit={submitHabit} deleteHabit={deleteHabit} presets={dropdownValues(dropdownOptions, "sleep_name")} />}
      {active === "Career" && <HabitView title="Career & Growth" category="career" rows={[...(habitsByCategory.career ?? []), ...(habitsByCategory.growth ?? [])]} saving={saving} submitHabit={submitHabit} deleteHabit={deleteHabit} presets={dropdownValues(dropdownOptions, "career_name")} />}
      {active === "Habit Tracker" && <HabitTrackerView userId={user.id} dropdownOptions={dropdownOptions} />}
      {active === "Expense Tracker" && <ExpenseTrackerView expenses={expenses} dropdownOptions={dropdownOptions} saving={saving} submitExpense={submitExpense} deleteExpense={deleteExpense} />}
      {active === "T-Journal" && <TradeJournalView entries={tradeJournalEntries} insight={tradeLessonsInsight} dropdownOptions={dropdownOptions} saving={saving} submitTradeJournal={submitTradeJournal} deleteTradeJournal={deleteTradeJournal} fetchTradeLessonsInsight={fetchTradeLessonsInsight} />}
      {active === "To-Do" && <TodoView tasks={todoTasks} recurringTasks={recurringTasks} dropdownOptions={dropdownOptions} saving={saving} submitTodoTask={submitTodoTask} deleteTodoTask={deleteTodoTask} completeTodoTask={completeTodoTask} followUpTodoTask={followUpTodoTask} submitRecurringTask={submitRecurringTask} deleteRecurringTask={deleteRecurringTask} />}
      {active === "Ideas" && <IdeasView userId={user.id} dropdownOptions={dropdownOptions} />}
      {active === "Gym Attendance" && <GymAttendanceView userId={GYM_ATTENDANCE_SHARED_EMAILS.includes(user.email ?? "") ? GYM_ATTENDANCE_OWNER_USER_ID : user.id} />}
      {active === "Reminders" && <ReminderView reminders={reminders} dropdownOptions={dropdownOptions} saving={saving} submitReminder={submitReminder} deleteReminder={deleteReminder} />}
      {active === "Reports" && report && <ReportView report={report} userId={user.id} setReport={setReport} />}
      {active === "21 Day Challenge" && user.email === CHALLENGE_TAB_EMAIL && report && <ChallengeView report={report} userId={user.id} setReport={setReport} />}
      {active === "Admin" && user.role === "admin" && token && <AdminView users={adminUsers} dropdownOptions={dropdownOptions} token={token} saving={saving} setSaving={setSaving} reload={() => loadAll()} setDropdownOptions={setDropdownOptions} onAuthExpired={expireSession} />}
    </main>
  );
}

function AuthView({ mode, setMode, resetToken, message, saving, submitLogin, submitForgot, submitReset }: {
  mode: "login" | "forgot" | "reset";
  setMode: (mode: "login" | "forgot" | "reset") => void;
  resetToken: string;
  message: string;
  saving: boolean;
  submitLogin: (event: FormEvent<HTMLFormElement>) => void;
  submitForgot: (event: FormEvent<HTMLFormElement>) => void;
  submitReset: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <main className="page">
      <header className="topbar">
        <div>
          <div className="eyebrow">Personal Life Operating System</div>
          <h1>Login</h1>
        </div>
      </header>
      <section className="panel">
        {mode === "login" && (
          <form onSubmit={submitLogin}>
            <div className="form-grid">
              <label>Email<input name="email" type="email" autoComplete="username" required /></label>
              <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
            </div>
            {message && <p className="danger">{message}</p>}
            <div className="actions">
              <button className="button" disabled={saving}>Login</button>
              <button className="button secondary" type="button" onClick={() => setMode("forgot")}>Forgot Password</button>
            </div>
          </form>
        )}
        {mode === "forgot" && (
          <form onSubmit={submitForgot}>
            <label>Email<input name="email" type="email" required /></label>
            <div className="actions">
              <button className="button" disabled={saving}>Generate Reset Token</button>
              <button className="button secondary" type="button" onClick={() => setMode("login")}>Back</button>
            </div>
          </form>
        )}
        {mode === "reset" && (
          <form onSubmit={submitReset}>
            {message && <p className="muted">{message}</p>}
            <div className="form-grid">
              <label>Reset token<input name="token" defaultValue={resetToken} required /></label>
              <label>New password<input name="new_password" type="password" minLength={8} required /></label>
            </div>
            <div className="actions">
              <button className="button" disabled={saving}>Reset Password</button>
              <button className="button secondary" type="button" onClick={() => setMode("login")}>Back</button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}

function ProfileView({ user, dropdownOptions, saving, submitProfile, submitChangePassword }: { user: UserProfile; dropdownOptions: DropdownOption[]; saving: boolean; submitProfile: (event: FormEvent<HTMLFormElement>) => void; submitChangePassword: (event: FormEvent<HTMLFormElement>) => void }) {
  const enabled = enabledModules(user);
  const coachingToneOptions = dropdownValues(dropdownOptions, "coaching_tone");
  const fastingPlanOptions = dropdownValues(dropdownOptions, "fasting_plan");
  return (
    <div className="grid two">
      <Panel title="User Details">
        <div className="score-list section">
          <div className="score-row"><span>User ID</span><strong>{user.id}</strong></div>
          <div className="score-row"><span>Name</span><strong>{user.name}</strong></div>
          <div className="score-row"><span>Email</span><strong>{user.email}</strong></div>
          <div className="score-row"><span>Role</span><strong>{user.role}</strong></div>
          <div className="score-row"><span>Password change required</span><strong>{user.must_change_password ? "yes" : "no"}</strong></div>
          <div className="score-row"><span>Current weight</span><strong>{user.current_weight_kg} kg</strong></div>
          <div className="score-row"><span>Daily calorie target</span><strong>{user.daily_calorie_target ?? 1800} cal</strong></div>
          <div className="score-row"><span>BP medication</span><strong>{user.bp_medication}</strong></div>
          <div className="score-row"><span>Coaching tone</span><strong>{user.coaching_tone}</strong></div>
          <div className="score-row"><span>Fasting plan</span><strong>{user.fasting_plan}</strong></div>
        </div>
      </Panel>
      <Panel title="Edit User">
        <form className="section" onSubmit={submitProfile}>
          <div className="form-grid">
            <label>Name<input name="name" defaultValue={user.name} required /></label>
            <label>Email<input name="email" type="email" defaultValue={user.email ?? ""} required /></label>
            <label>Current weight kg<input name="current_weight_kg" type="number" step="0.1" defaultValue={user.current_weight_kg} required /></label>
            <label>Daily calorie target<input name="daily_calorie_target" type="number" step="1" defaultValue={user.daily_calorie_target ?? 1800} required /></label>
            <label>BP medication<input name="bp_medication" defaultValue={user.bp_medication} /></label>
            <label>Coaching tone<select name="coaching_tone" defaultValue={user.coaching_tone}>{coachingToneOptions.map((item) => <option key={item} value={item}>{item.replace("_", " ")}</option>)}</select></label>
            <label>Fasting plan<select name="fasting_plan" defaultValue={user.fasting_plan}>{fastingPlanOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <div className="section">
            <h3>Enabled Log Screens</h3>
            <div className="form-grid section">
              {moduleOptions.map((module) => (
                <label key={module.key}>
                  <span>
                    <input
                      name="enabled_modules"
                      type="checkbox"
                      value={module.key}
                      defaultChecked={enabled.includes(module.key)}
                    />{" "}
                    {module.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
          <label>Notes<textarea name="notes" defaultValue={user.notes ?? ""} /></label>
          <button className="button" disabled={saving}>Save User Details</button>
        </form>
      </Panel>
      <Panel title="Change Password">
        <form className="section" onSubmit={submitChangePassword}>
          <div className="form-grid">
            <label>Current password<input name="current_password" type="password" required /></label>
            <label>New password<input name="new_password" type="password" minLength={8} required /></label>
          </div>
          <button className="button" disabled={saving}>Change Password</button>
        </form>
      </Panel>
    </div>
  );
}

function DashboardView({ dashboard, report, checklist, toggleChecklistItem }: { dashboard: Dashboard; report: Report | null; checklist: DailyChecklistItem[]; toggleChecklistItem: (item: DailyChecklistItem, completed: boolean) => void }) {
  const completedItems = checklist.filter((item) => item.completed).length;
  return (
    <div className="stack">
      <AIAssessment dashboard={dashboard} report={report} />
      <Panel title="Today Logging Checklist">
        <div className="section">
          <div className="score-row"><span>{withDay(isoDate())}</span><strong>{completedItems}/{checklist.length} done</strong></div>
          <div className="checklist-grid section">
            {checklist.map((item) => (
              <label className="checklist-item" key={item.id}>
                <input type="checkbox" checked={item.completed} onChange={(event) => toggleChecklistItem(item, event.currentTarget.checked)} />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      </Panel>
    </div>
  );
}

function AIAssessment({ dashboard, report }: { dashboard: Dashboard; report: Report | null }) {
  const days = recentAssessmentDays(report);
  const assessment = buildAIAssessment(dashboard, days);

  return (
    <section className="ai-assessment">
      <div className="assessment-copy">
        <div className="eyebrow">AI Assessment</div>
        <h2>{assessment.headline}</h2>
        <p>{assessment.body}</p>
        <div className="assessment-meta">
          {assessment.meta.map((item) => <span key={item}>{item}</span>)}
        </div>
      </div>
    </section>
  );
}

function JournalView({ checkins, saving, submitJournal, deleteJournal }: { checkins: DailyCheckIn[]; saving: boolean; submitJournal: (event: FormEvent<HTMLFormElement>, checkinId?: number) => Promise<void>; deleteJournal: (checkinId: number) => Promise<boolean> }) {
  const [editingCheckin, setEditingCheckin] = useState<DailyCheckIn | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submitJournal(event, editingCheckin?.id);
    setEditingCheckin(null);
  }

  async function handleDelete(row: DailyCheckIn) {
    const deleted = await deleteJournal(row.id);
    if (deleted && editingCheckin?.id === row.id) {
      setEditingCheckin(null);
    }
  }

  return (
    <div className="grid two">
      <Panel title={editingCheckin ? "Edit Journal Entry" : "Journal Entry"}>
        <form className="section" key={editingCheckin?.id ?? "new-journal"} onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>Entry date<input name="entry_date" type="date" defaultValue={editingCheckin?.entry_date ?? isoDate()} min={editingCheckin ? undefined : isoDate(-2)} max={isoDate()} required /></label>
            <label>How I feel<input name="feeling" maxLength={120} defaultValue={editingCheckin?.feeling ?? ""} /></label>
            <label>Mood<input name="mood" type="number" min="1" max="10" defaultValue={editingCheckin?.mood ?? ""} /></label>
            <label>Energy<input name="energy" type="number" min="1" max="10" defaultValue={editingCheckin?.energy ?? ""} /></label>
            <label>Stress<input name="stress" type="number" min="1" max="10" defaultValue={editingCheckin?.stress ?? ""} /></label>
            <label>Day rating<input name="day_rating" type="number" min="1" max="10" defaultValue={editingCheckin?.day_rating ?? ""} /></label>
          </div>
          <label>Gratitude<textarea name="gratitude" defaultValue={editingCheckin?.gratitude ?? ""} /></label>
          <label>Journal notes<textarea className="journal-textarea" name="journal_notes" defaultValue={editingCheckin?.journal_notes ?? ""} /></label>
          <label>Notes<textarea name="notes" defaultValue={editingCheckin?.notes ?? ""} /></label>
          <div className="actions">
            <button className="button" disabled={saving}>{editingCheckin ? "Update Journal" : "Save Journal"}</button>
            {editingCheckin && <button className="button secondary" type="button" disabled={saving} onClick={() => setEditingCheckin(null)}>Cancel Edit</button>}
          </div>
        </form>
      </Panel>
      <Panel title="Recent Journal Entries">
        <TodaySplitTable
          rows={checkins}
          getDate={(row) => row.entry_date}
          renderTable={(rows) => <JournalTable rows={rows} editRow={setEditingCheckin} deleteRow={handleDelete} />}
        />
      </Panel>
    </div>
  );
}

function HealthView({ health, dropdownOptions, saving, submitHealthMetric, deleteHealthMetric }: { health: HealthMetric[]; dropdownOptions: DropdownOption[]; saving: boolean; submitHealthMetric: (event: FormEvent<HTMLFormElement>, metricId?: number) => Promise<void>; deleteHealthMetric: (metricId: number) => Promise<boolean> }) {
  const [editingHealth, setEditingHealth] = useState<HealthMetric | null>(null);
  const sugarContextOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "sugar_context"), editingHealth?.sugar_context);

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    await submitHealthMetric(event, editingHealth?.id);
    setEditingHealth(null);
  }

  async function handleDelete(row: HealthMetric) {
    const deleted = await deleteHealthMetric(row.id);
    if (deleted && editingHealth?.id === row.id) {
      setEditingHealth(null);
    }
  }

  return (
    <div className="grid two">
      <Panel title="BP Check-in">
        <form className="section" onSubmit={submitHealthMetric}>
          <div className="form-grid">
            <label>Entry date<input name="entry_date" type="date" defaultValue={isoDate()} min={isoDate(-2)} max={isoDate()} required /></label>
            <label>Time<input name="measurement_time" type="time" defaultValue={currentTime()} required /></label>
            <label>Systolic BP<input name="systolic_bp" type="number" /></label>
            <label>Diastolic BP<input name="diastolic_bp" type="number" /></label>
          </div>
          <label>Notes<textarea name="notes" /></label>
          <button className="button" disabled={saving}>Save BP</button>
        </form>
      </Panel>
      <Panel title="Sugar Check-in">
        <form className="section" onSubmit={submitHealthMetric}>
          <div className="form-grid">
            <label>Entry date<input name="entry_date" type="date" defaultValue={isoDate()} min={isoDate(-2)} max={isoDate()} required /></label>
            <label>Time<input name="measurement_time" type="time" defaultValue={currentTime()} required /></label>
            <label>Type<select name="sugar_context" defaultValue="Fasting">{sugarContextOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Blood sugar<input name="blood_sugar" type="number" step="0.1" /></label>
          </div>
          <label>Notes<textarea name="notes" /></label>
          <button className="button" disabled={saving}>Save Sugar</button>
        </form>
      </Panel>
      <Panel title="Body Metrics">
        <form className="section" onSubmit={submitHealthMetric}>
          <div className="form-grid">
            <label>Entry date<input name="entry_date" type="date" defaultValue={isoDate()} min={isoDate(-2)} max={isoDate()} required /></label>
            <label>Time<input name="measurement_time" type="time" defaultValue={currentTime()} /></label>
            <label>Weight kg<input name="weight_kg" type="number" step="0.1" /></label>
            <label>BMI<input name="bmi" type="number" step="0.1" /></label>
            <label>Body fat %<input name="body_fat_percent" type="number" step="0.1" /></label>
            <label>Muscle %<input name="muscle_percent" type="number" step="0.1" /></label>
            <label>Visceral fat<input name="visceral_fat" type="number" step="0.1" /></label>
            <label>Body age<input name="body_age" type="number" step="0.1" /></label>
            <label>BMR/RMR<input name="bmr" type="number" step="0.1" /></label>
          </div>
          <label>Notes<textarea name="notes" /></label>
          <button className="button" disabled={saving}>Save Body Metrics</button>
        </form>
      </Panel>
      <Panel title="Shite">
        <form className="section" onSubmit={submitHealthMetric}>
          <div className="form-grid">
            <label>Entry date<input name="entry_date" type="date" defaultValue={isoDate()} min={isoDate(-2)} max={isoDate()} required /></label>
            <label>Count<input name="shite_count" type="number" min="0" step="1" required /></label>
          </div>
          <label>Notes<textarea name="notes" /></label>
          <button className="button" disabled={saving}>Save Shite</button>
        </form>
      </Panel>
      {editingHealth && (
        <Panel title="Edit Health Log">
          <form className="section" key={editingHealth.id} onSubmit={handleEditSubmit}>
            <div className="form-grid">
              <label>Entry date<input name="entry_date" type="date" defaultValue={editingHealth.entry_date} max={isoDate()} required /></label>
              <label>Time<input name="measurement_time" type="time" defaultValue={timeValue(editingHealth.measurement_time) ?? ""} /></label>
              <label>Weight kg<input name="weight_kg" type="number" step="0.1" defaultValue={editingHealth.weight_kg ?? ""} /></label>
              <label>BMI<input name="bmi" type="number" step="0.1" defaultValue={editingHealth.bmi ?? ""} /></label>
              <label>Systolic BP<input name="systolic_bp" type="number" defaultValue={editingHealth.systolic_bp ?? ""} /></label>
              <label>Diastolic BP<input name="diastolic_bp" type="number" defaultValue={editingHealth.diastolic_bp ?? ""} /></label>
              <label>Type<select name="sugar_context" defaultValue={editingHealth.sugar_context ?? ""}><option value="">-</option>{sugarContextOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Blood sugar<input name="blood_sugar" type="number" step="0.1" defaultValue={editingHealth.blood_sugar ?? ""} /></label>
              <label>Body fat %<input name="body_fat_percent" type="number" step="0.1" defaultValue={editingHealth.body_fat_percent ?? ""} /></label>
              <label>Muscle %<input name="muscle_percent" type="number" step="0.1" defaultValue={editingHealth.muscle_percent ?? ""} /></label>
              <label>Visceral fat<input name="visceral_fat" type="number" step="0.1" defaultValue={editingHealth.visceral_fat ?? ""} /></label>
              <label>Body age<input name="body_age" type="number" step="0.1" defaultValue={editingHealth.body_age ?? ""} /></label>
              <label>BMR/RMR<input name="bmr" type="number" step="0.1" defaultValue={editingHealth.bmr ?? ""} /></label>
              <label>Shite count<input name="shite_count" type="number" min="0" step="1" defaultValue={editingHealth.shite_count ?? ""} /></label>
            </div>
            <label>Notes<textarea name="notes" defaultValue={editingHealth.notes ?? ""} /></label>
            <div className="actions">
              <button className="button" disabled={saving}>Update Health</button>
              <button className="button secondary" type="button" disabled={saving} onClick={() => setEditingHealth(null)}>Cancel Edit</button>
            </div>
          </form>
        </Panel>
      )}
      <Panel title="Recent Health Logs">
        <TodaySplitTable
          rows={health}
          getDate={(row) => row.entry_date}
          getCategory={healthMetricCategory}
          categoryOrder={healthMetricCategoryOrder}
          renderTable={(rows) => <HealthTable rows={rows} editRow={setEditingHealth} deleteRow={handleDelete} />}
        />
      </Panel>
    </div>
  );
}

function MedsView({ meds, dropdownOptions, saving, submitMed, deleteMed }: { meds: MedLog[]; dropdownOptions: DropdownOption[]; saving: boolean; submitMed: (event: FormEvent<HTMLFormElement>, medId?: number) => Promise<void>; deleteMed: (medId: number) => Promise<boolean> }) {
  const [editingMed, setEditingMed] = useState<MedLog | null>(null);
  const medOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "med_name"), editingMed?.med_name);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submitMed(event, editingMed?.id);
    setEditingMed(null);
  }

  async function handleDelete(row: MedLog) {
    const deleted = await deleteMed(row.id);
    if (deleted && editingMed?.id === row.id) {
      setEditingMed(null);
    }
  }

  return (
    <div className="grid two">
      <Panel title={editingMed ? "Edit Meds Entry" : "Meds Entry"}>
        <form className="section" key={editingMed?.id ?? "new-med"} onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>Date<input name="med_date" type="date" defaultValue={editingMed?.med_date ?? isoDate()} max={isoDate()} required /></label>
            <label>Time<input name="med_time" type="time" defaultValue={timeValue(editingMed?.med_time) ?? currentTime()} required /></label>
            <label>Meds<select name="med_name" defaultValue={editingMed?.med_name ?? medOptions[0]} required>{medOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <label>Notes<textarea name="notes" defaultValue={editingMed?.notes ?? ""} /></label>
          <div className="actions">
            <button className="button" disabled={saving}>{editingMed ? "Update Meds" : "Save Meds"}</button>
            {editingMed && <button className="button secondary" type="button" disabled={saving} onClick={() => setEditingMed(null)}>Cancel Edit</button>}
          </div>
        </form>
      </Panel>
      <Panel title="Recent Meds">
        <TodaySplitTable
          rows={meds}
          getDate={(row) => row.med_date}
          getCategory={(row) => row.med_name}
          renderTable={(rows) => <MedTable rows={rows} editRow={setEditingMed} deleteRow={handleDelete} />}
        />
      </Panel>
    </div>
  );
}

function FoodView({ foods, dropdownOptions, fastingPlan, calorieTarget, saving, submitFood, deleteFood }: { foods: FoodLog[]; dropdownOptions: DropdownOption[]; fastingPlan: string; calorieTarget: number; saving: boolean; submitFood: (event: FormEvent<HTMLFormElement>, foodId?: number) => Promise<void>; deleteFood: (foodId: number) => Promise<boolean> }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState("");
  const [editingFood, setEditingFood] = useState<FoodLog | null>(null);
  const [mealTime, setMealTime] = useState(currentTime());
  const [selectedMealType, setSelectedMealType] = useState(suggestedMealTypeForTime(currentTime()));
  const [postMealWalkMeters, setPostMealWalkMeters] = useState(editingFood?.post_meal_walk_meters === null || editingFood?.post_meal_walk_meters === undefined ? "" : String(editingFood.post_meal_walk_meters));
  const mealTypeOptions = mealTypeOptionsForTime(dropdownValues(dropdownOptions, "meal_type"), mealTime, editingFood?.meal_type);
  const calorieRows = useMemo(() => dailyCalorieRows(foods, calorieTarget), [foods, calorieTarget]);
  const todayCalorieRow = useMemo(() => {
    const target = Math.round(calorieTarget);
    return calorieRows.find((row) => row.entryDate === isoDate()) ?? { entryDate: isoDate(), consumed: 0, target, balance: target, quality: null };
  }, [calorieRows, calorieTarget]);
  const fastingRows = useMemo(() => dailyFastingRows(foods), [foods]);
  const walkRequired = requiresPostMealWalk(selectedMealType);
  const walkDistanceReady = !walkRequired || Number(postMealWalkMeters) > 0;
  const mealValidationMessage = mealTimeValidationMessage(mealTime, selectedMealType);

  useEffect(() => {
    const nextMealTime = timeValue(editingFood?.meal_time) ?? currentTime();
    setMealTime(nextMealTime);
    setSelectedMealType(editingFood?.meal_type ?? suggestedMealTypeForTime(nextMealTime));
    setPostMealWalkMeters(editingFood?.post_meal_walk_meters === null || editingFood?.post_meal_walk_meters === undefined ? "" : String(editingFood.post_meal_walk_meters));
  }, [editingFood]);

  function updateMealTime(value: string) {
    setMealTime(value);
    setSelectedMealType(suggestedMealTypeForTime(value));
    setAnalyzeError("");
  }

  async function handleFoodSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const validationMessage = mealTimeValidationMessage(text(form, "meal_time"), text(form, "meal_type"));
    if (validationMessage) {
      setAnalyzeError(validationMessage);
      return;
    }
    if (editingFood && !foods.some((food) => food.id === editingFood.id)) {
      setEditingFood(null);
      return;
    }
    try {
      await submitFood(event, editingFood?.id);
      setEditingFood(null);
      const resetTime = currentTime();
      setMealTime(resetTime);
      setSelectedMealType(suggestedMealTypeForTime(resetTime));
      setPostMealWalkMeters("");
    } catch (error) {
      if (error instanceof Error && error.message.includes("Food log not found")) {
        setEditingFood(null);
        return;
      }
      throw error;
    }
  }

  async function analyzeFood(form: HTMLFormElement) {
    const data = new FormData(form);
    const foodItem = text(data, "food_item");
    if (!foodItem) {
      setAnalyzeError("Enter food items before analyzing.");
      return;
    }
    const validationMessage = mealTimeValidationMessage(text(data, "meal_time"), text(data, "meal_type"));
    if (validationMessage) {
      setAnalyzeError(validationMessage);
      return;
    }
    if (requiresPostMealWalk(text(data, "meal_type")) && !(numeric(data, "post_meal_walk_meters") ?? 0)) {
      setAnalyzeError("Enter post-meal walk distance in meters before analyzing this meal.");
      return;
    }
    setAnalyzing(true);
    setAnalyzeError("");
    try {
      const result = await apiPost<FoodAnalysis>("/foods/analyze", {
        meal_type: text(data, "meal_type") ?? "",
        food_item: foodItem,
        notes: text(data, "notes"),
      });
      setInputValue(form, "calories", result.calories);
      setInputValue(form, "quality_score", result.quality_score);
      setTextareaValue(form, "notes", result.comments);
      setFoodFlagCheckboxes(form, result.ai_risk_flags);
    } catch (error) {
      setAnalyzeError(error instanceof Error ? error.message : "Food analysis failed. Check that the API server is running.");
    } finally {
      setAnalyzing(false);
    }
  }

  function cancelEdit() {
    setEditingFood(null);
  }

  async function handleDeleteFood(row: FoodLog) {
    const deleted = await deleteFood(row.id);
    if (deleted && editingFood?.id === row.id) {
      setEditingFood(null);
    }
  }

  return (
    <div className="grid two">
      <Panel title="Food & Nutrition Log">
        <form className="section" key={editingFood?.id ?? "new-food"} onSubmit={handleFoodSubmit}>
          <div className="form-grid">
            <label>Entry date<input name="entry_date" type="date" defaultValue={editingFood?.entry_date ?? isoDate()} min={editingFood ? undefined : isoDate(-2)} max={isoDate()} required /></label>
            <label>Meal time<input name="meal_time" type="time" value={mealTime} onChange={(event) => updateMealTime(event.currentTarget.value)} required /></label>
            <label>Meal type<select name="meal_type" value={selectedMealType} onChange={(event) => { setSelectedMealType(event.currentTarget.value); setAnalyzeError(""); }} required>{mealTypeOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="wide-field">Food items<textarea className="compact-textarea" name="food_item" defaultValue={editingFood?.food_item ?? ""} placeholder="boiled egg (3), veges (100 gms)" /></label>
            <label>Post-meal walk distance (meters)<input name="post_meal_walk_meters" type="number" min="1" step="1" value={postMealWalkMeters} onChange={(event) => setPostMealWalkMeters(event.currentTarget.value)} required={walkRequired} /></label>
            <button className="button mini secondary" type="button" disabled={saving || analyzing || !walkDistanceReady || Boolean(mealValidationMessage)} onClick={(event) => analyzeFood(event.currentTarget.form!)}>{analyzing ? "Analyzing..." : "Analyze"}</button>
            <label>Calories<input name="calories" type="number" step="0.1" defaultValue={editingFood?.calories ?? ""} /></label>
            <label>Quality score<input name="quality_score" type="number" min="0" max="100" defaultValue={editingFood?.quality_score ?? ""} /></label>
          </div>
          {mealValidationMessage && <p className="danger">{mealValidationMessage}</p>}
          {walkRequired && !walkDistanceReady && <p className="muted">Post-meal walk distance in meters is required before analysis for breakfast, lunch, and dinner.</p>}
          {analyzeError && <p className="danger">{analyzeError}</p>}
          <div className="checkbox-group">
            <label className="checkbox-label"><input name="processed" type="checkbox" defaultChecked={editingFood?.processed ?? false} /> <span>Processed</span></label>
            <label className="checkbox-label"><input name="direct_sugar" type="checkbox" defaultChecked={editingFood?.direct_sugar ?? false} /> <span>Direct sugar</span></label>
            <label className="checkbox-label"><input name="refined" type="checkbox" defaultChecked={editingFood?.refined ?? false} /> <span>Refined</span></label>
          </div>
          <label>Comments<textarea name="notes" defaultValue={editingFood?.notes ?? ""} placeholder="AI comments on ingredients, quantity, quality, and risk flags can be updated here." /></label>
          <div className="actions">
            <button className="button" disabled={saving || Boolean(mealValidationMessage)}>{editingFood ? "Update Food" : "Save Food"}</button>
            {editingFood && <button className="button secondary" type="button" onClick={cancelEdit}>Cancel Edit</button>}
          </div>
        </form>
      </Panel>
      <div className="stack">
        <section className="grid metrics">
          <Metric
            title="Today's Calories"
            value={`${todayCalorieRow.consumed} / ${todayCalorieRow.target} cal`}
            note={todayCalorieRow.balance >= 0 ? `${todayCalorieRow.balance} cal left` : `${Math.abs(todayCalorieRow.balance)} cal over`}
          />
        </section>
        <Panel title="Daily Calories">
          <Table headers={["Date", "Consumed", "Target", "Balance", "Quality"]} rows={calorieRows.map((row) => [withDay(row.entryDate), `${row.consumed} cal`, `${row.target} cal`, row.balance >= 0 ? `${row.balance} cal left` : `${Math.abs(row.balance)} cal over`, row.quality === null ? "-" : `${row.quality}/100`])} />
        </Panel>
        <Panel title="Overnight Fasting">
          <Table headers={["Dinner Date", "Dinner", "Next Breakfast", "Fasted", "Target", "Balance"]} rows={fastingRows.map((row) => [row.dinnerDate, row.dinnerTime, `${row.breakfastDate} ${row.breakfastTime}`, row.fasted, "16h", row.balance])} />
        </Panel>
        <Panel title="Recent Food Logs">
          <TodaySplitTable
            rows={foods}
            getDate={(row) => row.entry_date}
            getCategory={(row) => row.meal_type}
            renderTable={(rows) => <FoodTable rows={rows} fastingPlan={fastingPlan} editFood={setEditingFood} deleteFood={handleDeleteFood} />}
          />
        </Panel>
      </div>
    </div>
  );
}

function GlobalFastingTimer({ countdown, mode, now, flipMode, clearCountdown }: { countdown: FastingCountdown; mode: "remaining" | "elapsed"; now: number; flipMode: () => void; clearCountdown: () => void }) {
  const remainingMs = Math.max(0, countdown.targetAt - now);
  const elapsedMs = Math.max(0, now - countdown.startAt);
  const overtimeMs = Math.max(0, now - countdown.targetAt);
  const valueMs = mode === "remaining" ? remainingMs : elapsedMs;
  const label = mode === "remaining" ? "remaining fast time" : "fasted so far";
  const isComplete = remainingMs <= 0;
  const timerName = countdown.timerType === "fasting" ? "fasting timer" : "meal timer";
  const overtimeLabel = overtimeMs > 0 ? `+${formatDurationWords(overtimeMs)}` : null;
  const startTime = new Date(countdown.startAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  const insight = fastingTimerInsight(countdown, elapsedMs);

  return (
    <div className="global-timer">
      <div>
        <div className="eyebrow">{countdown.plan} {timerName}</div>
        <h2>
          {isComplete && mode === "remaining" ? `${countdown.timerType === "fasting" ? "Fast" : "Timer"} complete` : `${formatDuration(valueMs)} ${label}`}
          {overtimeLabel && <span className="timer-overtime"> {overtimeLabel}</span>}
        </h2>
        <div className="timer-meta">{formatTimerEndTime(countdown.targetAt, now)} · Started from {countdown.mealType?.toLowerCase() ?? "meal"} at {startTime}</div>
        <div className="timer-insight"><strong>{insight.title}</strong><span>{insight.body}</span></div>
      </div>
      <div className="actions">
        <button className="button secondary" type="button" onClick={flipMode}>{mode === "remaining" ? "Show fasted" : "Show remaining"}</button>
        <button className="button secondary" type="button" onClick={clearCountdown}>Clear</button>
      </div>
    </div>
  );
}

function FastingTimerRestore({ countdown, now, restoreCountdown }: { countdown: FastingCountdown; now: number; restoreCountdown: () => void }) {
  const remainingMs = Math.max(0, countdown.targetAt - now);
  const timerName = countdown.timerType === "fasting" ? "fasting timer" : "meal timer";

  return (
    <div className="global-timer restore-timer">
      <div>
        <div className="eyebrow">Hidden {countdown.plan} {timerName}</div>
        <h2>{remainingMs > 0 ? `${formatDuration(remainingMs)} remaining` : "Timer complete"}</h2>
        <div className="timer-meta">{formatTimerEndTime(countdown.targetAt, now)}</div>
      </div>
      <div className="actions">
        <button className="button secondary" type="button" onClick={restoreCountdown}>Bring Back</button>
      </div>
    </div>
  );
}

function dailyCalorieRows(foods: FoodLog[], calorieTarget: number) {
  const grouped = foods.reduce<Record<string, { consumed: number; qualityScores: number[] }>>((acc, food) => {
    const row = acc[food.entry_date] ?? { consumed: 0, qualityScores: [] };
    row.consumed += food.calories ?? 0;
    if (food.quality_score !== null) row.qualityScores.push(food.quality_score);
    acc[food.entry_date] = row;
    return acc;
  }, {});

  return Object.entries(grouped)
    .sort(([left], [right]) => right.localeCompare(left))
    .slice(0, 14)
    .map(([entryDate, row]) => {
      const consumed = Math.round(row.consumed);
      return {
        entryDate,
        consumed,
        target: Math.round(calorieTarget),
        balance: Math.round(calorieTarget - consumed),
        quality: row.qualityScores.length ? Math.round(row.qualityScores.reduce((sum, value) => sum + value, 0) / row.qualityScores.length) : null,
      };
    });
}

function dailyFastingRows(foods: FoodLog[]) {
  const dinners = foods
    .filter((food) => food.meal_type === "Dinner" && food.meal_time)
    .sort((left, right) => right.entry_date.localeCompare(left.entry_date) || String(right.meal_time).localeCompare(String(left.meal_time)));
  const breakfasts = foods
    .filter((food) => food.meal_type === "Breakfast" && food.meal_time)
    .sort((left, right) => left.entry_date.localeCompare(right.entry_date) || String(left.meal_time).localeCompare(String(right.meal_time)));
  const targetMs = 16 * 60 * 60 * 1000;

  return dinners.slice(0, 14).flatMap((dinner) => {
    const dinnerAt = localTimestamp(dinner.entry_date, dinner.meal_time);
    const breakfast = breakfasts.find((candidate) => {
      const breakfastAt = localTimestamp(candidate.entry_date, candidate.meal_time);
      return breakfastAt > dinnerAt && candidate.entry_date > dinner.entry_date;
    });
    if (!breakfast) return [];
    const breakfastAt = localTimestamp(breakfast.entry_date, breakfast.meal_time);
    const fastedMs = breakfastAt - dinnerAt;
    const balanceMs = fastedMs - targetMs;
    return [{
      dinnerDate: dinner.entry_date,
      dinnerTime: timeValue(dinner.meal_time) ?? "-",
      breakfastDate: breakfast.entry_date,
      breakfastTime: timeValue(breakfast.meal_time) ?? "-",
      fasted: formatDurationShort(fastedMs),
      balance: balanceMs >= 0 ? `${formatDurationShort(balanceMs)} over` : `${formatDurationShort(Math.abs(balanceMs))} short`,
    }];
  });
}

function formatDurationShort(ms: number) {
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}

function formatDurationWords(ms: number) {
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  if (totalMinutes < 1) return "<1min";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const parts = [];
  if (hours) parts.push(`${hours}hr${hours === 1 ? "" : "s"}`);
  if (minutes) parts.push(`${minutes}min${minutes === 1 ? "" : "s"}`);
  return parts.join(" ");
}

function formatDuration(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function ExerciseView({ rows, dropdownOptions, saving, submitHabit, deleteHabit }: { rows: HabitLog[]; dropdownOptions: DropdownOption[]; saving: boolean; submitHabit: (event: FormEvent<HTMLFormElement>, category?: string, habitId?: number) => Promise<void>; deleteHabit: (habitId: number) => Promise<boolean> }) {
  const [editingHabit, setEditingHabit] = useState<HabitLog | null>(null);

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    await submitHabit(event, editingHabit?.category, editingHabit?.id);
    setEditingHabit(null);
  }

  async function handleDelete(row: HabitLog) {
    const deleted = await deleteHabit(row.id);
    if (deleted && editingHabit?.id === row.id) {
      setEditingHabit(null);
    }
  }

  return (
    <div className="grid two">
      <Panel title="Physical">
        <ExerciseEntryForm
          category="exercise"
          options={optionsWithRequired(dropdownValues(dropdownOptions, "physical_exercise_name"), dailyStepsName)}
          saving={saving}
          submitHabit={submitHabit}
        />
      </Panel>
      <Panel title="Mind and Spirits">
        <div className="stack section">
          <div>
            <h3>Mind</h3>
            <ExerciseEntryForm
              category="mind"
              options={dropdownValues(dropdownOptions, "mind_exercise_name")}
              saving={saving}
              submitHabit={submitHabit}
            />
          </div>
          <div>
            <h3>Spirit</h3>
            <ExerciseEntryForm
              category="mind"
              options={dropdownValues(dropdownOptions, "spirit_exercise_name")}
              saving={saving}
              submitHabit={submitHabit}
            />
          </div>
        </div>
      </Panel>
      {editingHabit && (
        <Panel title="Edit Exercise Log">
          <HabitEditForm row={editingHabit} saving={saving} submit={handleEditSubmit} cancel={() => setEditingHabit(null)} />
        </Panel>
      )}
      <Panel title="Recent Exercise Logs">
        <TodaySplitTable
          rows={rows}
          getDate={(row) => row.entry_date}
          getCategory={(row) => row.name}
          renderTable={(rows) => <HabitTable rows={rows} editRow={setEditingHabit} deleteRow={handleDelete} />}
        />
      </Panel>
    </div>
  );
}

function ExerciseEntryForm({ category, options, saving, submitHabit }: { category: string; options: string[]; saving: boolean; submitHabit: (event: FormEvent<HTMLFormElement>, category?: string) => Promise<void> }) {
  const defaultName = options[0] ?? "";
  const [selectedName, setSelectedName] = useState(defaultName);
  const isDailySteps = category === "exercise" && selectedName === dailyStepsName;

  useEffect(() => {
    if (!options.includes(selectedName)) {
      setSelectedName(defaultName);
    }
  }, [defaultName, options, selectedName]);

  return (
    <form className="section" onSubmit={(event) => submitHabit(event, category)} onReset={() => setSelectedName(defaultName)}>
      <input name="unit" type="hidden" value={isDailySteps ? "steps" : "mins"} />
      <input name="target" type="hidden" value={isDailySteps ? dailyStepsTarget : ""} />
      <input name="completed" type="hidden" value="true" />
      <div className="form-grid">
        <label>Item<select name="name" value={selectedName} onChange={(event) => setSelectedName(event.currentTarget.value)} required>{options.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Entry date<input key={`date-${selectedName}`} name="entry_date" type="date" defaultValue={isDailySteps ? isoDate(-1) : isoDate()} min={isoDate(-2)} max={isoDate()} required /></label>
        <label>Time<input key={`time-${selectedName}`} name="habit_time" type="time" defaultValue={isDailySteps ? "" : currentTime()} required={!isDailySteps} /></label>
        <label>{isDailySteps ? "Steps" : "Mins"}<input key={`value-${selectedName}`} name="value" type="number" min="1" step="1" required /></label>
      </div>
      <label>Notes<textarea name="notes" /></label>
      <button className="button" disabled={saving}>Save</button>
    </form>
  );
}

function HabitEditForm({ row, saving, submit, cancel, presets = [] }: { row: HabitLog; saving: boolean; submit: (event: FormEvent<HTMLFormElement>) => Promise<void>; cancel: () => void; presets?: string[] }) {
  const nameOptions = optionsWithCurrent(presets, row.name);
  return (
    <form className="section" key={row.id} onSubmit={submit}>
      <input name="category" type="hidden" value={row.category} />
      <div className="form-grid">
        <label>Entry date<input name="entry_date" type="date" defaultValue={row.entry_date} max={isoDate()} required /></label>
        <label>Time<input name="habit_time" type="time" defaultValue={timeValue(row.habit_time) ?? ""} /></label>
        {nameOptions.length ? (
          <label>Name<select name="name" defaultValue={row.name} required>{nameOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
        ) : (
          <label>Name<input name="name" defaultValue={row.name} required /></label>
        )}
        <label>Value<input name="value" type="number" step="0.1" defaultValue={row.value ?? ""} /></label>
        <label>Unit<input name="unit" defaultValue={row.unit ?? ""} /></label>
        <label>Target<input name="target" type="number" step="0.1" defaultValue={row.target ?? ""} /></label>
      </div>
      <label className="checkbox-label"><input name="completed" type="checkbox" defaultChecked={row.completed} /> <span>Completed</span></label>
      <label>Notes<textarea name="notes" defaultValue={row.notes ?? ""} /></label>
      <div className="actions">
        <button className="button" disabled={saving}>Update Log</button>
        <button className="button secondary" type="button" disabled={saving} onClick={cancel}>Cancel Edit</button>
      </div>
    </form>
  );
}

function HabitView({ title, category, rows, saving, submitHabit, deleteHabit, presets }: { title: string; category: string; rows: HabitLog[]; saving: boolean; submitHabit: (event: FormEvent<HTMLFormElement>, category?: string, habitId?: number) => Promise<void>; deleteHabit: (habitId: number) => Promise<boolean>; presets: string[] }) {
  const [editingHabit, setEditingHabit] = useState<HabitLog | null>(null);

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    await submitHabit(event, editingHabit?.category, editingHabit?.id);
    setEditingHabit(null);
  }

  async function handleDelete(row: HabitLog) {
    const deleted = await deleteHabit(row.id);
    if (deleted && editingHabit?.id === row.id) {
      setEditingHabit(null);
    }
  }

  return (
    <div className="grid two">
      <Panel title={`${title} Log`}>
        <form className="section" onSubmit={(event) => submitHabit(event, category)}>
          <div className="form-grid">
            <label>Entry date<input name="entry_date" type="date" defaultValue={isoDate()} min={isoDate(-2)} max={isoDate()} required /></label>
            <label>Name<select name="name" required>{presets.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Value<input name="value" type="number" step="0.1" /></label>
            <label>Unit<input name="unit" placeholder="mins, steps, km, count" /></label>
            <label>Target<input name="target" type="number" step="0.1" /></label>
          </div>
          <label className="checkbox-label"><input name="completed" type="checkbox" /> <span>Completed</span></label>
          <label>Notes<textarea name="notes" /></label>
          <button className="button" disabled={saving}>Save {title}</button>
        </form>
      </Panel>
      {editingHabit && (
        <Panel title={`Edit ${title} Log`}>
          <HabitEditForm row={editingHabit} saving={saving} submit={handleEditSubmit} cancel={() => setEditingHabit(null)} presets={presets} />
        </Panel>
      )}
      <Panel title={`Recent ${title} Logs`}>
        <TodaySplitTable
          rows={rows}
          getDate={(row) => row.entry_date}
          getCategory={(row) => row.name}
          renderTable={(rows) => <HabitTable rows={rows} editRow={setEditingHabit} deleteRow={handleDelete} />}
        />
      </Panel>
    </div>
  );
}

function ExpenseTrackerView({ expenses, dropdownOptions, saving, submitExpense, deleteExpense }: { expenses: ExpenseLog[]; dropdownOptions: DropdownOption[]; saving: boolean; submitExpense: (event: FormEvent<HTMLFormElement>, expenseId?: number) => Promise<void>; deleteExpense: (expenseId: number) => Promise<boolean> }) {
  const [editingExpense, setEditingExpense] = useState<ExpenseLog | null>(null);
  const expenseTypeOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "expense_type"), editingExpense?.expense_type);
  const expenseCategoryOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "expense_category"), editingExpense?.expense_category);
  const expenseModeOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "expense_mode"), editingExpense?.expense_mode);
  const totalCost = expenses.reduce((sum, row) => sum + row.cost, 0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submitExpense(event, editingExpense?.id);
    setEditingExpense(null);
  }

  async function handleDelete(row: ExpenseLog) {
    const deleted = await deleteExpense(row.id);
    if (deleted && editingExpense?.id === row.id) {
      setEditingExpense(null);
    }
  }

  return (
    <div className="stack">
      <section className="grid metrics">
        <Metric title="Recent Spend" value={`Rs ${Math.round(totalCost)}`} note={`${expenses.length} logged expenses`} />
      </section>
      <div className="grid two">
        <Panel title={editingExpense ? "Edit Expense" : "Expense Entry"}>
          <form className="section" key={editingExpense?.id ?? "new-expense"} onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>Expense<input name="expense" defaultValue={editingExpense?.expense ?? ""} required /></label>
              <label>Expense date<input name="expense_date" type="date" defaultValue={editingExpense?.expense_date ?? isoDate()} required /></label>
              <label>Expense time<input name="expense_time" type="time" defaultValue={timeValue(editingExpense?.expense_time) ?? currentTime()} required /></label>
              <label>Expense type<select name="expense_type" defaultValue={editingExpense?.expense_type ?? expenseTypeOptions[0]} required>{expenseTypeOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Expense cat<select name="expense_category" defaultValue={editingExpense?.expense_category ?? "need"} required>{expenseCategoryOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Expense mode<select name="expense_mode" defaultValue={editingExpense?.expense_mode ?? "UPI"} required>{expenseModeOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Cost Rs.<input name="cost" type="number" min="0" step="0.01" defaultValue={editingExpense?.cost ?? ""} required /></label>
            </div>
            <label>Notes<textarea name="notes" defaultValue={editingExpense?.notes ?? ""} /></label>
            <div className="actions">
              <button className="button" disabled={saving}>{editingExpense ? "Update Expense" : "Save Expense"}</button>
              {editingExpense && <button className="button secondary" type="button" disabled={saving} onClick={() => setEditingExpense(null)}>Cancel Edit</button>}
            </div>
          </form>
        </Panel>
        <Panel title="Recent Expenses">
          <TodaySplitTable
            rows={expenses}
            getDate={(row) => row.expense_date}
            renderTable={(rows) => <ExpenseTable rows={rows} editRow={setEditingExpense} deleteRow={handleDelete} />}
          />
        </Panel>
      </div>
    </div>
  );
}

function TradeJournalView({ entries, insight, dropdownOptions, saving, submitTradeJournal, deleteTradeJournal, fetchTradeLessonsInsight }: {
  entries: TradeJournalEntry[];
  insight: TradeLessonsInsight | null;
  dropdownOptions: DropdownOption[];
  saving: boolean;
  submitTradeJournal: (event: FormEvent<HTMLFormElement>, entryId?: number) => Promise<void>;
  deleteTradeJournal: (entryId: number) => Promise<boolean>;
  fetchTradeLessonsInsight: () => Promise<void>;
}) {
  const [editingEntry, setEditingEntry] = useState<TradeJournalEntry | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const tradeTypeOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "trade_type"), editingEntry?.trade_type);
  const outcomeOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "trade_outcome"), editingEntry?.outcome);
  const feelingOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "trade_feeling"), editingEntry?.how_i_felt);
  const netPnl = entries.reduce((sum, row) => sum + (row.outcome === "loss" ? -row.amount : row.amount), 0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submitTradeJournal(event, editingEntry?.id);
    setEditingEntry(null);
  }

  async function handleDelete(row: TradeJournalEntry) {
    const deleted = await deleteTradeJournal(row.id);
    if (deleted && editingEntry?.id === row.id) {
      setEditingEntry(null);
    }
  }

  async function handleRefreshInsight() {
    setLoadingInsight(true);
    try {
      await fetchTradeLessonsInsight();
    } finally {
      setLoadingInsight(false);
    }
  }

  return (
    <div className="stack">
      <section className="grid metrics">
        <Metric title="Net P&L" value={`Rs ${Math.round(netPnl)}`} note={`${entries.length} logged trades`} />
      </section>
      <Panel title="Distilled Lessons Learnt">
        <div className="section">
          <div className="actions">
            <button className="button secondary" type="button" disabled={loadingInsight} onClick={handleRefreshInsight}>
              {loadingInsight ? "Distilling..." : "Refresh AI Insights"}
            </button>
          </div>
          {insight && insight.lessons.length > 0 ? (
            <>
              <ul>
                {insight.lessons.map((lesson, index) => <li key={index}>{lesson}</li>)}
              </ul>
              <p className="hint">
                {insight.ai_generated
                  ? `Distilled by AI from ${insight.source_count} lessons learnt entries.`
                  : `Showing raw lessons learnt (AI distillation unavailable). ${insight.source_count} entries logged.`}
              </p>
            </>
          ) : (
            <p className="hint">No lessons learnt yet. Log a trade below, then refresh insights.</p>
          )}
        </div>
      </Panel>
      <div className="grid two">
        <Panel title={editingEntry ? "Edit Trade" : "Trade Entry"}>
          <form className="section" key={editingEntry?.id ?? "new-trade"} onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>Date<input name="entry_date" type="date" defaultValue={editingEntry?.entry_date ?? isoDate()} required /></label>
              <label>Trade type<select name="trade_type" defaultValue={editingEntry?.trade_type ?? tradeTypeOptions[0]} required>{tradeTypeOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Outcome<select name="outcome" defaultValue={editingEntry?.outcome ?? outcomeOptions[0]} required>{outcomeOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
              <label>Amount Rs.<input name="amount" type="number" min="0" step="0.01" defaultValue={editingEntry?.amount ?? ""} required /></label>
              <label>How I felt<select name="how_i_felt" defaultValue={editingEntry?.how_i_felt ?? ""}><option value="">-</option>{feelingOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
            </div>
            <label>What happened<textarea name="what_happened" defaultValue={editingEntry?.what_happened ?? ""} /></label>
            <label>Lessons learnt<textarea name="lessons_learnt" defaultValue={editingEntry?.lessons_learnt ?? ""} /></label>
            <label>Comments<textarea name="comments" defaultValue={editingEntry?.comments ?? ""} /></label>
            <div className="actions">
              <button className="button" disabled={saving}>{editingEntry ? "Update Trade" : "Save Trade"}</button>
              {editingEntry && <button className="button secondary" type="button" disabled={saving} onClick={() => setEditingEntry(null)}>Cancel Edit</button>}
            </div>
          </form>
        </Panel>
        <Panel title="Trade Log">
          <TodaySplitTable
            rows={entries}
            getDate={(row) => row.entry_date}
            getCategory={(row) => row.trade_type}
            renderTable={(rows) => <TradeJournalTable rows={rows} editRow={setEditingEntry} deleteRow={handleDelete} />}
          />
        </Panel>
      </div>
    </div>
  );
}

function TradeJournalTable({ rows, editRow, deleteRow }: { rows: TradeJournalEntry[]; editRow: (row: TradeJournalEntry) => void; deleteRow: (row: TradeJournalEntry) => void }) {
  return <Table headers={["Edit", "Delete", "Date", "Type", "Outcome", "Amount", "How I Felt", "What Happened", "Lessons Learnt", "Comments"]} rows={rows.map((row) => [
    <button className="button mini secondary" type="button" onClick={() => editRow(row)}>Edit</button>,
    <button className="button mini danger" type="button" onClick={() => deleteRow(row)}>Delete</button>,
    withDay(row.entry_date),
    row.trade_type,
    row.outcome,
    `Rs ${row.amount}`,
    row.how_i_felt ?? "-",
    row.what_happened ?? "-",
    row.lessons_learnt ?? "-",
    row.comments ?? "-",
  ])} />;
}

const closedTaskStatuses = new Set(["Cancelled", "Completed", "Not_Needed"]);
const taskTypeOrder = ["Personal", "Official"];

function buildTaskColumns(taskById: Map<number, TodoTask>, includeType: boolean): TaskColumn<TodoTask>[] {
  const columns: TaskColumn<TodoTask>[] = [
    { key: "task", label: "Task", value: (row) => row.task },
  ];
  if (includeType) {
    columns.push({ key: "task_type", label: "Type", value: (row) => row.task_type });
  }
  columns.push(
    { key: "task_start", label: "Start", value: (row) => (row.task_start ? withDay(row.task_start) : "") },
    { key: "task_due", label: "Due", value: (row) => (row.task_due ? withDay(row.task_due) : "") },
    { key: "task_category", label: "Category", value: (row) => row.task_category },
    { key: "task_group", label: "Group", value: (row) => row.task_group },
    { key: "task_status", label: "Status", value: (row) => row.task_status },
    {
      key: "parent_task_id",
      label: "Parent",
      value: (row) => (row.parent_task_id ? taskById.get(row.parent_task_id)?.task ?? "" : ""),
    },
    {
      key: "last_follow_up_at",
      label: "Last Follow Up",
      value: (row) => (row.last_follow_up_at ? withDay(parseUtcTimestamp(row.last_follow_up_at).toLocaleDateString("en-CA")) : ""),
    },
    { key: "task_comments", label: "Comments", value: (row) => row.task_comments ?? "" },
  );
  return columns;
}

function TodoView({ tasks, recurringTasks, dropdownOptions, saving, submitTodoTask, deleteTodoTask, completeTodoTask, followUpTodoTask, submitRecurringTask, deleteRecurringTask }: {
  tasks: TodoTask[];
  recurringTasks: RecurringTask[];
  dropdownOptions: DropdownOption[];
  saving: boolean;
  submitTodoTask: (event: FormEvent<HTMLFormElement>, taskId?: number) => Promise<void>;
  deleteTodoTask: (taskId: number) => Promise<boolean>;
  completeTodoTask: (task: TodoTask) => Promise<void>;
  followUpTodoTask: (task: TodoTask) => Promise<void>;
  submitRecurringTask: (event: FormEvent<HTMLFormElement>, taskId?: number) => Promise<void>;
  deleteRecurringTask: (taskId: number) => Promise<boolean>;
}) {
  const [editingTask, setEditingTask] = useState<TodoTask | null>(null);
  const [editingRecurringTask, setEditingRecurringTask] = useState<RecurringTask | null>(null);
  const recurringTypeOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "task_type"), editingRecurringTask?.task_type);
  const recurringCategoryOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "task_category"), editingRecurringTask?.task_category);
  const recurringGroupOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "task_group"), editingRecurringTask?.task_group);
  const recurringStatusOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "task_status"), editingRecurringTask?.task_status);
  const recurringFrequencyOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "task_frequency"), editingRecurringTask?.frequency);
  const recurringColumns = useMemo(() => buildRecurringTaskColumns(), []);
  const taskTypeOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "task_type"), editingTask?.task_type);
  const taskCategoryOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "task_category"), editingTask?.task_category);
  const taskGroupOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "task_group"), editingTask?.task_group);
  const taskStatusOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "task_status"), editingTask?.task_status);

  const taskById = useMemo(() => new Map(tasks.map((row) => [row.id, row])), [tasks]);
  const openTasks = useMemo(() => tasks.filter((row) => !closedTaskStatuses.has(row.task_status)), [tasks]);
  const closedTasks = useMemo(() => tasks.filter((row) => closedTaskStatuses.has(row.task_status)), [tasks]);
  const openGroups = useMemo(() => groupRowsByCategory(openTasks, (row) => row.task_type, taskTypeOrder), [openTasks]);
  const openColumns = useMemo(() => buildTaskColumns(taskById, false), [taskById]);
  const closedColumns = useMemo(() => buildTaskColumns(taskById, true), [taskById]);
  const completedToday = useMemo(() => {
    return tasks
      .filter((row) => row.task_status === "Completed" && row.completed_at && isToday(parseUtcTimestamp(row.completed_at)))
      .sort((a, b) => parseUtcTimestamp(b.completed_at as string).getTime() - parseUtcTimestamp(a.completed_at as string).getTime());
  }, [tasks]);
  const completedTodayColumns = useMemo(() => buildCompletedTodayColumns(taskById), [taskById]);
  const parentCandidates = openTasks.filter((row) => row.id !== editingTask?.id);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submitTodoTask(event, editingTask?.id);
    setEditingTask(null);
  }

  async function handleDelete(row: TodoTask) {
    const deleted = await deleteTodoTask(row.id);
    if (deleted && editingTask?.id === row.id) {
      setEditingTask(null);
    }
  }

  async function handleComplete(row: TodoTask) {
    await completeTodoTask(row);
    if (editingTask?.id === row.id) {
      setEditingTask(null);
    }
  }

  async function handleFollowUp(row: TodoTask) {
    await followUpTodoTask(row);
  }

  async function handleSubmitRecurring(event: FormEvent<HTMLFormElement>) {
    await submitRecurringTask(event, editingRecurringTask?.id);
    setEditingRecurringTask(null);
  }

  async function handleDeleteRecurring(row: RecurringTask) {
    const deleted = await deleteRecurringTask(row.id);
    if (deleted && editingRecurringTask?.id === row.id) {
      setEditingRecurringTask(null);
    }
  }

  return (
    <div className="stack">
      <Panel title="Open Tasks">
        <div className="section">
          {openGroups.length ? (
            <div className="log-category-groups">
              {openGroups.map((group) => (
                <div key={group.label} className="log-category-group">
                  <h3>{group.label}</h3>
                  <SortableTaskTable rows={group.rows} columns={openColumns} editRow={setEditingTask} deleteRow={handleDelete} completeRow={handleComplete} followUpRow={handleFollowUp} />
                </div>
              ))}
            </div>
          ) : <p className="hint">No open tasks yet.</p>}
        </div>
      </Panel>
      <Panel title={editingTask ? "Edit Task" : "Create Task / Sub-task"}>
        <form className="section" key={editingTask?.id ?? "new-task"} onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>Task<input name="task" defaultValue={editingTask?.task ?? ""} required /></label>
            <label>Parent task (optional, for sub-tasks)
              <select name="parent_task_id" defaultValue={editingTask?.parent_task_id ?? ""}>
                <option value="">- none -</option>
                {parentCandidates.map((row) => <option key={row.id} value={row.id}>{row.task}</option>)}
              </select>
            </label>
            <label>Start date<input name="task_start" type="date" defaultValue={editingTask?.task_start ?? ""} /></label>
            <label>Due date<input name="task_due" type="date" defaultValue={editingTask?.task_due ?? ""} /></label>
            <label>Type<select name="task_type" defaultValue={editingTask?.task_type ?? taskTypeOptions[0]} required>{taskTypeOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Category<select name="task_category" defaultValue={editingTask?.task_category ?? taskCategoryOptions[0]} required>{taskCategoryOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Group<select name="task_group" defaultValue={editingTask?.task_group ?? taskGroupOptions[0]} required>{taskGroupOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Status<select name="task_status" defaultValue={editingTask?.task_status ?? "Open"} required>{taskStatusOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <label>Comments<textarea name="task_comments" defaultValue={editingTask?.task_comments ?? ""} /></label>
          <div className="actions">
            <button className="button" disabled={saving}>{editingTask ? "Update Task" : "Save Task"}</button>
            {editingTask && <button className="button secondary" type="button" disabled={saving} onClick={() => setEditingTask(null)}>Cancel Edit</button>}
          </div>
        </form>
      </Panel>
      <Panel title="Cancelled / Completed / Not Needed">
        <SortableTaskTable rows={closedTasks} columns={closedColumns} editRow={setEditingTask} deleteRow={handleDelete} />
      </Panel>
      <Panel title="Recurring Tasks">
        <div className="section">
          <p className="hint">Recurring tasks automatically create a new open task each time they come due. Pick a frequency and schedule below — the next due date is calculated for you.</p>
          <SortableTaskTable rows={recurringTasks} columns={recurringColumns} editRow={setEditingRecurringTask} deleteRow={handleDeleteRecurring} />
        </div>
        <RecurringTaskForm
          key={editingRecurringTask?.id ?? "new-recurring-task"}
          editingTask={editingRecurringTask}
          typeOptions={recurringTypeOptions}
          categoryOptions={recurringCategoryOptions}
          groupOptions={recurringGroupOptions}
          statusOptions={recurringStatusOptions}
          frequencyOptions={recurringFrequencyOptions}
          saving={saving}
          onSubmit={handleSubmitRecurring}
          onCancel={() => setEditingRecurringTask(null)}
        />
      </Panel>
      <Panel title="Completed Today">
        <SortableTaskTable rows={completedToday} columns={completedTodayColumns} editRow={setEditingTask} deleteRow={handleDelete} />
      </Panel>
    </div>
  );
}

function buildCompletedTodayColumns(taskById: Map<number, TodoTask>): TaskColumn<TodoTask>[] {
  return [
    { key: "task", label: "Task", value: (row) => row.task },
    { key: "task_type", label: "Type", value: (row) => row.task_type },
    { key: "task_category", label: "Category", value: (row) => row.task_category },
    { key: "task_group", label: "Group", value: (row) => row.task_group },
    { key: "completed_at", label: "Completed At", value: (row) => (row.completed_at ? parseUtcTimestamp(row.completed_at).toTimeString().slice(0, 5) : "") },
    { key: "parent_task_id", label: "Parent", value: (row) => (row.parent_task_id ? taskById.get(row.parent_task_id)?.task ?? "" : "") },
    { key: "task_comments", label: "Comments", value: (row) => row.task_comments ?? "" },
  ];
}

const weekdayOptions = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const monthOptions = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const dayOfMonthOptions = Array.from({ length: 31 }, (_, index) => index + 1);

function describeRecurringSchedule(row: RecurringTask) {
  if (row.frequency === "weekly") return row.day_of_week ?? "-";
  if (row.frequency === "monthly") return row.day_of_month ? `Day ${row.day_of_month}` : "-";
  if (row.frequency === "yearly") return row.day_of_month ? `${monthOptions[(row.month_of_year ?? 1) - 1]} ${row.day_of_month}` : "-";
  return "Every day";
}

function buildRecurringTaskColumns(): TaskColumn<RecurringTask>[] {
  return [
    { key: "task", label: "Task", value: (row) => row.task },
    { key: "task_type", label: "Type", value: (row) => row.task_type },
    { key: "frequency", label: "Frequency", value: (row) => row.frequency },
    { key: "schedule", label: "Schedule", value: (row) => describeRecurringSchedule(row) },
    { key: "task_due", label: "Next Due", value: (row) => (row.task_due ? withDay(row.task_due) : "") },
    { key: "task_category", label: "Category", value: (row) => row.task_category },
    { key: "task_group", label: "Group", value: (row) => row.task_group },
    { key: "task_status", label: "Status", value: (row) => row.task_status },
    { key: "task_comments", label: "Comments", value: (row) => row.task_comments ?? "" },
  ];
}

function RecurringTaskForm({ editingTask, typeOptions, categoryOptions, groupOptions, statusOptions, frequencyOptions, saving, onSubmit, onCancel }: {
  editingTask: RecurringTask | null;
  typeOptions: string[];
  categoryOptions: string[];
  groupOptions: string[];
  statusOptions: string[];
  frequencyOptions: string[];
  saving: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}) {
  const [frequency, setFrequency] = useState(editingTask?.frequency ?? frequencyOptions[0] ?? "daily");

  return (
    <form className="section" onSubmit={onSubmit}>
      <div className="form-grid">
        <label>Task<input name="task" defaultValue={editingTask?.task ?? ""} required /></label>
        <label>Frequency
          <select name="frequency" value={frequency} onChange={(event) => setFrequency(event.currentTarget.value)} required>
            {frequencyOptions.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        {frequency === "weekly" && (
          <label>Day of week
            <select name="day_of_week" defaultValue={editingTask?.day_of_week ?? weekdayOptions[0]} required>
              {weekdayOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        )}
        {frequency === "monthly" && (
          <label>Day of month
            <select name="day_of_month" defaultValue={editingTask?.day_of_month ?? 1} required>
              {dayOfMonthOptions.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
        )}
        {frequency === "yearly" && (
          <>
            <label>Month
              <select name="month_of_year" defaultValue={editingTask?.month_of_year ?? 1} required>
                {monthOptions.map((label, index) => <option key={label} value={index + 1}>{label}</option>)}
              </select>
            </label>
            <label>Day of month
              <select name="day_of_month" defaultValue={editingTask?.day_of_month ?? 1} required>
                {dayOfMonthOptions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
          </>
        )}
        <label>Type<select name="task_type" defaultValue={editingTask?.task_type ?? typeOptions[0]} required>{typeOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Category<select name="task_category" defaultValue={editingTask?.task_category ?? categoryOptions[0]} required>{categoryOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Group<select name="task_group" defaultValue={editingTask?.task_group ?? groupOptions[0]} required>{groupOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Status<select name="task_status" defaultValue={editingTask?.task_status ?? "Open"} required>{statusOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>
      <label>Comments<textarea name="task_comments" defaultValue={editingTask?.task_comments ?? ""} /></label>
      <div className="actions">
        <button className="button" disabled={saving}>{editingTask ? "Update Recurring Task" : "Save Recurring Task"}</button>
        {editingTask && <button className="button secondary" type="button" disabled={saving} onClick={onCancel}>Cancel Edit</button>}
      </div>
    </form>
  );
}

type TaskColumn<T> = {
  key: string;
  label: string;
  value: (row: T) => string;
};

function compareSortValues(a: string, b: string) {
  const aNum = a !== "" && !Number.isNaN(Number(a)) ? Number(a) : null;
  const bNum = b !== "" && !Number.isNaN(Number(b)) ? Number(b) : null;
  if (aNum !== null && bNum !== null) return aNum - bNum;
  return a.localeCompare(b);
}

function SortableTaskTable<T extends { id: number }>({ rows, columns, editRow, deleteRow, completeRow, followUpRow }: {
  rows: T[];
  columns: TaskColumn<T>[];
  editRow: (row: T) => void;
  deleteRow: (row: T) => void;
  completeRow?: (row: T) => void;
  followUpRow?: (row: T) => void;
}) {
  const [sort, setSort] = useState<{ key: string; dir: "asc" | "desc" } | null>(null);

  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const column = columns.find((item) => item.key === sort.key);
    if (!column) return rows;
    const decorated = rows.map((row, index) => ({ row, index, value: column.value(row) }));
    decorated.sort((a, b) => compareSortValues(a.value, b.value) || a.index - b.index);
    if (sort.dir === "desc") decorated.reverse();
    return decorated.map((item) => item.row);
  }, [rows, sort, columns]);

  function toggleSort(key: string) {
    setSort((current) => {
      if (!current || current.key !== key) return { key, dir: "asc" };
      return { key, dir: current.dir === "asc" ? "desc" : "asc" };
    });
  }

  return (
    <div className="table-wrap section">
      <table>
        <thead>
          <tr>
            <th className="table-action">Edit</th>
            <th className="table-action">Delete</th>
            {completeRow && <th className="table-action">Complete</th>}
            {followUpRow && <th className="table-action">Follow Up</th>}
            {columns.map((column) => (
              <th key={column.key}>
                <button type="button" className="sort-header" onClick={() => toggleSort(column.key)}>
                  {column.label}
                  {sort?.key === column.key ? (sort.dir === "asc" ? " ▲" : " ▼") : ""}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedRows.length ? sortedRows.map((row) => (
            <tr key={row.id}>
              <td className="table-action"><button className="button mini secondary" type="button" onClick={() => editRow(row)}>Edit</button></td>
              <td className="table-action"><button className="button mini danger" type="button" onClick={() => deleteRow(row)}>Delete</button></td>
              {completeRow && <td className="table-action"><button className="button mini" type="button" onClick={() => completeRow(row)}>Complete</button></td>}
              {followUpRow && <td className="table-action"><button className="button mini warn" type="button" onClick={() => followUpRow(row)}>Follow Up</button></td>}
              {columns.map((column) => (
                <td data-label={column.label} key={column.key}>{column.value(row) || "-"}</td>
              ))}
            </tr>
          )) : <tr><td colSpan={columns.length + 2 + (completeRow ? 1 : 0) + (followUpRow ? 1 : 0)}>No tasks yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function ReminderView({ reminders, dropdownOptions, saving, submitReminder, deleteReminder }: { reminders: Reminder[]; dropdownOptions: DropdownOption[]; saving: boolean; submitReminder: (event: FormEvent<HTMLFormElement>, reminderId?: number) => Promise<void>; deleteReminder: (reminderId: number) => Promise<boolean> }) {
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const categoryOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "reminder_category"), editingReminder?.category);
  const channelOptions = optionsWithCurrent(dropdownValues(dropdownOptions, "reminder_channel"), editingReminder?.channel);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    await submitReminder(event, editingReminder?.id);
    setEditingReminder(null);
  }

  async function handleDelete(row: Reminder) {
    const deleted = await deleteReminder(row.id);
    if (deleted && editingReminder?.id === row.id) {
      setEditingReminder(null);
    }
  }

  return (
    <div className="grid two">
      <Panel title={editingReminder ? "Edit Reminder" : "Reminder Entry"}>
        <form className="section" key={editingReminder?.id ?? "new-reminder"} onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>Title<input name="title" defaultValue={editingReminder?.title ?? ""} required /></label>
            <label>Category<select name="category" defaultValue={editingReminder?.category ?? categoryOptions[0]} required>{categoryOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Due date<input name="due_date" type="date" defaultValue={editingReminder?.due_date ?? ""} /></label>
            <label>Cadence<input name="cadence" defaultValue={editingReminder?.cadence ?? ""} placeholder="daily, weekly, monthly" /></label>
            <label>Channel<select name="channel" defaultValue={editingReminder?.channel ?? "app"}>{channelOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <label className="checkbox-label"><input name="completed" type="checkbox" defaultChecked={editingReminder?.completed ?? false} /> <span>Completed</span></label>
          <label>Notes<textarea name="notes" defaultValue={editingReminder?.notes ?? ""} /></label>
          <div className="actions">
            <button className="button" disabled={saving}>{editingReminder ? "Update Reminder" : "Save Reminder"}</button>
            {editingReminder && <button className="button secondary" type="button" disabled={saving} onClick={() => setEditingReminder(null)}>Cancel Edit</button>}
          </div>
        </form>
      </Panel>
      <Panel title="Reminder List">
        <TodaySplitTable
          rows={reminders}
          getDate={(row) => row.due_date}
          getCategory={(row) => row.category}
          renderTable={(rows) => <ReminderTable rows={rows} editRow={setEditingReminder} deleteRow={handleDelete} />}
        />
      </Panel>
    </div>
  );
}

function AdminView({ users, dropdownOptions, token, saving, setSaving, reload, setDropdownOptions, onAuthExpired }: {
  users: UserProfile[];
  dropdownOptions: DropdownOption[];
  token: string;
  saving: boolean;
  setSaving: (saving: boolean) => void;
  reload: () => Promise<void>;
  setDropdownOptions: (options: DropdownOption[]) => void;
  onAuthExpired: () => void;
}) {
  const [message, setMessage] = useState("");
  const [editingDropdown, setEditingDropdown] = useState<{ id: number; value: string; label: string } | null>(null);
  const roleOptions = dropdownValues(dropdownOptions, "role");
  const coachingToneOptions = dropdownValues(dropdownOptions, "coaching_tone");
  const fastingPlanOptions = dropdownValues(dropdownOptions, "fasting_plan");
  const groupedOptions = dropdownGrouped(dropdownOptions);

  async function submitCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setMessage("");
    try {
      await apiPostAuth<UserProfile>("/admin/users", {
        name: text(form, "name"),
        email: text(form, "email"),
        role: text(form, "role"),
        default_password: text(form, "default_password"),
        current_weight_kg: numeric(form, "current_weight_kg") ?? 0,
        daily_calorie_target: numeric(form, "daily_calorie_target") ?? 1800,
        bp_medication: text(form, "bp_medication") ?? "",
        coaching_tone: text(form, "coaching_tone") ?? "firm_practical",
        fasting_plan: text(form, "fasting_plan") ?? "16:8",
        enabled_modules: JSON.stringify(moduleOptions.map((item) => item.key)),
        notes: text(form, "notes"),
      }, token);
      event.currentTarget.reset();
      setMessage("User created. Share the default password and ask them to change it after login.");
      await reload();
    } catch (error) {
      if (isSessionError(error)) {
        onAuthExpired();
        return;
      }
      setMessage(error instanceof Error ? error.message : "Could not create user.");
      await reload();
    } finally {
      setSaving(false);
    }
  }

  async function resetPassword(userId: number) {
    const newPassword = window.prompt("Temporary password");
    if (!newPassword) return;
    setSaving(true);
    setMessage("");
    try {
      await apiPostAuth(`/admin/users/${userId}/reset-password`, { new_password: newPassword }, token);
      setMessage("Password reset. Share the temporary password securely.");
      await reload();
    } catch (error) {
      if (isSessionError(error)) {
        onAuthExpired();
        return;
      }
      setMessage(error instanceof Error ? error.message : "Could not reset password.");
    } finally {
      setSaving(false);
    }
  }

  async function reloadDropdownOptions() {
    setDropdownOptions(await apiGet<DropdownOption[]>("/dropdown-options"));
  }

  async function submitDropdownOption(event: FormEvent<HTMLFormElement>, dropdownKeyOverride?: string) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSaving(true);
    setMessage("");
    try {
      await apiPostAuth<DropdownOption>("/admin/dropdown-options", {
        dropdown_key: dropdownKeyOverride ?? text(form, "dropdown_key"),
        value: text(form, "value"),
        label: text(form, "label"),
      }, token);
      formElement.reset();
      setMessage("Dropdown option saved.");
      await reloadDropdownOptions();
    } catch (error) {
      if (isSessionError(error)) {
        onAuthExpired();
        return;
      }
      setMessage(error instanceof Error ? error.message : "Could not save dropdown option.");
    } finally {
      setSaving(false);
    }
  }

  async function saveDropdownOption() {
    if (!editingDropdown) return;
    setSaving(true);
    setMessage("");
    try {
      await apiPatchAuth<DropdownOption>(`/admin/dropdown-options/${editingDropdown.id}`, {
        value: editingDropdown.value,
        label: editingDropdown.label,
      }, token);
      setEditingDropdown(null);
      setMessage("Dropdown option updated.");
      await reloadDropdownOptions();
    } catch (error) {
      if (isSessionError(error)) {
        onAuthExpired();
        return;
      }
      setMessage(error instanceof Error ? error.message : "Could not update dropdown option.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteDropdownOption(optionId: number) {
    if (!window.confirm("Delete this dropdown option?")) return;
    setSaving(true);
    setMessage("");
    try {
      await apiDeleteAuth(`/admin/dropdown-options/${optionId}`, token);
      setMessage("Dropdown option deleted.");
      await reloadDropdownOptions();
    } catch (error) {
      if (isSessionError(error)) {
        onAuthExpired();
        return;
      }
      setMessage(error instanceof Error ? error.message : "Could not delete dropdown option.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid two">
      <Panel title="Create User">
        <form className="section" onSubmit={submitCreateUser}>
          <div className="form-grid">
            <label>Name<input name="name" required /></label>
            <label>Email<input name="email" type="email" required /></label>
            <label>Role<select name="role" defaultValue="user">{roleOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
            <label>Temporary password<input name="default_password" type="password" autoComplete="new-password" minLength={8} required /></label>
            <label>Current weight kg<input name="current_weight_kg" type="number" step="0.1" defaultValue="0" /></label>
            <label>Daily calorie target<input name="daily_calorie_target" type="number" step="1" defaultValue="1800" /></label>
            <label>BP medication<input name="bp_medication" /></label>
            <label>Coaching tone<select name="coaching_tone" defaultValue="firm_practical">{coachingToneOptions.map((item) => <option key={item} value={item}>{item.replace("_", " ")}</option>)}</select></label>
            <label>Fasting plan<select name="fasting_plan" defaultValue="16:8">{fastingPlanOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <label>Notes<textarea name="notes" /></label>
          {message && <p className="muted">{message}</p>}
          <button className="button" disabled={saving}>Create User</button>
        </form>
      </Panel>
      <Panel title="Dropdown Options">
        {message && <p className="muted">{message}</p>}
        <form className="section" onSubmit={submitDropdownOption}>
          <div className="form-grid">
            <label>Dropdown<select name="dropdown_key" defaultValue="meal_type">{Object.entries(dropdownLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            <label>Value<input name="value" required placeholder="Drink" /></label>
            <label>Label<input name="label" placeholder="Drink" /></label>
          </div>
          <button className="button" disabled={saving}>Add Dropdown Item</button>
        </form>
        <div className="stack section">
          {groupedOptions.map((group) => (
            <details className="challenge" key={group.key}>
              <summary>
                <strong>{group.label}</strong>
                <span>{group.options.length} items</span>
              </summary>
              <form className="section dropdown-add-form" onSubmit={(event) => submitDropdownOption(event, group.key)}>
                <div className="form-grid">
                  <label>Value<input name="value" required placeholder={`Add ${group.label.toLowerCase()}`} /></label>
                  <label>Label<input name="label" placeholder={`Add ${group.label.toLowerCase()}`} /></label>
                </div>
                <button className="button mini" disabled={saving}>Add {group.label}</button>
              </form>
              <div className="table-wrap section">
                <table>
                  <thead><tr><th>Value</th><th>Label</th><th>Action</th></tr></thead>
                  <tbody>
                    {group.options.map((item) => (
                      <tr key={item.id}>
                        {editingDropdown?.id === item.id ? (
                          <>
                            <td><input className="table-input" value={editingDropdown.value} onChange={(event) => setEditingDropdown({ ...editingDropdown, value: event.currentTarget.value })} /></td>
                            <td><input className="table-input" value={editingDropdown.label} onChange={(event) => setEditingDropdown({ ...editingDropdown, label: event.currentTarget.value })} /></td>
                            <td className="table-action"><button className="button mini" type="button" disabled={saving || !editingDropdown.value.trim()} onClick={saveDropdownOption}>Save</button><button className="button mini secondary" type="button" disabled={saving} onClick={() => setEditingDropdown(null)}>Cancel</button></td>
                          </>
                        ) : (
                          <>
                            <td>{item.value}</td>
                            <td>{item.label}</td>
                            <td className="table-action"><button className="button mini secondary" type="button" disabled={saving} onClick={() => setEditingDropdown({ id: item.id, value: item.value, label: item.label })}>Edit</button><button className="button mini secondary" type="button" disabled={saving} onClick={() => deleteDropdownOption(item.id)}>Delete</button></td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          ))}
        </div>
      </Panel>
      <Panel title="Users">
        <div className="table-wrap section">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Must Change</th><th>Action</th></tr></thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>{item.name}</td>
                  <td>{item.email}</td>
                  <td><span className="pill">{item.role}</span></td>
                  <td>{item.must_change_password ? "yes" : "no"}</td>
                  <td className="table-action"><button className="button secondary" onClick={() => resetPassword(item.id)} disabled={saving}>Reset Password</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function formatKg(value: number) {
  return `${Number.isInteger(value) ? value : value.toFixed(1)} kg`;
}

function challengeWeightSummary(challenge: Report["challenges"][number]) {
  const latestWeightDay = challenge.days
    .filter((day) => day.weight_kg !== null)
    .reduce<typeof challenge.days[number] | null>((latest, day) => {
      if (!latest) return day;
      return day.entry_date > latest.entry_date ? day : latest;
    }, null);

  if (!latestWeightDay?.weight_kg) {
    return { latest: "-", toGo: "-" };
  }

  const toGo = Math.max(0, latestWeightDay.weight_kg - challenge.target_weight_kg);
  return {
    latest: formatKg(latestWeightDay.weight_kg),
    toGo: formatKg(toGo),
  };
}

function listOrDash(items: string[]) {
  if (!items.length) return "-";
  return <ul className="compact-list">{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}

function visibleCategoryScores(scores: Record<string, number>) {
  return Object.entries(scores).filter(([key]) => key !== "finance" && key !== "social");
}

function recentAssessmentDays(report: Report | null) {
  return [...(report?.daily_reports ?? [])]
    .filter((day) =>
      day.weight_kg !== null ||
      day.bp !== null ||
      day.sugar !== null ||
      day.food_count > 0 ||
      day.habits_total > 0 ||
      day.med_items.length > 0 ||
      day.notes.length > 0
    )
    .sort((left, right) => right.entry_date.localeCompare(left.entry_date))
    .slice(0, 3);
}

function formatInteger(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
}

function scoreName(value: string) {
  return value.replace("_", " ");
}

function dailyStepsFromHabitItems(items: string[]) {
  const row = items.find((item) => item.toLowerCase().includes("daily steps"));
  const match = row?.match(/Daily Steps:\s*([\d,.]+)/i);
  if (!match) return null;
  const value = Number(match[1].replace(/[,.]/g, ""));
  return Number.isFinite(value) ? value : null;
}

function buildAIAssessment(dashboard: Dashboard, days: Report["daily_reports"]) {
  const scores = visibleCategoryScores(dashboard.category_scores).sort((left, right) => right[1] - left[1]);
  const strongest = scores[0];
  const focus = scores[scores.length - 1];
  const stepValues = days.map((day) => dailyStepsFromHabitItems(day.habit_items ?? [])).filter((value): value is number => value !== null);
  const stepHits = stepValues.filter((value) => value >= dailyStepsTarget).length;
  const loggedDays = days.length;
  const nextAction = dashboard.coach.next_actions[0] ?? "Log one clean meal, one movement entry, and one health metric today.";

  let headline = "You are building measurable momentum.";
  if (stepValues.length >= 2 && stepHits === stepValues.length) {
    headline = `Strong movement streak: ${stepHits} recent days above ${formatInteger(dailyStepsTarget)} steps.`;
  } else if (strongest && strongest[1] >= 70) {
    headline = `${scoreName(strongest[0])} is leading your progress this week.`;
  } else if (!loggedDays) {
    headline = "Start with one honest log today.";
  }

  const body = loggedDays
    ? `The last ${loggedDays} logged day${loggedDays === 1 ? "" : "s"} show useful progress, not guesswork. Keep the rhythm: ${nextAction}`
    : `Your dashboard is ready. Enter today's food, movement, and health data; the assessment will become specific after a few logs.`;
  const meta = [
    `Life ${dashboard.life_score}/1000`,
    `Accountability ${dashboard.accountability_score}/100`,
    strongest ? `Best: ${scoreName(strongest[0])} ${strongest[1]}/100` : "Best: add logs",
    focus ? `Focus: ${scoreName(focus[0])}` : "Focus: today",
  ];

  return { headline, body, meta };
}

function fastingHourLabel(hours: number) {
  if (hours < 1) return "<1h";
  return `${Math.floor(hours)}h`;
}

function fastingTimerInsight(countdown: FastingCountdown, elapsedMs: number) {
  const hours = Math.max(0, elapsedMs / (60 * 60 * 1000));
  const hourLabel = fastingHourLabel(hours);

  if (countdown.timerType !== "fasting") {
    return {
      title: `${hourLabel} meal gap: keep it clean.`,
      body: "Digestion gets room to settle. Water and a short walk keep the next meal calmer.",
    };
  }
  if (hours < 2) {
    return {
      title: `${hourLabel} fasted: good start.`,
      body: "Your body is still handling the last meal. Keep water steady and let the clock work.",
    };
  }
  if (hours < 4) {
    return {
      title: `${hourLabel} fasted: settling in.`,
      body: "Insulin starts easing down. Light movement can help cravings pass without drama.",
    };
  }
  if (hours < 8) {
    return {
      title: `${hourLabel} fasted: steady zone.`,
      body: "Stored glucose is supporting energy. Hunger usually comes in waves and then fades.",
    };
  }
  if (hours < 12) {
    return {
      title: `${hourLabel} fasted: strong control.`,
      body: "Your body is leaning more on stored fuel. Stay hydrated and keep the finish simple.",
    };
  }
  if (hours < 16) {
    return {
      title: `${hourLabel} fasted: deep window.`,
      body: "Low insulin supports fat use, and cellular cleanup signals may rise. Stay calm and steady.",
    };
  }
  return {
    title: `${hourLabel} fasted: target reached.`,
    body: "You did the hard part. Break the fast gently with protein, fibre, and water.",
  };
}

const gymAttendanceMembers = [
  { key: "bhumika" as const, label: "Bhumika" },
  { key: "shyam" as const, label: "Shyam" },
  { key: "laya" as const, label: "Laya" },
];

const GYM_CLASSES_PER_CYCLE = 12;
const GYM_FEE_PER_CYCLE = 7000;

const GYM_RECENT_DAYS = 8;

function formatIsoDate(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function lastNDaysList(endIso: string, count: number) {
  const end = new Date(`${endIso}T00:00:00`);
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(end);
    day.setDate(day.getDate() - index);
    return formatIsoDate(day);
  });
}

function GymAttendanceView({ userId }: { userId: number }) {
  const today = new Date();
  const todayIso = isoDate();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const [rows, setRows] = useState<GymAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [cycles, setCycles] = useState<GymCycle[]>([]);

  const orderedDates = useMemo(() => lastNDaysList(todayIso, GYM_RECENT_DAYS), [todayIso]);
  const rangeStart = orderedDates[orderedDates.length - 1];
  const rangeEnd = orderedDates[0];

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiGet<GymAttendance[]>(userPath(`/gym-attendance?start_date=${rangeStart}&end_date=${rangeEnd}`, userId))
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [rangeStart, rangeEnd, userId]);

  async function refreshBilling() {
    setCycles(await apiGet<GymCycle[]>(userPath("/gym-attendance/billing", userId)));
  }

  useEffect(() => {
    void refreshBilling();
  }, [userId]);

  const rowsByDate = useMemo(() => new Map(rows.map((row) => [row.entry_date, row])), [rows]);
  const monthLabel = new Date(year, month - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const pdfUrl = `${apiBase()}/gym-attendance/pdf?year=${year}&month=${month}&user_id=${userId}`;
  const shareText = `Gym Attendance - ${monthLabel}\n${pdfUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const canNativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  async function shareNative() {
    const shareTitle = `Gym Attendance - ${monthLabel}`;
    try {
      const response = await fetch(pdfUrl);
      const blob = await response.blob();
      const file = new File([blob], `gym-attendance-${year}-${String(month).padStart(2, "0")}.pdf`, { type: "application/pdf" });
      const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean };
      if (nav.canShare && nav.canShare({ files: [file] })) {
        await navigator.share({ title: shareTitle, files: [file] } as ShareData);
        return;
      }
    } catch {
      // Fetching/attaching the file failed or was cancelled; fall back to a link share below.
    }
    try {
      await navigator.share({ title: shareTitle, text: shareTitle, url: pdfUrl });
    } catch {
      // Share sheet dismissed or unsupported; nothing more to do.
    }
  }

  async function saveDay(entryDate: string, patch: Partial<Pick<GymAttendance, "bhumika" | "shyam" | "laya" | "comments">>) {
    const current = rowsByDate.get(entryDate);
    const nextState = {
      bhumika: current?.bhumika ?? false,
      shyam: current?.shyam ?? false,
      laya: current?.laya ?? false,
      comments: current?.comments ?? null,
      ...patch,
    };
    const optimistic: GymAttendance = { id: current?.id ?? -1, user_id: userId, entry_date: entryDate, ...nextState };
    setRows((prev) => [...prev.filter((row) => row.entry_date !== entryDate), optimistic]);
    const updated = await apiPatch<GymAttendance>(userPath(`/gym-attendance/${entryDate}`, userId), nextState);
    setRows((prev) => [...prev.filter((row) => row.entry_date !== entryDate), updated]);
    await refreshBilling();
  }

  async function togglePaid(member: string, cycleNumber: number, paid: boolean) {
    setCycles((prev) => prev.map((cycle) => (cycle.member === member && cycle.cycle_number === cycleNumber ? { ...cycle, paid, paid_date: paid ? isoDate() : null } : cycle)));
    await apiPatch(userPath(`/gym-attendance/billing/${member}/${cycleNumber}`, userId), {
      paid,
      paid_date: paid ? isoDate() : null,
    });
    await refreshBilling();
  }

  const memberCycleCounts = gymAttendanceMembers.map((member) => {
    const memberCycles = cycles.filter((cycle) => cycle.member === member.key);
    const lastCycle = memberCycles[memberCycles.length - 1];
    const cycleCount = lastCycle && !lastCycle.paid ? lastCycle.count : 0;
    const duePending = memberCycles.some((cycle) => cycle.complete && !cycle.paid);
    return { member, cycleCount, duePending };
  });
  const totalSincePaid = memberCycleCounts.reduce((sum, item) => sum + item.cycleCount, 0);

  return (
    <div className="stack">
      <Panel title="Gym Attendance">
        <div className="section">
          <div className="actions">
            <a className="button" href={pdfUrl}>Download PDF</a>
            {canNativeShare && <button className="button secondary" type="button" onClick={shareNative}>Share PDF...</button>}
            <a className="button secondary" href={whatsappUrl} target="_blank" rel="noreferrer">Share link via WhatsApp</a>
          </div>
          <div className="gym-summary-grid">
            {memberCycleCounts.map(({ member, cycleCount, duePending }) => (
              <div className="gym-summary-tile" key={member.key}>
                <span className="gym-summary-label">{member.label}</span>
                <strong className="gym-summary-value">{cycleCount}</strong>
                <span className="gym-summary-caption">classes since paid</span>
                {duePending && <span className="gym-cycle-progress due">Payment due for a completed cycle</span>}
              </div>
            ))}
            <div className="gym-summary-tile total">
              <span className="gym-summary-label">Total</span>
              <strong className="gym-summary-value">{totalSincePaid}</strong>
              <span className="gym-summary-caption">classes since paid</span>
            </div>
          </div>
        </div>
        <div className="gym-day-list section">
          {loading ? (
            <p className="muted">Loading...</p>
          ) : orderedDates.map((entryDate) => {
            const row = rowsByDate.get(entryDate);
            const isToday = entryDate === todayIso;
            return (
              <div className={`gym-day-card${isToday ? " today" : ""}`} key={entryDate}>
                <div className="gym-day-header">
                  <strong>{withDay(entryDate)}</strong>
                  {isToday && <span className="gym-today-badge">Today</span>}
                </div>
                <div className="gym-toggle-row">
                  {gymAttendanceMembers.map((member) => {
                    const checked = row?.[member.key] ?? false;
                    return (
                      <button
                        key={member.key}
                        type="button"
                        className={`gym-toggle${checked ? " checked" : ""}`}
                        onClick={() => saveDay(entryDate, { [member.key]: !checked })}
                      >
                        {checked ? "✓ " : ""}{member.label}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  className="table-input gym-comment-input"
                  placeholder="Add a comment..."
                  defaultValue={row?.comments ?? ""}
                  key={row?.comments ?? ""}
                  onBlur={(event) => {
                    const value = event.currentTarget.value;
                    if (value !== (row?.comments ?? "")) saveDay(entryDate, { comments: value || null });
                  }}
                />
              </div>
            );
          })}
        </div>
      </Panel>
      <Panel title="Fee Cycles (12 classes = Rs 7,000)">
        <div className="section">
          {gymAttendanceMembers.map((member) => {
            const memberCycles = cycles.filter((cycle) => cycle.member === member.key);
            return (
              <div key={member.key} className="log-category-group">
                <h3>{member.label}</h3>
                {memberCycles.length ? (
                  <Table
                    headers={["Cycle", "Classes", "Date Range", "Status", "Fee", "Paid"]}
                    rows={memberCycles.map((cycle) => [
                      cycle.cycle_number,
                      `${cycle.count}/${GYM_CLASSES_PER_CYCLE}`,
                      cycle.class_dates.length ? `${withDay(cycle.class_dates[0])} to ${withDay(cycle.class_dates[cycle.class_dates.length - 1])}` : "-",
                      cycle.paid ? (
                        <span className="gym-status-badge paid">Paid</span>
                      ) : !cycle.complete ? (
                        <span className="gym-status-badge pending">In progress</span>
                      ) : (
                        <span className="gym-status-badge due">Payment due</span>
                      ),
                      cycle.complete || cycle.paid ? `Rs ${(cycle.fee_amount || GYM_FEE_PER_CYCLE).toFixed(0)}` : "-",
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={cycle.paid}
                          onChange={(event) => togglePaid(member.key, cycle.cycle_number, event.currentTarget.checked)}
                        />{" "}
                        <span>{cycle.paid ? `Paid${cycle.paid_date ? ` (${cycle.paid_date})` : ""}` : "Mark paid"}</span>
                      </label>,
                    ])}
                  />
                ) : <p className="muted">No classes attended yet.</p>}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

const HABIT_RECENT_DAYS = 8;

function isStepsHabit(value: string) {
  return value.toLowerCase() === HABIT_STEPS_VALUE.toLowerCase();
}

function daysBetween(fromIso: string, toIso: string) {
  const from = new Date(`${fromIso}T00:00:00`);
  const to = new Date(`${toIso}T00:00:00`);
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

function stepsTargetFor(settings: HabitTrackerSettings | null, entryDate: string) {
  if (!settings) return null;
  const daysIn = Math.max(0, daysBetween(settings.steps_start_date, entryDate));
  return settings.steps_start_target + settings.steps_daily_increment * daysIn;
}

function nextDontStatus(current: HabitStatus | undefined): HabitStatus | undefined {
  if (!current) return "clean";
  if (current === "clean") return "slipped";
  return undefined;
}

function HabitTrackerView({ userId, dropdownOptions }: { userId: number; dropdownOptions: DropdownOption[] }) {
  const todayIso = isoDate();
  const [rows, setRows] = useState<HabitTrackerDay[]>([]);
  const [settings, setSettings] = useState<HabitTrackerSettings | null>(null);
  const [streaks, setStreaks] = useState<HabitStreak[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");

  const orderedDates = useMemo(() => lastNDaysList(todayIso, HABIT_RECENT_DAYS), [todayIso]);
  const rangeStart = orderedDates[orderedDates.length - 1];
  const rangeEnd = orderedDates[0];
  const dontHabits = dropdownValues(dropdownOptions, "habit_dont");
  const doHabits = dropdownValues(dropdownOptions, "habit_do");
  const doToggleHabits = doHabits.filter((habit) => !isStepsHabit(habit));
  const tracksSteps = doHabits.some(isStepsHabit);

  async function refreshStreaks() {
    setStreaks(await apiGet<HabitStreak[]>(userPath("/habit-tracker/streaks", userId)));
  }

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      apiGet<HabitTrackerDay[]>(userPath(`/habit-tracker?start_date=${rangeStart}&end_date=${rangeEnd}`, userId)),
      apiGet<HabitTrackerSettings>(userPath("/habit-tracker/settings", userId)),
      apiGet<HabitStreak[]>(userPath("/habit-tracker/streaks", userId)),
    ])
      .then(([dayRows, settingsRow, streakRows]) => {
        if (cancelled) return;
        setRows(dayRows);
        setSettings(settingsRow);
        setStreaks(streakRows);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load habit tracker");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [rangeStart, rangeEnd, userId]);

  const rowsByDate = useMemo(() => new Map(rows.map((row) => [row.entry_date, row])), [rows]);

  async function saveDay(entryDate: string, patch: Partial<Pick<HabitTrackerDay, "statuses" | "steps" | "dont_comments" | "do_comments">>) {
    const current = rowsByDate.get(entryDate);
    const nextState = {
      statuses: current?.statuses ?? {},
      steps: current?.steps ?? null,
      dont_comments: current?.dont_comments ?? null,
      do_comments: current?.do_comments ?? null,
      ...patch,
    };
    const optimistic: HabitTrackerDay = { id: current?.id ?? -1, user_id: userId, entry_date: entryDate, ...nextState };
    setRows((prev) => [...prev.filter((row) => row.entry_date !== entryDate), optimistic]);
    setError("");
    try {
      const updated = await apiPatch<HabitTrackerDay>(userPath(`/habit-tracker/${entryDate}`, userId), nextState);
      setRows((prev) => [...prev.filter((row) => row.entry_date !== entryDate), updated]);
      await refreshStreaks();
    } catch (err) {
      setRows((prev) => [...prev.filter((row) => row.entry_date !== entryDate), ...(current ? [current] : [])]);
      setError(err instanceof Error ? err.message : "Could not save");
    }
  }

  function setStatus(entryDate: string, habit: string, status: HabitStatus | undefined) {
    const statuses = { ...(rowsByDate.get(entryDate)?.statuses ?? {}) };
    if (status) statuses[habit] = status;
    else delete statuses[habit];
    void saveDay(entryDate, { statuses });
  }

  async function submitSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const updated = await apiPut<HabitTrackerSettings>(userPath("/habit-tracker/settings", userId), {
        steps_start_date: text(form, "steps_start_date"),
        steps_start_target: numeric(form, "steps_start_target"),
        steps_daily_increment: numeric(form, "steps_daily_increment"),
      });
      setSettings(updated);
      setSettingsMessage("Saved");
      await refreshStreaks();
    } catch (err) {
      setSettingsMessage(err instanceof Error ? err.message : "Could not save");
    }
  }

  const streakByHabit = new Map(streaks.map((item) => [item.habit, item]));
  const todayTarget = stepsTargetFor(settings, todayIso);
  const todaySteps = rowsByDate.get(todayIso)?.steps ?? null;

  return (
    <div className="stack">
      <Panel title="Habit Tracker">
        {error && <p className="habit-error">{error}</p>}
        <div className="section">
          <h3 className="habit-section-title">DON'Ts: days clean</h3>
          <div className="gym-summary-grid">
            {dontHabits.map((habit) => {
              const streak = streakByHabit.get(habit);
              return (
                <div className="gym-summary-tile" key={habit}>
                  <span className="gym-summary-label">{habit}</span>
                  <strong className="gym-summary-value">{streak?.current_streak ?? 0}</strong>
                  <span className="gym-summary-caption">best {streak?.best_streak ?? 0}</span>
                  {streak?.last_slip && <span className="gym-summary-caption">last slip {withDay(streak.last_slip)}</span>}
                </div>
              );
            })}
          </div>
          <h3 className="habit-section-title">DOs</h3>
          <div className="gym-summary-grid">
            {doHabits.map((habit) => {
              const streak = streakByHabit.get(habit);
              if (isStepsHabit(habit)) {
                const weekAvg = streak?.week_avg ?? null;
                const weekTarget = streak?.week_target_avg ?? null;
                const tone = weekAvg === null || weekTarget === null ? "" : weekAvg >= weekTarget ? " met" : " short";
                const trend = weekAvg !== null && streak?.prev_week_avg != null ? weekAvg - streak.prev_week_avg : null;
                return (
                  <div className={`gym-summary-tile steps-tile${tone}`} key={habit}>
                    <span className="gym-summary-label">{habit}: 7-day average</span>
                    <strong className="gym-summary-value">{weekAvg?.toLocaleString() ?? "-"}</strong>
                    <span className="gym-summary-caption">
                      target avg {weekTarget?.toLocaleString() ?? "-"}
                      {weekAvg !== null && weekTarget !== null && ` (${weekAvg >= weekTarget ? "+" : ""}${(weekAvg - weekTarget).toLocaleString()})`}
                    </span>
                    <span className="gym-summary-caption">{streak?.week_days_logged ?? 0} of 7 days logged</span>
                    <span className="gym-summary-caption">
                      prev 7 days {streak?.prev_week_avg?.toLocaleString() ?? "-"}
                      {trend !== null && ` (${trend >= 0 ? "▲" : "▼"} ${Math.abs(trend).toLocaleString()})`}
                    </span>
                    {todayTarget !== null && <span className="gym-summary-caption">today {todaySteps?.toLocaleString() ?? "-"} / {todayTarget.toLocaleString()}</span>}
                  </div>
                );
              }
              return (
                <div className="gym-summary-tile" key={habit}>
                  <span className="gym-summary-label">{habit}</span>
                  <strong className="gym-summary-value">{streak?.current_streak ?? 0}</strong>
                  <span className="gym-summary-caption">day streak · best {streak?.best_streak ?? 0}</span>
                </div>
              );
            })}
          </div>
          <p className="muted habit-legend">Tap a DON'T once for <span className="habit-chip clean">✓ Clean</span>, again for <span className="habit-chip slipped">✗ Slipped</span>, and a third time to clear it.</p>
        </div>
        <div className="gym-day-list section">
          {loading ? (
            <p className="muted">Loading...</p>
          ) : orderedDates.map((entryDate) => {
            const row = rowsByDate.get(entryDate);
            const statuses = row?.statuses ?? {};
            const isToday = entryDate === todayIso;
            const target = stepsTargetFor(settings, entryDate);
            const stepsMet = row?.steps != null && target !== null && row.steps >= target;
            return (
              <div className={`gym-day-card${isToday ? " today" : ""}`} key={entryDate}>
                <div className="gym-day-header">
                  <strong>{withDay(entryDate)}</strong>
                  {isToday && <span className="gym-today-badge">Today</span>}
                </div>
                <div className="habit-group dont">
                  <span className="habit-group-label">DON'Ts</span>
                  <div className="gym-toggle-row">
                    {dontHabits.map((habit) => {
                      const status = statuses[habit];
                      return (
                        <button
                          key={habit}
                          type="button"
                          className={`gym-toggle habit-toggle${status ? ` ${status}` : ""}`}
                          onClick={() => setStatus(entryDate, habit, nextDontStatus(status))}
                        >
                          {status === "clean" ? "✓ " : status === "slipped" ? "✗ " : ""}{habit}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    className="table-input gym-comment-input"
                    placeholder="DON'Ts comment..."
                    defaultValue={row?.dont_comments ?? ""}
                    key={`dont-${entryDate}-${row?.dont_comments ?? ""}`}
                    onBlur={(event) => {
                      const value = event.currentTarget.value.trim();
                      if (value !== (row?.dont_comments ?? "")) void saveDay(entryDate, { dont_comments: value || null });
                    }}
                  />
                </div>
                <div className="habit-group do">
                  <span className="habit-group-label">DOs</span>
                  <div className="gym-toggle-row">
                    {doToggleHabits.map((habit) => {
                      const done = statuses[habit] === "done";
                      return (
                        <button
                          key={habit}
                          type="button"
                          className={`gym-toggle habit-toggle${done ? " done" : ""}`}
                          onClick={() => setStatus(entryDate, habit, done ? undefined : "done")}
                        >
                          {done ? "✓ " : ""}{habit}
                        </button>
                      );
                    })}
                  </div>
                  {tracksSteps && (
                    <label className={`habit-steps${stepsMet ? " met" : row?.steps != null ? " short" : ""}`}>
                      <span>Steps{target !== null ? ` (target ${target.toLocaleString()})` : ""}</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        className="table-input"
                        placeholder="0"
                        defaultValue={row?.steps ?? ""}
                        key={`steps-${entryDate}-${row?.steps ?? ""}`}
                        onBlur={(event) => {
                          const raw = event.currentTarget.value;
                          const value = raw === "" ? null : Math.max(0, Math.round(Number(raw)));
                          if (value !== (row?.steps ?? null)) void saveDay(entryDate, { steps: value });
                        }}
                      />
                      {row?.steps != null && <span className="habit-steps-status">{stepsMet ? "✓ Target hit" : `${((target ?? 0) - row.steps).toLocaleString()} short`}</span>}
                    </label>
                  )}
                  <input
                    type="text"
                    className="table-input gym-comment-input"
                    placeholder="DOs comment..."
                    defaultValue={row?.do_comments ?? ""}
                    key={`do-${entryDate}-${row?.do_comments ?? ""}`}
                    onBlur={(event) => {
                      const value = event.currentTarget.value.trim();
                      if (value !== (row?.do_comments ?? "")) void saveDay(entryDate, { do_comments: value || null });
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Panel>
      {tracksSteps && settings && (
        <Panel title="Steps Target">
          <form className="section" onSubmit={submitSettings} key={`${settings.steps_start_date}-${settings.steps_start_target}-${settings.steps_daily_increment}`}>
            <p className="muted">
              Target grows every day: {settings.steps_start_target.toLocaleString()} on {withDay(settings.steps_start_date)}, then +{settings.steps_daily_increment.toLocaleString()} per day. Today's target: {todayTarget?.toLocaleString() ?? "-"}.
            </p>
            <div className="form-grid">
              <label>Start date<input name="steps_start_date" type="date" defaultValue={settings.steps_start_date} required /></label>
              <label>Starting target<input name="steps_start_target" type="number" min={0} defaultValue={settings.steps_start_target} required /></label>
              <label>Increase per day<input name="steps_daily_increment" type="number" min={0} defaultValue={settings.steps_daily_increment} required /></label>
            </div>
            <div className="actions">
              <button className="button" type="submit">Save target</button>
              {settingsMessage && <span className="muted">{settingsMessage}</span>}
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}

const B12_MED_NAME_OPTIONS = ["B12", "Renerve Injection 100mg"];

function relativeDayText(fromIso: string, toIso: string) {
  const days = daysBetween(fromIso, toIso);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

function SupplementsView({ userId, reload }: { userId: number; reload: () => Promise<void> }) {
  const [status, setStatus] = useState<SupplementStatus | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      setStatus(await apiGet<SupplementStatus>(userPath("/supplements/status", userId)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load B12 & D3 status");
    }
  }

  useEffect(() => {
    void refresh();
  }, [userId]);

  async function run(action: () => Promise<unknown>, form?: HTMLFormElement) {
    setBusy(true);
    setError("");
    try {
      await action();
      form?.reset();
      await refresh();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  function logDose(event: FormEvent<HTMLFormElement>, fallbackName: string) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    void run(() => apiPost(userPath("/meds", userId), {
      med_date: text(form, "med_date"),
      med_time: text(form, "med_time"),
      med_name: text(form, "med_name") ?? fallbackName,
      notes: text(form, "notes"),
    }), formElement);
  }

  function logTest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    void run(() => apiPost(userPath("/supplement-tests", userId), {
      supplement: "d3",
      test_date: text(form, "test_date"),
      result_value: numeric(form, "result_value"),
      result_unit: text(form, "result_unit"),
      course_advised: form.get("course_advised") === "on",
      notes: text(form, "notes"),
    }), formElement);
  }

  function deleteDose(dose: SupplementDose) {
    if (!window.confirm(`Delete ${dose.med_name} on ${withDay(dose.med_date)}?`)) return;
    void run(() => apiDelete(userPath(`/meds/${dose.id}`, userId)));
  }

  function deleteTest(test: SupplementTest) {
    if (!window.confirm(`Delete the vitamin D test on ${withDay(test.test_date)}?`)) return;
    void run(() => apiDelete(userPath(`/supplement-tests/${test.id}`, userId)));
  }

  if (!status) {
    return <div className="stack"><Panel title="B12 & D3">{error ? <p className="habit-error">{error}</p> : <p className="muted">Loading...</p>}</Panel></div>;
  }

  const today = status.today;
  const { b12, d3 } = status;
  const b12Names = optionsWithCurrent(B12_MED_NAME_OPTIONS, b12.last_med_name);
  const b12Badge = {
    not_started: { label: "No injection logged", tone: "pending" },
    not_yet: { label: "Not due yet", tone: "paid" },
    due: { label: "Due now", tone: "due" },
    overdue: { label: "Overdue", tone: "overdue" },
  }[b12.state];
  const b12Progress = b12.days_since === null ? 0 : Math.min(100, (b12.days_since / b12.window_end_days) * 100);
  const b12WindowLeft = (b12.window_start_days / b12.window_end_days) * 100;

  const d3Badge = {
    not_started: { label: "Not started", tone: "pending" },
    in_course: { label: `Course: dose ${d3.current_dose_count}/${d3.course_doses}`, tone: d3.next_dose_date && d3.next_dose_date < today ? "overdue" : "due" },
    start_course: { label: "Start new course", tone: "due" },
    awaiting_test: { label: "Course done, test next", tone: d3.test_due_date && d3.test_due_date <= today ? "overdue" : "paid" },
    monitoring: { label: "No course needed", tone: d3.test_due_date && d3.test_due_date <= today ? "overdue" : "paid" },
  }[d3.state];
  const latestTest = d3.latest_test;

  return (
    <div className="stack">
      {error && <p className="habit-error">{error}</p>}
      <div className="grid two">
        <Panel title="B12 Injection">
          <div className="section">
            <div className="supplement-status">
              <span className={`gym-status-badge ${b12Badge.tone}`}>{b12Badge.label}</span>
              {b12.last_date && b12.window_start && b12.window_end ? (
                <>
                  <p>Last injection <strong>{withDay(b12.last_date)}</strong> ({b12.days_since} days ago){b12.last_med_name ? `: ${b12.last_med_name}` : ""}</p>
                  <p>
                    Next due window <strong>{withDay(b12.window_start)}</strong> to <strong>{withDay(b12.window_end)}</strong>
                    {b12.state === "not_yet" && <> (opens {relativeDayText(today, b12.window_start)})</>}
                    {b12.state === "due" && <> ({daysBetween(today, b12.window_end)} days left)</>}
                    {b12.state === "overdue" && <> ({daysBetween(b12.window_end, today)} days overdue)</>}
                  </p>
                  <div className="supplement-bar" aria-label={`Day ${b12.days_since} of ${b12.window_end_days}`}>
                    <div className="supplement-bar-window" style={{ left: `${b12WindowLeft}%` }} />
                    <div className={`supplement-bar-fill ${b12.state}`} style={{ width: `${b12Progress}%` }} />
                  </div>
                  <div className="supplement-bar-labels">
                    <span>Day 0</span>
                    <span>Day {b12.window_start_days}</span>
                    <span>Day {b12.window_end_days}</span>
                  </div>
                </>
              ) : (
                <p className="muted">Log your last B12 injection to start tracking. The next one is due every {b12.window_start_days}–{b12.window_end_days} days.</p>
              )}
            </div>
          </div>
          <form className="section" onSubmit={(event) => logDose(event, "B12")}>
            <h3>Log B12 injection</h3>
            <div className="form-grid">
              <label>Date<input name="med_date" type="date" defaultValue={today} max={today} required /></label>
              <label>Time<input name="med_time" type="time" defaultValue={currentTime()} /></label>
              <label>Medicine<select name="med_name" defaultValue={b12.last_med_name ?? b12Names[0]}>{b12Names.map((name) => <option key={name}>{name}</option>)}</select></label>
            </div>
            <label>Notes<input name="notes" type="text" placeholder="Optional" /></label>
            <div className="actions"><button className="button" disabled={busy}>Save B12 injection</button></div>
          </form>
          <div className="section">
            <h3>History</h3>
            {b12.injections.length ? (
              <Table
                headers={["Date", "Medicine", "Gap", ""]}
                rows={b12.injections.map((dose) => [
                  withDay(dose.med_date),
                  dose.med_name,
                  dose.interval_days === null ? "-" : `${dose.interval_days} days`,
                  <button className="button mini danger" type="button" disabled={busy} onClick={() => deleteDose(dose)}>Delete</button>,
                ])}
              />
            ) : <p className="muted">No B12 injections logged yet.</p>}
          </div>
        </Panel>

        <Panel title="Vitamin D3">
          <div className="section">
            <div className="supplement-status">
              <span className={`gym-status-badge ${d3Badge.tone}`}>{d3Badge.label}</span>
              {d3.state === "not_started" && <p className="muted">Log a vitamin D test or your first dose. A course is {d3.course_doses} weekly doses, then a retest about 4 months after the last dose.</p>}
              {(d3.state === "in_course" || d3.state === "start_course") && (
                <>
                  <div className="supplement-dots">
                    {Array.from({ length: d3.course_doses }, (_, index) => (
                      <span key={index} className={`supplement-dot${index < d3.current_dose_count ? " taken" : ""}`}>{index + 1}</span>
                    ))}
                  </div>
                  {d3.next_dose_date && (
                    <p>
                      {d3.state === "start_course" ? "Start dose 1" : `Next dose (${d3.current_dose_count + 1} of ${d3.course_doses})`}: <strong>{withDay(d3.next_dose_date)}</strong> ({relativeDayText(today, d3.next_dose_date)})
                    </p>
                  )}
                </>
              )}
              {d3.state === "awaiting_test" && d3.test_due_date && (
                <p>Course finished on <strong>{withDay(d3.last_dose_date)}</strong>. Vitamin D test due <strong>{withDay(d3.test_due_date)}</strong> ({relativeDayText(today, d3.test_due_date)}).</p>
              )}
              {d3.state === "monitoring" && d3.test_due_date && (
                <p>Next vitamin D test due <strong>{withDay(d3.test_due_date)}</strong> ({relativeDayText(today, d3.test_due_date)}).</p>
              )}
              {latestTest && (
                <p className="muted">
                  Last test {withDay(latestTest.test_date)}: {latestTest.result_value ?? "-"} {latestTest.result_unit ?? ""}, {latestTest.course_advised ? "course advised" : "no course needed"}
                </p>
              )}
            </div>
          </div>
          <form className="section" onSubmit={(event) => logDose(event, "D3")}>
            <h3>Log D3 dose</h3>
            <div className="form-grid">
              <label>Date<input name="med_date" type="date" defaultValue={today} max={today} required /></label>
              <label>Time<input name="med_time" type="time" defaultValue={currentTime()} /></label>
            </div>
            <input type="hidden" name="med_name" value="D3" />
            <label>Notes<input name="notes" type="text" placeholder="Optional" /></label>
            <div className="actions"><button className="button" disabled={busy}>Save D3 dose</button></div>
          </form>
          <form className="section" onSubmit={logTest}>
            <h3>Log vitamin D test</h3>
            <div className="form-grid">
              <label>Test date<input name="test_date" type="date" defaultValue={today} max={today} required /></label>
              <label>Result<input name="result_value" type="number" step="0.1" min={0} placeholder="e.g. 24" /></label>
              <label>Unit<input name="result_unit" type="text" defaultValue="ng/mL" /></label>
            </div>
            <label className="checkbox-label"><input name="course_advised" type="checkbox" defaultChecked /> <span>Doctor advised a new {d3.course_doses}-week course</span></label>
            <label>Notes<input name="notes" type="text" placeholder="Optional" /></label>
            <div className="actions"><button className="button" disabled={busy}>Save test</button></div>
          </form>
        </Panel>
      </div>

      <div className="grid two">
        <Panel title="D3 Courses">
          <div className="section">
            {d3.courses.length ? d3.courses.map((course) => (
              <div className="log-category-group" key={course.course_number}>
                <h3>
                  Course {course.course_number}: {withDay(course.start_date)} to {withDay(course.end_date)}{" "}
                  <span className={`gym-status-badge ${course.complete ? "paid" : "pending"}`}>{course.dose_count}/{d3.course_doses}</span>
                </h3>
                <Table
                  headers={["Dose", "Date", "Gap", ""]}
                  rows={course.doses.map((dose, index) => [
                    index + 1,
                    withDay(dose.med_date),
                    dose.interval_days === null ? "-" : `${dose.interval_days} days`,
                    <button className="button mini danger" type="button" disabled={busy} onClick={() => deleteDose(dose)}>Delete</button>,
                  ])}
                />
              </div>
            )) : <p className="muted">No D3 doses logged yet.</p>}
          </div>
        </Panel>
        <Panel title="Vitamin D Tests">
          <div className="section">
            {d3.tests.length ? (
              <Table
                headers={["Date", "Result", "Course advised", "Notes", ""]}
                rows={d3.tests.map((test) => [
                  withDay(test.test_date),
                  test.result_value === null ? "-" : `${test.result_value} ${test.result_unit ?? ""}`,
                  test.course_advised ? "Yes" : "No",
                  test.notes ?? "-",
                  <button className="button mini danger" type="button" disabled={busy} onClick={() => deleteTest(test)}>Delete</button>,
                ])}
              />
            ) : <p className="muted">No vitamin D tests logged yet.</p>}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function IdeasView({ userId, dropdownOptions }: { userId: number; dropdownOptions: DropdownOption[] }) {
  const [ideas, setIdeas] = useState<IdeaNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<IdeaNote | null>(null);
  const [filter, setFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const categories = optionsWithCurrent(dropdownValues(dropdownOptions, "idea_category"), editing?.category);
  const [lastCategory, setLastCategory] = useState<string | null>(null);

  async function refresh() {
    try {
      setIdeas(await apiGet<IdeaNote[]>(userPath("/ideas", userId)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load ideas");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, [userId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = { category: text(form, "category"), title: text(form, "title"), idea: text(form, "idea") };
    setBusy(true);
    setError("");
    try {
      if (editing) await apiPatch(userPath(`/ideas/${editing.id}`, userId), payload);
      else await apiPost(userPath("/ideas", userId), payload);
      setLastCategory(payload.category);
      setEditing(null);
      formElement.reset();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save idea");
    } finally {
      setBusy(false);
    }
  }

  async function remove(idea: IdeaNote) {
    if (!window.confirm(`Delete this idea${idea.title ? ` "${idea.title}"` : ""}?`)) return;
    setBusy(true);
    try {
      await apiDelete(userPath(`/ideas/${idea.id}`, userId));
      if (editing?.id === idea.id) setEditing(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete idea");
    } finally {
      setBusy(false);
    }
  }

  const filterOptions = ["All", ...categories, ...Array.from(new Set(ideas.map((idea) => idea.category))).filter((category) => !categories.includes(category))];
  const query = search.trim().toLowerCase();
  const visible = ideas.filter((idea) =>
    (filter === "All" || idea.category === filter) &&
    (!query || `${idea.title ?? ""} ${idea.idea}`.toLowerCase().includes(query)),
  );
  const defaultCategory = editing?.category ?? lastCategory ?? (filter !== "All" ? filter : categories[0]);

  return (
    <div className="grid two">
      <Panel title={editing ? "Edit Idea" : "Capture an Idea"}>
        <form className="section" key={editing?.id ?? `new-${defaultCategory}`} onSubmit={submit}>
          <div className="form-grid">
            <label>Category<select name="category" defaultValue={defaultCategory} required>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label>Title<input name="title" type="text" maxLength={200} placeholder="Optional working title" defaultValue={editing?.title ?? ""} /></label>
          </div>
          <label>Idea<textarea name="idea" className="idea-textarea" placeholder="Write it down before it's gone..." defaultValue={editing?.idea ?? ""} required /></label>
          {error && <p className="habit-error">{error}</p>}
          <div className="actions">
            <button className="button" disabled={busy}>{editing ? "Update Idea" : "Save Idea"}</button>
            {editing && <button className="button secondary" type="button" disabled={busy} onClick={() => setEditing(null)}>Cancel Edit</button>}
          </div>
        </form>
      </Panel>
      <Panel title={`Ideas (${visible.length})`}>
        <div className="section">
          <div className="idea-filters">
            {filterOptions.map((option) => {
              const count = option === "All" ? ideas.length : ideas.filter((idea) => idea.category === option).length;
              return (
                <button key={option} type="button" className={`gym-toggle${filter === option ? " checked" : ""}`} onClick={() => setFilter(option)}>
                  {option} ({count})
                </button>
              );
            })}
          </div>
          <input type="search" className="table-input idea-search" placeholder="Search ideas..." value={search} onChange={(event) => setSearch(event.currentTarget.value)} />
          {loading ? <p className="muted">Loading...</p> : visible.length ? (
            <div className="idea-list">
              {visible.map((idea) => (
                <article className={`idea-card${editing?.id === idea.id ? " editing" : ""}`} key={idea.id}>
                  <div className="idea-card-header">
                    <span className="idea-category">{idea.category}</span>
                    <span className="muted idea-date">{withDay(formatIsoDate(parseUtcTimestamp(idea.created_at)))}</span>
                  </div>
                  {idea.title && <h3 className="idea-title">{idea.title}</h3>}
                  <p className="idea-text">{idea.idea}</p>
                  <div className="actions">
                    <button className="button mini secondary" type="button" disabled={busy} onClick={() => setEditing(idea)}>Edit</button>
                    <button className="button mini danger" type="button" disabled={busy} onClick={() => remove(idea)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="muted">{ideas.length ? "No ideas match this filter." : "No ideas yet. Capture your first one."}</p>}
        </div>
      </Panel>
    </div>
  );
}

function ChallengeView({ report, userId, setReport }: { report: Report; userId: number; setReport: (report: Report) => void }) {
  const [editingChallenge, setEditingChallenge] = useState<Report["challenges"][number] | null>(null);

  async function submitChallenge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      title: text(form, "title") ?? "21 Day Challenge",
      start_date: text(form, "start_date"),
      end_date: text(form, "end_date"),
      target_weight_kg: numeric(form, "target_weight_kg"),
      notes: text(form, "notes"),
    };
    if (editingChallenge) {
      await apiPatch(userPath(`/challenges/${editingChallenge.id}`, userId), payload);
    } else {
      await apiPost(userPath("/challenges", userId), payload);
    }
    formElement.reset();
    setEditingChallenge(null);
    setReport(await apiGet<Report>(userPath(`/reports/${report.period}`, userId)));
  }
  async function deleteChallenge(challengeId: number) {
    if (!window.confirm("Delete this challenge?")) return;
    await apiDelete(userPath(`/challenges/${challengeId}`, userId));
    if (editingChallenge?.id === challengeId) {
      setEditingChallenge(null);
    }
    setReport(await apiGet<Report>(userPath(`/reports/${report.period}`, userId)));
  }
  return (
    <div className="stack">
      <Panel title="21 Day Challenges">
        <form className="section" key={editingChallenge?.id ?? "new-challenge"} onSubmit={submitChallenge}>
          <div className="form-grid">
            <label>Title<input name="title" defaultValue={editingChallenge?.title ?? "21 Day Challenge"} /></label>
            <label>Target weight kg<input name="target_weight_kg" type="number" step="0.1" defaultValue={editingChallenge?.target_weight_kg ?? ""} required /></label>
            <label>Start date<input name="start_date" type="date" defaultValue={editingChallenge?.start_date ?? isoDate()} required /></label>
            <label>End date<input name="end_date" type="date" defaultValue={editingChallenge?.end_date ?? isoDate(20)} required /></label>
          </div>
          <label>Notes<textarea name="notes" defaultValue={editingChallenge?.notes ?? ""} /></label>
          <div className="actions">
            <button className="button">{editingChallenge ? "Update Challenge" : "Create Challenge"}</button>
            {editingChallenge && <button className="button secondary" type="button" onClick={() => setEditingChallenge(null)}>Cancel Edit</button>}
          </div>
        </form>
        <div className="stack section">
          {report.challenges.length ? report.challenges.map((challenge) => {
            const weightSummary = challengeWeightSummary(challenge);
            return (
              <details className="challenge" key={challenge.id}>
                <summary>
                  <strong>{challenge.title}</strong>
                  <span>{withDay(challenge.start_date)} to {withDay(challenge.end_date)}</span>
                  <span>Target: {formatKg(challenge.target_weight_kg)}</span>
                  <span>Latest: {weightSummary.latest}</span>
                  <span>To go: {weightSummary.toGo}</span>
                  <button className="button mini secondary" type="button" onClick={(event) => { event.preventDefault(); setEditingChallenge(challenge); }}>Edit</button>
                  <button className="button mini secondary" type="button" onClick={(event) => { event.preventDefault(); deleteChallenge(challenge.id); }}>Delete</button>
                </summary>
                {challenge.notes && <p className="muted">{challenge.notes}</p>}
                <Table headers={["Date", "Weight", "Sugar", "Sugar Type", "Sugar Time"]} rows={challenge.days.map((day) => [withDay(day.entry_date), day.weight_kg ?? "-", day.sugar ?? "-", day.sugar_context ?? "-", day.sugar_time ?? "-"])} />
              </details>
            );
          }) : <p className="muted">No challenges yet.</p>}
        </div>
      </Panel>
    </div>
  );
}

function ReportView({ report, userId, setReport }: { report: Report; userId: number; setReport: (report: Report) => void }) {
  async function load(period: string) {
    setReport(await apiGet<Report>(userPath(`/reports/${period}`, userId)));
  }

  useEffect(() => {
    if (Array.isArray(report.daily_reports)) return;
    void load(report.period);
  }, [report.daily_reports, report.period, userId]);

  return (
    <div className="stack">
      <div className="actions"><button className="button secondary" onClick={() => load("daily")}>Daily</button><button className="button secondary" onClick={() => load("weekly")}>Weekly</button><button className="button secondary" onClick={() => load("monthly")}>Monthly</button><button className="button secondary" onClick={() => load("quarterly")}>Quarterly</button></div>
      <section className="grid metrics"><Metric title="Period" value={report.period} note="Generated report" /><Metric title="Life Score" value={String(report.life_score)} note="0-1000" /><Metric title="Accountability" value={String(report.accountability_score)} note="Logging" /></section>
      <Panel title="Weight Trend">
        <WeightTrendChart days={report.daily_reports ?? []} />
      </Panel>
      <Panel title="All Entry List">
        <ReportEntryList days={report.daily_reports ?? []} />
      </Panel>
      <Panel title="Consolidated Daily Report">
        <div className="stack section">
          {report.daily_reports?.length ? report.daily_reports.map((day) => (
            <details className="challenge" key={day.entry_date}>
              <summary>
                <strong>{withDay(day.entry_date)}</strong>
                <span>Weight: {day.weight_kg ?? "-"}</span>
                <span>BP: {day.bp ?? "-"}</span>
                <span>Sugar: {day.sugar ?? "-"}{day.sugar_context ? ` (${day.sugar_context})` : ""}</span>
                <span>Food: {day.food_count} / {day.total_calories ?? "-"} cal</span>
                <span>Habits: {day.habits_done}/{day.habits_total}</span>
                <span>Meds: {day.med_items?.length ?? 0}</span>
                <span>Expenses: {day.total_expenses === null || day.total_expenses === undefined ? "-" : `Rs ${Math.round(day.total_expenses)}`}</span>
              </summary>
              <Table
                headers={["Parameter", "Value"]}
                rows={[
                  ["Weight", day.weight_kg === null ? "-" : `${day.weight_kg} kg`],
                  ["BP", day.bp ?? "-"],
                  ["Sugar", day.sugar === null ? "-" : `${day.sugar}${day.sugar_context ? ` ${day.sugar_context}` : ""}${day.sugar_time ? ` at ${day.sugar_time}` : ""}`],
                  ["Body metrics", `BMI: ${day.bmi ?? "-"} | Fat: ${day.body_fat_percent ?? "-"} | Muscle: ${day.muscle_percent ?? "-"} | Visceral: ${day.visceral_fat ?? "-"} | Body age: ${day.body_age ?? "-"} | BMR: ${day.bmr ?? "-"}`],
                  ["Shite", day.shite_count === null ? "-" : String(day.shite_count)],
                  ["Food", listOrDash(day.food_items)],
                  ["Food quality", `Avg score: ${day.avg_quality_score ?? "-"} | Flags: ${day.food_flags.length ? day.food_flags.join(", ") : "-"}`],
                  ["Habits", listOrDash(day.habit_items)],
                  ["Meds", listOrDash(day.med_items ?? [])],
                  ["Expenses", day.total_expenses === null || day.total_expenses === undefined ? listOrDash(day.expense_items ?? []) : <div><strong>Rs {Math.round(day.total_expenses)}</strong>{listOrDash(day.expense_items ?? [])}</div>],
                  ["Reminders", listOrDash(day.reminder_items)],
                  ["Notes", listOrDash(day.notes)],
                ]}
              />
            </details>
          )) : <p className="muted">No daily report data yet.</p>}
        </div>
      </Panel>
      <section className="grid two"><Panel title="Trends"><CoachList title="" rows={report.trends} /></Panel><Panel title="Risks"><CoachList title="" rows={report.risks} /></Panel><Panel title="Recommendations"><CoachList title="" rows={report.recommendations} /></Panel><Panel title="Category Scores"><div className="score-list">{visibleCategoryScores(report.category_scores).map(([key, value]) => <div className="score-row" key={key}><span>{key.replace("_", " ")}</span><strong>{value}</strong></div>)}</div></Panel></section>
    </div>
  );
}

function reportDaysAscending(days: Report["daily_reports"]) {
  return [...days].sort((left, right) => left.entry_date.localeCompare(right.entry_date));
}

type WeightPoint = {
  entryDate: string;
  weightKg: number;
};

function weightPointsForReport(days: Report["daily_reports"]) {
  return reportDaysAscending(days)
    .filter((day) => day.weight_kg !== null)
    .map((day) => ({ entryDate: day.entry_date, weightKg: day.weight_kg as number }));
}

function weightDeltaLabel(delta: number) {
  if (Math.abs(delta) < 0.05) return "No change";
  return `${delta > 0 ? "+" : ""}${delta.toFixed(1)} kg`;
}

function WeightTrendChart({ days }: { days: Report["daily_reports"] }) {
  const points = weightPointsForReport(days).slice(-90);
  if (!points.length) {
    return <p className="muted section">No weight logs yet.</p>;
  }

  const first = points[0];
  const latest = points[points.length - 1];
  const values = points.map((point) => point.weightKg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const average = values.reduce((sum, value) => sum + value, 0) / values.length;
  const totalChange = latest.weightKg - first.weightKg;
  const previous = points.length > 1 ? points[points.length - 2] : null;
  const latestChange = previous ? latest.weightKg - previous.weightKg : 0;
  const recentRows = [...points].slice(-10).reverse();

  return (
    <div className="weight-report section">
      <div className="weight-stat-grid">
        <div className="trend-card">
          <div className="muted">Latest</div>
          <strong>{latest.weightKg.toFixed(1)} kg</strong>
          <span>{withDay(latest.entryDate)}</span>
        </div>
        <div className="trend-card">
          <div className="muted">Total Change</div>
          <strong>{weightDeltaLabel(totalChange)}</strong>
          <span>Since {withDay(first.entryDate)}</span>
        </div>
        <div className="trend-card">
          <div className="muted">Last Move</div>
          <strong>{points.length > 1 ? weightDeltaLabel(latestChange) : "-"}</strong>
          <span>{points.length} logged day{points.length === 1 ? "" : "s"}</span>
        </div>
        <div className="trend-card">
          <div className="muted">Range</div>
          <strong>{min.toFixed(1)} - {max.toFixed(1)} kg</strong>
          <span>Avg {average.toFixed(1)} kg</span>
        </div>
      </div>
      <WeightTrendSvg points={points} />
      <Table
        headers={["Date", "Weight", "Change"]}
        rows={recentRows.map((point, index) => {
          const previousPoint = points[points.length - 1 - index - 1];
          const delta = previousPoint ? point.weightKg - previousPoint.weightKg : 0;
          return [withDay(point.entryDate), `${point.weightKg.toFixed(1)} kg`, previousPoint ? weightDeltaLabel(delta) : "-"];
        })}
      />
    </div>
  );
}

function WeightTrendSvg({ points }: { points: WeightPoint[] }) {
  const width = 760;
  const height = 300;
  const padding = { top: 26, right: 34, bottom: 42, left: 56 };
  const values = points.map((point) => point.weightKg);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const min = Math.floor(rawMin - 0.5);
  const max = Math.ceil(rawMax + 0.5);
  const range = max - min || 1;
  const xDenominator = Math.max(1, points.length - 1);
  const coordinates = points.map((point, index) => {
    const x = padding.left + (index / xDenominator) * (width - padding.left - padding.right);
    const y = height - padding.bottom - ((point.weightKg - min) / range) * (height - padding.top - padding.bottom);
    return { ...point, x, y };
  });
  const polylinePoints = coordinates.map((point) => `${point.x},${point.y}`).join(" ");
  const areaPoints = `${padding.left},${height - padding.bottom} ${polylinePoints} ${width - padding.right},${height - padding.bottom}`;
  const yTicks = [min, min + range * 0.25, min + range * 0.5, min + range * 0.75, max];
  const first = coordinates[0];
  const latest = coordinates[coordinates.length - 1];
  const middle = coordinates[Math.floor(coordinates.length / 2)];
  const labelPoints = coordinates.length > 2 ? [first, middle, latest] : coordinates.length > 1 ? [first, latest] : [first];

  return (
    <div className="weight-chart-wrap">
      <svg className="weight-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Weight trend chart">
        {yTicks.map((tick) => {
          const y = height - padding.bottom - ((tick - min) / range) * (height - padding.top - padding.bottom);
          return (
            <g key={tick}>
              <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} className="weight-grid-line" />
              <text x={padding.left - 10} y={y + 4} textAnchor="end" className="weight-axis-label">{tick.toFixed(1)}</text>
            </g>
          );
        })}
        <polygon points={areaPoints} className="weight-area" />
        <polyline points={polylinePoints} className="weight-line" />
        {coordinates.map((point) => (
          <circle key={`${point.entryDate}-${point.weightKg}`} cx={point.x} cy={point.y} r="4" className="weight-point" />
        ))}
        {labelPoints.map((point) => (
          <g key={`label-${point.entryDate}`}>
            <text x={point.x} y={height - 16} textAnchor="middle" className="weight-axis-label">{point.entryDate.slice(5)}</text>
          </g>
        ))}
        <text x={latest.x} y={Math.max(padding.top + 4, latest.y - 12)} textAnchor="middle" className="weight-latest-label">{latest.weightKg.toFixed(1)} kg</text>
      </svg>
    </div>
  );
}

function ReportEntryList({ days }: { days: Report["daily_reports"] }) {
  return (
    <Table
      headers={["Date", "Weight", "BP", "Food", "Habits", "Meds", "Reminders"]}
      rows={days.map((day) => [
        withDay(day.entry_date),
        day.weight_kg === null ? "-" : `${day.weight_kg} kg`,
        day.bp ?? "-",
        `${day.food_count} item${day.food_count === 1 ? "" : "s"}`,
        `${day.habits_done}/${day.habits_total}`,
        day.med_items?.length ? listOrDash(day.med_items) : "-",
        day.reminder_items?.length ? listOrDash(day.reminder_items) : "-",
      ])}
    />
  );
}

function Metric({ title, value, note }: { title: string; value: string; note: string }) {
  return <div className="card"><h3>{title}</h3><div className="metric-value">{value}</div><div className="muted">{note}</div></div>;
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="panel"><h2>{title}</h2>{children}</section>;
}

function CoachList({ title, rows }: { title: string; rows: string[] }) {
  return <div>{title && <h3>{title}</h3>}<ul className="coach-list">{rows.map((item) => <li key={item}>{item}</li>)}</ul></div>;
}

function JournalTable({ rows, editRow, deleteRow }: { rows: DailyCheckIn[]; editRow: (row: DailyCheckIn) => void; deleteRow: (row: DailyCheckIn) => void }) {
  return <Table headers={["Edit", "Delete", "Date", "Feeling", "Scores", "Gratitude", "Journal Notes"]} rows={rows.map((row) => [
    <button className="button mini secondary" type="button" onClick={() => editRow(row)}>Edit</button>,
    <button className="button mini danger" type="button" onClick={() => deleteRow(row)}>Delete</button>,
    withDay(row.entry_date),
    row.feeling ?? "-",
    `Mood ${row.mood ?? "-"} | Energy ${row.energy ?? "-"} | Stress ${row.stress ?? "-"} | Day ${row.day_rating ?? "-"}`,
    row.gratitude ?? "-",
    row.journal_notes ?? row.notes ?? "-",
  ])} />;
}

function HealthTable({ rows, editRow, deleteRow }: { rows: HealthMetric[]; editRow: (row: HealthMetric) => void; deleteRow: (row: HealthMetric) => void }) {
  return <Table headers={["Edit", "Delete", "Date", "Time", "Weight", "BMI", "BP", "Sugar", "Type", "Body Fat", "Shite", "Notes"]} rows={rows.map((row) => [
    <button className="button mini secondary" type="button" onClick={() => editRow(row)}>Edit</button>,
    <button className="button mini danger" type="button" onClick={() => deleteRow(row)}>Delete</button>,
    withDay(row.entry_date),
    timeValue(row.measurement_time) ?? "-",
    row.weight_kg ?? "-",
    row.bmi ?? "-",
    row.systolic_bp && row.diastolic_bp ? `${row.systolic_bp}/${row.diastolic_bp}` : "-",
    row.blood_sugar ?? "-",
    row.sugar_context ?? "-",
    row.body_fat_percent ?? "-",
    row.shite_count ?? "-",
    row.notes ?? "-",
  ])} />;
}

function HabitTable({ rows, editRow, deleteRow }: { rows: HabitLog[]; editRow: (row: HabitLog) => void; deleteRow: (row: HabitLog) => void }) {
  return <Table headers={["Edit", "Delete", "Date", "Time", "Name", "Value", "Target", "Done", "Notes"]} rows={rows.map((row) => [
    <button className="button mini secondary" type="button" onClick={() => editRow(row)}>Edit</button>,
    <button className="button mini danger" type="button" onClick={() => deleteRow(row)}>Delete</button>,
    withDay(row.entry_date),
    timeValue(row.habit_time) ?? "-",
    row.name,
    `${row.value ?? "-"} ${row.unit ?? ""}`,
    row.target ?? "-",
    row.completed ? "yes" : "no",
    row.notes ?? "-",
  ])} />;
}

function FoodTable({ rows, fastingPlan, editFood, deleteFood }: { rows: FoodLog[]; fastingPlan: string; editFood: (row: FoodLog) => void; deleteFood: (row: FoodLog) => void }) {
  return <Table className="food-log-table" headers={["Edit", "Delete", "Date", "Time", "Meal", "Food", "Walk", "Fasting", "Est. grams", "Calories", "Macros", "Quality", "Flags"]} rows={rows.map((row) => [
    <button className="button mini secondary" type="button" onClick={() => editFood(row)}>Edit</button>,
    <button className="button mini danger" type="button" onClick={() => deleteFood(row)}>Delete</button>,
    withDay(row.entry_date),
    timeValue(row.meal_time) ?? "-",
    row.meal_type,
    row.food_item || "-",
    row.post_meal_walk_meters === null ? "-" : `${row.post_meal_walk_meters} m`,
    fastingPlan,
    row.quantity_grams ?? "-",
    row.calories ?? "-",
    `P:${row.protein ?? "-"} C:${row.carbs ?? "-"} F:${row.fat ?? "-"}`,
    row.quality_score ?? "-",
    foodFlags(row),
  ])} />;
}

function ExpenseTable({ rows, editRow, deleteRow }: { rows: ExpenseLog[]; editRow: (row: ExpenseLog) => void; deleteRow: (row: ExpenseLog) => void }) {
  return <Table headers={["Edit", "Delete", "Date", "Time", "Expense", "Type", "Cat", "Mode", "Cost", "Notes"]} rows={rows.map((row) => [
    <button className="button mini secondary" type="button" onClick={() => editRow(row)}>Edit</button>,
    <button className="button mini danger" type="button" onClick={() => deleteRow(row)}>Delete</button>,
    withDay(row.expense_date),
    timeValue(row.expense_time) ?? "-",
    row.expense,
    row.expense_type,
    row.expense_category,
    row.expense_mode,
    `Rs ${row.cost}`,
    row.notes ?? "-",
  ])} />;
}

function MedTable({ rows, editRow, deleteRow }: { rows: MedLog[]; editRow: (row: MedLog) => void; deleteRow: (row: MedLog) => void }) {
  return <Table headers={["Edit", "Delete", "Date", "Time", "Meds", "Notes"]} rows={rows.map((row) => [
    <button className="button mini secondary" type="button" onClick={() => editRow(row)}>Edit</button>,
    <button className="button mini danger" type="button" onClick={() => deleteRow(row)}>Delete</button>,
    withDay(row.med_date),
    timeValue(row.med_time) ?? "-",
    row.med_name,
    row.notes ?? "-",
  ])} />;
}

const healthMetricCategoryOrder = ["Body Metrics", "Sugar", "BP", "Shite", "Other"];

function healthMetricCategory(row: HealthMetric) {
  if ([row.weight_kg, row.bmi, row.body_fat_percent, row.muscle_percent, row.visceral_fat, row.body_age, row.bmr].some(hasMetricValue)) {
    return "Body Metrics";
  }
  if (hasMetricValue(row.blood_sugar)) return "Sugar";
  if (hasMetricValue(row.systolic_bp) || hasMetricValue(row.diastolic_bp)) return "BP";
  if (hasMetricValue(row.shite_count)) return "Shite";
  return "Other";
}

function hasMetricValue(value: unknown) {
  return value !== null && value !== undefined;
}

function setFoodFlagCheckboxes(form: HTMLFormElement, riskFlags: string[]) {
  const flags = new Set(riskFlags);
  setCheckboxValue(form, "direct_sugar", ["sweets", "fruit_juice", "sugary_tea_coffee"].some((flag) => flags.has(flag)));
  setCheckboxValue(form, "refined", ["simple_carbs", "rice", "chapati", "biscuits", "bakery_items"].some((flag) => flags.has(flag)));
  setCheckboxValue(form, "processed", ["biscuits", "sweets", "bakery_items", "chips", "fried_snacks"].some((flag) => flags.has(flag)));
}

function foodFlags(row: FoodLog) {
  const aiFlags = parseJsonList(row.ai_risk_flags);
  const manualFlags = [row.processed && "processed", row.direct_sugar && "sugar", row.refined && "refined"].filter(Boolean).map(String);
  const flags = aiFlags.length ? aiFlags : manualFlags;
  return flags.join(", ") || "-";
}

function parseJsonList(value: string | null) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function ReminderTable({ rows, editRow, deleteRow }: { rows: Reminder[]; editRow: (row: Reminder) => void; deleteRow: (row: Reminder) => void }) {
  return <Table headers={["Edit", "Delete", "Title", "Category", "Due", "Cadence", "Channel", "Done"]} rows={rows.map((row) => [
    <button className="button mini secondary" type="button" onClick={() => editRow(row)}>Edit</button>,
    <button className="button mini danger" type="button" onClick={() => deleteRow(row)}>Delete</button>,
    row.title,
    row.category,
    withDay(row.due_date),
    row.cadence ?? "-",
    row.channel,
    row.completed ? "yes" : "no",
  ])} />;
}

type TodaySplitTableProps<T> = {
  rows: T[];
  getDate: (row: T) => string | null | undefined;
  renderTable: (rows: T[]) => React.ReactNode;
  getCategory?: (row: T) => string | null | undefined;
  categoryOrder?: string[];
};

function TodaySplitTable<T>({ rows, getDate, renderTable, getCategory, categoryOrder = [] }: TodaySplitTableProps<T>) {
  const today = isoDate();
  const todayRows = rows.filter((row) => getDate(row) === today);
  const otherRows = rows.filter((row) => getDate(row) !== today);
  const otherGroups = getCategory && otherRows.length ? groupRowsByCategory(otherRows, getCategory, categoryOrder) : [];

  return (
    <div className="split-log-section section">
      <div>
        <h3>Today</h3>
        {renderTable(todayRows)}
      </div>
      <div>
        <h3>Earlier</h3>
        {otherGroups.length ? (
          <div className="log-category-groups">
            {otherGroups.map((group) => (
              <div className="log-category-group" key={group.label}>
                <h4>{group.label}</h4>
                {renderTable(group.rows)}
              </div>
            ))}
          </div>
        ) : renderTable(otherRows)}
      </div>
    </div>
  );
}

function groupRowsByCategory<T>(rows: T[], getCategory: (row: T) => string | null | undefined, categoryOrder: string[]) {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const label = formatCategoryLabel(getCategory(row));
    groups.set(label, [...(groups.get(label) ?? []), row]);
  }

  const order = new Map(categoryOrder.map((category, index) => [category, index]));
  return Array.from(groups.entries())
    .sort(([left], [right]) => {
      const leftOrder = order.get(left) ?? Number.MAX_SAFE_INTEGER;
      const rightOrder = order.get(right) ?? Number.MAX_SAFE_INTEGER;
      if (leftOrder !== rightOrder) return leftOrder - rightOrder;
      return left.localeCompare(right);
    })
    .map(([label, groupRows]) => ({ label, rows: groupRows }));
}

function formatCategoryLabel(value: string | null | undefined) {
  const label = value?.trim();
  if (!label) return "Other";
  return label.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function Table({ headers, rows, className = "" }: { headers: string[]; rows: React.ReactNode[][]; className?: string }) {
  return (
    <div className="table-wrap section">
      <table className={className}>
        <thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
        <tbody>
          {rows.length ? rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) => {
                const header = headers[cellIndex];
                const isAction = header === "Edit" || header === "Delete";
                return <td className={isAction ? "table-action" : undefined} data-label={header} key={cellIndex}>{cell}</td>;
              })}
            </tr>
          )) : <tr><td colSpan={headers.length}>No logs yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}
