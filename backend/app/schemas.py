from datetime import date, datetime, time
from typing import Any, Literal

from pydantic import BaseModel, Field, field_validator, model_validator


def validate_log_entry_date(value: date) -> date:
    today = date.today()
    oldest_allowed = today.fromordinal(today.toordinal() - 2)
    if value < oldest_allowed:
        raise ValueError("Entry date can be at most 2 days before today")
    if value > today:
        raise ValueError("Entry date cannot be in the future")
    return value


class UserProfileOut(BaseModel):
    id: int
    name: str
    email: str | None
    role: str
    must_change_password: bool
    current_weight_kg: float
    daily_calorie_target: float
    bp_medication: str
    coaching_tone: str
    fasting_plan: str
    enabled_modules: str
    notes: str | None

    model_config = {"from_attributes": True}


class UserProfileUpdate(BaseModel):
    name: str | None = None
    email: str | None = None
    role: str | None = None
    current_weight_kg: float | None = None
    daily_calorie_target: float | None = None
    bp_medication: str | None = None
    coaching_tone: str | None = None
    fasting_plan: str | None = None
    enabled_modules: str | None = None
    notes: str | None = None


class AdminUserCreate(BaseModel):
    name: str
    email: str
    role: str = "user"
    default_password: str = Field(min_length=8)
    current_weight_kg: float = 118.0
    daily_calorie_target: float = 1800.0
    bp_medication: str = ""
    coaching_tone: str = "firm_practical"
    fasting_plan: str = "16:8"
    enabled_modules: str = '["health","food","exercise","sleep","career","bad_habits","reminders","journal","expense_tracker","meds"]'
    notes: str | None = None


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    token: str
    user: UserProfileOut


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8)


class ForgotPasswordRequest(BaseModel):
    email: str


class ForgotPasswordResponse(BaseModel):
    message: str
    reset_token: str | None = None


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8)


class AdminPasswordResetRequest(BaseModel):
    new_password: str = Field(min_length=8)


class DailyCheckInCreate(BaseModel):
    user_id: int | None = None
    entry_date: date = Field(default_factory=date.today)
    feeling: str | None = Field(default=None, max_length=120)
    mood: int | None = Field(default=None, ge=1, le=10)
    energy: int | None = Field(default=None, ge=1, le=10)
    stress: int | None = Field(default=None, ge=1, le=10)
    day_rating: int | None = Field(default=None, ge=1, le=10)
    gratitude: str | None = None
    journal_notes: str | None = None
    notes: str | None = None


