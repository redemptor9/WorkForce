export type RoleKey =
    | 'platform_admin'
    | 'org_admin'
    | 'hr'
    | 'site_manager'
    | 'team_lead'
    | 'employee'
    | 'contractor'
    | 'auditor';

export type RoleInfo = { value: RoleKey; label: string; scope: string };

export type Workspace = {
    organisation: string;
    site: string;
    team: string;
    template: string;
    country: string;
    currency: string;
    timezone: string;
    today: string;
    terms: { shift: string; employee: string };
    role: RoleInfo;
    abilities: string[];
    roles: RoleInfo[];
    industry: IndustryInfo;
    industries: IndustryInfo[];
    vocabulary: Record<string, string>;
};

export type IndustryInfo = {
    value: string;
    label: string;
    summary: string;
    output: string;
};

export type Certification = { name: string; expires: string };

export type Employee = {
    id: number;
    name: string;
    role: string;
    group: 'nurse' | 'hca';
    grade: string;
    rate: number;
    contractHours: number;
    type: string;
    phone: string | null;
    certifications: Certification[];
    lastLeaveDaysAgo: number | null;
};

export type ShiftCode = 'D' | 'N' | 'E' | 'C';

export type ShiftType = {
    code: ShiftCode;
    name: string;
    start: string;
    end: string;
    hours: number;
    kind: 'day' | 'night' | 'oncall';
};

export type Shift = {
    id: string;
    employeeId: number | null;
    date: string;
    type: ShiftCode;
    status: 'draft' | 'published' | 'open';
};

export type RosterDay = {
    date: string;
    label: string;
    dayOfMonth: string;
    isToday: boolean;
    isWeekend: boolean;
    census: number;
};

export type RosterRules = {
    minRestHours: number;
    maxConsecutiveNights: number;
    maxWeeklyHours: number;
    nightPremium: number;
    weekendPremium: number;
    dayRatio: number;
    nightRatio: number;
    hcaPerShift: number;
};

export type Absence = { employeeId: number; date: string; kind: string };

export type Roster = {
    weekStart: string;
    weekLabel: string;
    days: RosterDay[];
    shifts: Shift[];
    absences: Absence[];
    budget: number;
    rules: RosterRules;
};

export type Insight = {
    id: string;
    kind: 'cover' | 'wellbeing' | 'leave' | 'forecast';
    title: string;
    summary: string;
    action: string;
    confidence: number;
    why: string[];
    candidates: { employeeId: number; score: number; reasons: string[] }[];
};

export type AttendanceRow = {
    employeeId: number;
    shift: string;
    scheduledStart: string;
    status: 'on_time' | 'late' | 'missed' | 'flagged' | 'upcoming';
    in: string | null;
    out: string | null;
    method: string | null;
    verified: boolean;
    flag: string | null;
};

export type Timesheet = {
    employeeId: number;
    period: string;
    scheduled: number;
    worked: number;
    overtime: number;
    nightHours: number;
    weekendHours: number;
    exceptions: string[];
    status: 'pending' | 'approved';
};

export type LeaveType = { code: string; name: string; color: string };

export type LeaveRequest = {
    id: number;
    employeeId: number;
    type: string;
    start: string;
    end: string;
    days: number;
    status: 'pending' | 'approved' | 'declined';
    reason: string | null;
    submitted: string;
    attachment: string | null;
    approvers: string[];
};

export type LeaveBalance = {
    type: string;
    entitled: number;
    accrued: number;
    taken: number;
    pending: number;
    carryOver: number;
    expires: string | null;
};

export type LeaveData = {
    types: LeaveType[];
    requests: LeaveRequest[];
    balances: LeaveBalance[];
    holidays: { date: string; name: string }[];
    minimumCover: number;
    teamSize: number;
};

export type SelfService = {
    employeeId: number;
    payEstimate: {
        gross: number;
        hours: number;
        premiums: number;
        period: string;
    };
    announcements: { title: string; from: string; ago: string; ack: boolean }[];
    openShifts: {
        date: string;
        shift: string;
        team: string;
        premium: string;
    }[];
};

export type OutputDay = {
    date: string;
    label: string;
    patients: number;
    careHours: number;
    tasks: number;
};

export type OutputPerson = {
    employeeId: number;
    shifts: number;
    patients: number;
    tasks: number;
    notesOnTime: number;
    incidents: number;
};

export type OutputData = {
    period: string;
    targetChppd: number;
    days: OutputDay[];
    people: OutputPerson[];
};

export type Incentive = {
    id: number;
    name: string;
    rule: string;
    budget: number;
    spent: number;
    earners: [number, number][];
};

export type PayData = {
    period: string;
    payDate: string;
    multipliers: { overtime: number; night: number; weekend: number };
    incentives: Incentive[];
};

export type Channel = {
    id: string;
    name: string;
    kind: 'announcement' | 'team';
    members: number;
    unread: number;
};

export type Message = {
    id: number;
    channel: string;
    authorId: number | null;
    author?: string;
    body: string;
    at: string;
    ack?: { required: boolean; done: number; of: number };
    swap?: { status: 'open' | 'taken' };
};

export type Rule = {
    id: string;
    name: string;
    value: number | null;
    unit: string | null;
    severity: 'block' | 'warn';
    enabled: boolean;
    source: string;
};

export type RuleGroup = { name: string; rules: Rule[] };

export type Tenant = {
    id: number;
    name: string;
    industry: string;
    tier: string;
    country: string;
    employees: number;
    sites: number;
    plan: string;
    mrr: number;
    status: 'active' | 'trial' | 'past_due';
    since: string;
};

export type AuditEvent = {
    id: number;
    at: string;
    actor: string;
    category: string;
    action: string;
    entity: string;
    before: string | null;
    after: string | null;
    reason: string | null;
    ai: boolean;
};

export type Integration = {
    id: string;
    name: string;
    category: string;
    summary: string;
    connected: boolean;
};

export type ForecastDay = {
    date: string;
    label: string;
    forecast: number;
    low: number;
    high: number;
    needed: number;
    scheduled: number;
    drivers: string[];
};

export type RosterOption = {
    id: string;
    name: string;
    cost: number;
    gaps: number;
    overtime: number;
    fatigue: 'Low' | 'Medium' | 'High';
    summary: string;
    recommended?: boolean;
};

export type ForecastData = {
    week: string;
    accuracy: number;
    days: ForecastDay[];
    signals: string[];
    options: RosterOption[];
};

export type CustomRule = {
    id: number;
    when: string;
    whenValue: string;
    if: string;
    ifValue: string;
    action: string;
    actionValue: string;
    enabled: boolean;
};
