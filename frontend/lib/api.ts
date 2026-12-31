const configuredApiBase = process.env.NEXT_PUBLIC_API_BASE;
export const DEFAULT_USER_ID = 1;

export function apiBase() {
  if (configuredApiBase) return configuredApiBase;
  if (typeof window !== "undefined") {
    const port = window.location.protocol === "https:" ? 8443 : 8010;
    return `${window.location.protocol}//${window.location.hostname}:${port}`;
  }
  return "http://127.0.0.1:8010";
}

export type UserProfile = {
  id: number;
  name: string;
  email: string | null;
  role: "admin" | "user" | string;
  must_change_password: boolean;
  current_weight_kg: number;
  daily_calorie_target: number;
  bp_medication: string;
  coaching_tone: string;
  fasting_plan: string;
  enabled_modules: string;
  notes: string | null;
};

export type LoginResponse = {
  token: string;
  user: UserProfile;
};

export type CoachBrief = {
  wins: string[];
  risks: string[];
  missing_logs: string[];
  next_actions: string[];
};

export type Dashboard = {
  life_score: number;
  accountability_score: number;
  category_scores: Record<string, number>;
  current_weight_kg: number | null;
  latest_bp: string | null;
  total_assets: number;
  total_liabilities: number;
  net_worth: number;
  liquid_assets: number;
  illiquid_assets: number;
  monthly_investments: number;
  monthly_expenses: number;
  coach: CoachBrief;
};

export type DailyChecklistItem = {
  id: number;
  user_id: number;
  entry_date: string;
  item_key: string;
  label: string;
  completed: boolean;
  created_at: string;
};

export type DailyCheckIn = {
  id: number;
  user_id: number;
  entry_date: string;
  feeling: string | null;
  mood: number | null;
  energy: number | null;
  stress: number | null;
  day_rating: number | null;
  gratitude: string | null;
  journal_notes: string | null;
  notes: string | null;
  created_at: string;
};

export type HealthMetric = {
  id: number;
  entry_date: string;
  measurement_time: string | null;
  weight_kg: number | null;
  systolic_bp: number | null;
  diastolic_bp: number | null;
  blood_sugar: number | null;
  sugar_context: string | null;
  body_fat_percent: number | null;
  muscle_percent: number | null;
  visceral_fat: number | null;
  body_age: number | null;
  bmr: number | null;
  bmi: number | null;
  shite_count: number | null;
  notes: string | null;
};

export type HabitLog = {
  id: number;
  entry_date: string;
  habit_time: string | null;
  category: string;
  name: string;
  value: number | null;
  unit: string | null;
  target: number | null;
  completed: boolean;
  notes: string | null;
};

export type FoodLog = {
  id: number;
  entry_date: string;
  meal_time: string | null;
  meal_type: string;
  food_item: string;
  post_meal_walk_meters: number | null;
  fasting_type: string | null;
  fasting_hours: number | null;
  eating_window_hours: number | null;
  quantity_grams: number | null;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  fibre: number | null;
  quality_score: number | null;
  processed: boolean;
  direct_sugar: boolean;
  refined: boolean;
  ai_enriched: boolean;
  ai_ingredients: string | null;
  ai_risk_flags: string | null;
  ai_notes: string | null;
  notes: string | null;
};

export type FoodAnalysis = {
  quantity_grams: number | null;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  fibre: number | null;
  quality_score: number | null;
  comments: string;
  ai_risk_flags: string[];
  ai_ingredients: Record<string, unknown>[];
};

export type FinanceSnapshot = {
  id: number;
  entry_date: string;
  kind: string;
  name: string;
  value: number;
  liability_value: number;
  monthly_cashflow: number | null;
  renewal_date: string | null;
  notes: string | null;
};

export type ExpenseLog = {
  id: number;
  user_id: number;
  expense_date: string;
  expense_time: string | null;
  expense: string;
  expense_type: string;
  expense_category: string;
  expense_mode: string;
  cost: number;
  notes: string | null;
  created_at: string;
};

export type MedLog = {
  id: number;
  user_id: number;
  med_date: string;
  med_time: string | null;
  med_name: string;
  notes: string | null;
  created_at: string;
};

export type Reminder = {
  id: number;
  title: string;
  category: string;
  due_date: string | null;
  cadence: string | null;
  channel: string;
  completed: boolean;
  notes: string | null;
};

export type TradeJournalEntry = {
  id: number;
  user_id: number;
  entry_date: string;
  trade_type: string;
  outcome: string;
  amount: number;
  how_i_felt: string | null;
  what_happened: string | null;
  lessons_learnt: string | null;
  comments: string | null;
  created_at: string;
};

export type TradeLessonsInsight = {
  lessons: string[];
  source_count: number;
  ai_generated: boolean;
};

export type TodoTask = {
  id: number;
  user_id: number;
  parent_task_id: number | null;
  recurring_task_id: number | null;
  task: string;
  task_start: string | null;
  task_due: string | null;
  task_type: string;
  task_category: string;
  task_group: string;
  task_status: string;
  task_comments: string | null;
  completed_at: string | null;
  last_follow_up_at: string | null;
  created_at: string;
};

export type RecurringTask = {
  id: number;
  user_id: number;
  task: string;
  task_due: string | null;
  task_type: string;
  task_category: string;
  task_group: string;
  task_status: string;
  task_comments: string | null;
  frequency: string;
  day_of_week: string | null;
  day_of_month: number | null;
  month_of_year: number | null;
  created_at: string;
};