class DailyCheckInOut(DailyCheckInCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class DailyChecklistItemOut(BaseModel):
    id: int
    user_id: int
    entry_date: date
    item_key: str
    label: str
    completed: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class DailyChecklistItemUpdate(BaseModel):
    completed: bool


class HealthMetricCreate(BaseModel):
    user_id: int | None = None
    entry_date: date = Field(default_factory=date.today)
    measurement_time: time | None = None
    weight_kg: float | None = None
    systolic_bp: int | None = None
    diastolic_bp: int | None = None
    blood_sugar: float | None = None
    sugar_context: str | None = None
    body_fat_percent: float | None = None
    muscle_percent: float | None = None
    visceral_fat: float | None = None
    body_age: float | None = None
    bmr: float | None = None
    bmi: float | None = None
    shite_count: int | None = Field(default=None, ge=0, le=100)
    notes: str | None = None


class HealthMetricOut(HealthMetricCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class HabitLogCreate(BaseModel):
    user_id: int | None = None
    entry_date: date = Field(default_factory=date.today)
    habit_time: time | None = None
    category: str
    name: str
    value: float | None = None
    unit: str | None = None
    target: float | None = None
    completed: bool = False
    notes: str | None = None


class HabitLogOut(HabitLogCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class FoodLogCreate(BaseModel):
    user_id: int | None = None
    entry_date: date = Field(default_factory=date.today)
    meal_time: time | None = None
    meal_type: str
    food_item: str = ""
    post_meal_walk_meters: float | None = Field(default=None, ge=0, le=50000)
    fasting_type: str | None = None
    fasting_hours: float | None = Field(default=None, ge=0, le=48)
    eating_window_hours: float | None = Field(default=None, ge=0, le=24)
    quantity_grams: float | None = None
    calories: float | None = None
    protein: float | None = None
    carbs: float | None = None
    fat: float | None = None
    fibre: float | None = None
    quality_score: int | None = Field(default=None, ge=0, le=100)
    processed: bool = False
    direct_sugar: bool = False
    refined: bool = False
    ai_enriched: bool = False
    ai_ingredients: str | None = None
    ai_risk_flags: str | None = None
    ai_notes: str | None = None
    notes: str | None = None


class FoodLogOut(FoodLogCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class FoodAnalyzeRequest(BaseModel):
    meal_type: str = ""
    food_item: str
    notes: str | None = None


class FoodAnalyzeOut(BaseModel):
    quantity_grams: float | None = None
    calories: float | None = None
    protein: float | None = None
    carbs: float | None = None
    fat: float | None = None
    fibre: float | None = None
    quality_score: int | None = None
    comments: str = ""
    ai_risk_flags: list[str] = []
    ai_ingredients: list[dict[str, Any]] = []


class FinanceSnapshotCreate(BaseModel):
    user_id: int | None = None
    entry_date: date = Field(default_factory=date.today)
    kind: str
    name: str
    value: float = 0
    liability_value: float = 0
    monthly_cashflow: float | None = None
    renewal_date: date | None = None
    notes: str | None = None


class FinanceSnapshotOut(FinanceSnapshotCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ExpenseLogCreate(BaseModel):
    user_id: int | None = None
    expense_date: date = Field(default_factory=date.today)
    expense_time: time | None = None
    expense: str
    expense_type: str
    expense_category: str
    expense_mode: str
    cost: float = Field(default=0, ge=0)
    notes: str | None = None


class ExpenseLogOut(ExpenseLogCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class MedLogCreate(BaseModel):
    user_id: int | None = None
    med_date: date = Field(default_factory=date.today)
    med_time: time | None = None
    med_name: str
    notes: str | None = None


class MedLogOut(MedLogCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ReminderCreate(BaseModel):
    user_id: int | None = None
    title: str
    category: str
    due_date: date | None = None
    cadence: str | None = None
    channel: str = "app"
    completed: bool = False
    notes: str | None = None


class ReminderOut(ReminderCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class TradeJournalEntryCreate(BaseModel):
    user_id: int | None = None
    entry_date: date = Field(default_factory=date.today)
    trade_type: str
    outcome: str
    amount: float = Field(default=0, ge=0)
    how_i_felt: str | None = None
    what_happened: str | None = None
    lessons_learnt: str | None = None
    comments: str | None = None


class TradeJournalEntryOut(TradeJournalEntryCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class TradeLessonsInsightOut(BaseModel):
    lessons: list[str]
    source_count: int
    ai_generated: bool


class TodoTaskCreate(BaseModel):
    user_id: int | None = None
    parent_task_id: int | None = None
    recurring_task_id: int | None = None
    task: str
    task_start: date | None = None
    task_due: date | None = None
    task_type: str
    task_category: str
    task_group: str
    task_status: str = "Open"
    task_comments: str | None = None


class TodoTaskOut(TodoTaskCreate):
    id: int
    completed_at: datetime | None = None
    last_follow_up_at: datetime | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class RecurringTaskCreate(BaseModel):
    user_id: int | None = None
    task: str
    task_type: str
    task_category: str
    task_group: str
    task_status: str = "Open"
    task_comments: str | None = None
    frequency: str
    day_of_week: str | None = None
    day_of_month: int | None = Field(default=None, ge=1, le=31)
    month_of_year: int | None = Field(default=None, ge=1, le=12)


class RecurringTaskOut(RecurringTaskCreate):
    id: int
    task_due: date | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class GymAttendanceUpdate(BaseModel):
    bhumika: bool = False
    shyam: bool = False
    laya: bool = False
    comments: str | None = None


class GymAttendanceOut(GymAttendanceUpdate):
    id: int
    user_id: int
    entry_date: date

    model_config = {"from_attributes": True}


HabitStatus = Literal["clean", "slipped", "done"]


class HabitTrackerDayUpdate(BaseModel):
    statuses: dict[str, HabitStatus] = Field(default_factory=dict)
    steps: int | None = Field(default=None, ge=0, le=200000)
    dont_comments: str | None = None
    do_comments: str | None = None


class HabitTrackerDayOut(HabitTrackerDayUpdate):
    id: int
    user_id: int
    entry_date: date


class HabitTrackerSettingsUpdate(BaseModel):
    steps_start_date: date
    steps_start_target: int = Field(ge=0, le=200000)
    steps_daily_increment: int = Field(ge=0, le=10000)


class HabitTrackerSettingsOut(HabitTrackerSettingsUpdate):
    model_config = {"from_attributes": True}


class HabitStreakOut(BaseModel):
    habit: str
    kind: Literal["dont", "do", "steps"]
    current_streak: int
    best_streak: int
    last_slip: date | None = None
    # Steps only: rolling 7-day averages over the days that have a step count logged.
    week_avg: int | None = None
    week_target_avg: int | None = None
    week_days_logged: int = 0
    prev_week_avg: int | None = None
    prev_week_target_avg: int | None = None
    prev_week_days_logged: int = 0


class SupplementTestCreate(BaseModel):
    supplement: Literal["d3", "b12"] = "d3"
    test_date: date
    result_value: float | None = Field(default=None, ge=0)
    result_unit: str | None = "ng/mL"
    course_advised: bool = True
    notes: str | None = None

    @field_validator("test_date")
    @classmethod
    def not_in_future(cls, value: date) -> date:
        if value > date.today():
            raise ValueError("Test date cannot be in the future")
        return value


class SupplementTestOut(SupplementTestCreate):
    id: int
    user_id: int

    model_config = {"from_attributes": True}


class SupplementDoseOut(BaseModel):
    id: int
    med_date: date
    med_time: time | None = None
    med_name: str
    notes: str | None = None
    interval_days: int | None = None


class B12StatusOut(BaseModel):
    state: Literal["not_started", "not_yet", "due", "overdue"]
    last_date: date | None = None
    last_med_name: str | None = None
    days_since: int | None = None
    window_start: date | None = None
    window_end: date | None = None
    window_start_days: int
    window_end_days: int
    injections: list[SupplementDoseOut] = []


class D3CourseOut(BaseModel):
    course_number: int
    start_date: date
    end_date: date
    dose_count: int
    complete: bool
    doses: list[SupplementDoseOut]


class D3StatusOut(BaseModel):
    state: Literal["not_started", "in_course", "start_course", "awaiting_test", "monitoring"]
    course_doses: int
    current_dose_count: int = 0
    next_dose_date: date | None = None
    test_due_date: date | None = None
    last_dose_date: date | None = None
    latest_test: SupplementTestOut | None = None
    courses: list[D3CourseOut] = []
    tests: list[SupplementTestOut] = []


class SupplementStatusOut(BaseModel):
    today: date
    b12: B12StatusOut
    d3: D3StatusOut


class IdeaNoteCreate(BaseModel):
    category: str = Field(min_length=1, max_length=80)
    title: str | None = Field(default=None, max_length=200)
    idea: str = Field(min_length=1)

    @field_validator("category", "idea")
    @classmethod
    def not_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Cannot be blank")
        return value

    @field_validator("title")
    @classmethod
    def blank_title_is_none(cls, value: str | None) -> str | None:
        return (value or "").strip() or None


class IdeaNoteOut(IdeaNoteCreate):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class GymFeePaymentUpdate(BaseModel):
    paid: bool = False
    paid_date: date | None = None


class GymCycleOut(BaseModel):
    member: str
    cycle_number: int
    class_dates: list[date]
    count: int
    complete: bool
    fee_amount: float
    paid: bool
    paid_date: date | None = None


class DropdownOptionCreate(BaseModel):
    dropdown_key: str = Field(min_length=1, max_length=80)
    value: str = Field(min_length=1, max_length=160)
    label: str | None = Field(default=None, max_length=160)
    sort_order: int | None = None


class DropdownOptionUpdate(BaseModel):
    value: str | None = Field(default=None, min_length=1, max_length=160)
    label: str | None = Field(default=None, max_length=160)
    sort_order: int | None = None


class DropdownOptionOut(BaseModel):
    id: int
    dropdown_key: str
    value: str
    label: str
    sort_order: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ChallengeCreate(BaseModel):
    user_id: int | None = None
    title: str = "21 Day Challenge"
    start_date: date
    end_date: date
    target_weight_kg: float
    notes: str | None = None

    @model_validator(mode="after")
    def date_window(self) -> "ChallengeCreate":
        if self.end_date < self.start_date:
            raise ValueError("End date must be on or after start date")
        if (self.end_date - self.start_date).days > 60:
            raise ValueError("Challenge range cannot exceed 60 days")
        return self


class ChallengeOut(ChallengeCreate):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ChallengeDayOut(BaseModel):
    entry_date: date
    weight_kg: float | None = None
    sugar: float | None = None
    sugar_context: str | None = None
    sugar_time: time | None = None


class ChallengeReportOut(ChallengeOut):
    days: list[ChallengeDayOut]


class DailyConsolidatedReportOut(BaseModel):
    entry_date: date
    weight_kg: float | None = None
    bp: str | None = None
    sugar: float | None = None
    sugar_context: str | None = None
    sugar_time: time | None = None
    body_fat_percent: float | None = None
    muscle_percent: float | None = None
    visceral_fat: float | None = None
    body_age: float | None = None
    bmr: float | None = None
    bmi: float | None = None
    shite_count: int | None = None
    food_count: int = 0
    total_calories: float | None = None
    avg_quality_score: float | None = None
    food_items: list[str] = []
    food_flags: list[str] = []
    habits_done: int = 0
    habits_total: int = 0
    habit_items: list[str] = []
    med_items: list[str] = []
    expense_items: list[str] = []
    total_expenses: float | None = None
    finance_items: list[str] = []
    reminder_items: list[str] = []
    notes: list[str] = []


class CoachBrief(BaseModel):
    wins: list[str]
    risks: list[str]
    missing_logs: list[str]
    next_actions: list[str]


class DashboardOut(BaseModel):
    life_score: int
    accountability_score: int
    category_scores: dict[str, int]
    current_weight_kg: float | None
    latest_bp: str | None
    total_assets: float
    total_liabilities: float
    net_worth: float
    liquid_assets: float
    illiquid_assets: float
    monthly_investments: float
    monthly_expenses: float
    coach: CoachBrief


class ReportOut(BaseModel):
    period: str
    life_score: int
    accountability_score: int
    category_scores: dict[str, int]
    trends: list[str]
    risks: list[str]
    recommendations: list[str]
    finance_summary: dict[str, float]
    challenges: list[ChallengeReportOut] = []
    daily_reports: list[DailyConsolidatedReportOut] = []