export type GymAttendance = {
  id: number;
  user_id: number;
  entry_date: string;
  bhumika: boolean;
  shyam: boolean;
  laya: boolean;
  comments: string | null;
};

export type GymCycle = {
  member: string;
  cycle_number: number;
  class_dates: string[];
  count: number;
  complete: boolean;
  fee_amount: number;
  paid: boolean;
  paid_date: string | null;
};

export type HabitStatus = "clean" | "slipped" | "done";

export type HabitTrackerDay = {
  id: number;
  user_id: number;
  entry_date: string;
  statuses: Record<string, HabitStatus>;
  steps: number | null;
  dont_comments: string | null;
  do_comments: string | null;
};

export type HabitTrackerSettings = {
  steps_start_date: string;
  steps_start_target: number;
  steps_daily_increment: number;
};

export type HabitStreak = {
  habit: string;
  kind: "dont" | "do" | "steps";
  current_streak: number;
  best_streak: number;
  last_slip: string | null;
  week_avg: number | null;
  week_target_avg: number | null;
  week_days_logged: number;
  prev_week_avg: number | null;
  prev_week_target_avg: number | null;
  prev_week_days_logged: number;
};

export type SupplementDose = {
  id: number;
  med_date: string;
  med_time: string | null;
  med_name: string;
  notes: string | null;
  interval_days: number | null;
};

export type SupplementTest = {
  id: number;
  user_id: number;
  supplement: "d3" | "b12";
  test_date: string;
  result_value: number | null;
  result_unit: string | null;
  course_advised: boolean;
  notes: string | null;
};

export type SupplementStatus = {
  today: string;
  b12: {
    state: "not_started" | "not_yet" | "due" | "overdue";
    last_date: string | null;
    last_med_name: string | null;
    days_since: number | null;
    window_start: string | null;
    window_end: string | null;
    window_start_days: number;
    window_end_days: number;
    injections: SupplementDose[];
  };
  d3: {
    state: "not_started" | "in_course" | "start_course" | "awaiting_test" | "monitoring";
    course_doses: number;
    current_dose_count: number;
    next_dose_date: string | null;
    test_due_date: string | null;
    last_dose_date: string | null;
    latest_test: SupplementTest | null;
    courses: { course_number: number; start_date: string; end_date: string; dose_count: number; complete: boolean; doses: SupplementDose[] }[];
    tests: SupplementTest[];
  };
};

export type IdeaNote = {
  id: number;
  user_id: number;
  category: string;
  title: string | null;
  idea: string;
  created_at: string;
  updated_at: string;
};

export type DropdownOption = {
  id: number;
  dropdown_key: string;
  value: string;
  label: string;
  sort_order: number;
  created_at: string;
};

export type Report = {
  period: string;
  life_score: number;
  accountability_score: number;
  category_scores: Record<string, number>;
  trends: string[];
  risks: string[];
  recommendations: string[];
  finance_summary: Record<string, number>;
  challenges: ChallengeReport[];
  daily_reports: DailyConsolidatedReport[];
};

export type DailyConsolidatedReport = {
  entry_date: string;
  weight_kg: number | null;
  bp: string | null;
  sugar: number | null;
  sugar_context: string | null;
  sugar_time: string | null;
  body_fat_percent: number | null;
  muscle_percent: number | null;
  visceral_fat: number | null;
  body_age: number | null;
  bmr: number | null;
  bmi: number | null;
  shite_count: number | null;
  food_count: number;
  total_calories: number | null;
  avg_quality_score: number | null;
  food_items: string[];
  food_flags: string[];
  habits_done: number;
  habits_total: number;
  habit_items: string[];
  med_items: string[];
  expense_items: string[];
  total_expenses: number | null;
  finance_items: string[];
  reminder_items: string[];
  notes: string[];
};

export type ChallengeReport = {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  target_weight_kg: number;
  notes: string | null;
  created_at: string;
  days: ChallengeDay[];
};

export type ChallengeDay = {
  entry_date: string;
  weight_kg: number | null;
  sugar: number | null;
  sugar_context: string | null;
  sugar_time: string | null;
};

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
  return response.json();
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
  return response.json();
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
  return response.json();
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
  return response.json();
}

export async function apiDelete(path: string): Promise<void> {
  const response = await fetch(`${apiBase()}${path}`, { method: "DELETE" });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
}

export async function apiDeleteAuth(path: string, token: string): Promise<void> {
  const response = await fetch(`${apiBase()}${path}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
}

export async function apiGetAuth<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
  return response.json();
}

export async function apiPostAuth<T>(path: string, body: unknown, token: string): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
  return response.json();
}

export async function apiPatchAuth<T>(path: string, body: unknown, token: string): Promise<T> {
  const response = await fetch(`${apiBase()}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }
  return response.json();
}

export function userPath(path: string, userId: number = DEFAULT_USER_ID) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}user_id=${userId}`;
}

async function errorMessage(response: Response) {
  try {
    const payload = await response.json();
    if (typeof payload.detail === "string") {
      return payload.detail;
    }
    if (Array.isArray(payload.detail)) {
      return payload.detail.map((item: { msg?: string }) => item.msg ?? JSON.stringify(item)).join(", ");
    }
  } catch {
    // Fall through to generic status message.
  }
  return `API request failed: ${response.status}`;
}
