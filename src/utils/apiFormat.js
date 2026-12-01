export const ATTENDANCE_STATUS = {
  PRESENT: { label: 'حاضر', variant: 'success' },
  ABSENT: { label: 'غائب', variant: 'danger' },
  LATE: { label: 'متأخر', variant: 'warning' },
  EXCUSED: { label: 'بعذر', variant: 'info' },
};

export const MEMORIZATION_TYPE = {
  NEW: { label: 'حفظ جديد', variant: 'success' },
  REVISION: { label: 'مراجعة', variant: 'info' },
};

export const ENROLLMENT_STATUS = {
  ACTIVE: { label: 'نشط', variant: 'success' },
  COMPLETED: { label: 'منتهٍ', variant: 'neutral' },
};

export const SCHOOL_LEVELS = [
  'ابتدائي',
  'متوسط',
  'ثانوي',
  'جامعي',
  'غير متمدرس',
];

export function fullName(person) {
  if (!person) return '';
  return [person.firstName, person.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();
}

export function studentName(student) {
  return fullName(student) || `طالب #${student?.id ?? ''}`;
}

export function teacherName(teacher) {
  return fullName(teacher) || `معلم #${teacher?.id ?? ''}`;
}

export function groupTeacherNames(group) {
  if (!Array.isArray(group?.teachers) || group.teachers.length === 0) {
    return '—';
  }

  return group.teachers.map(teacherName).join('، ');
}

export function groupAgeRange(group) {
  if (!group) return '—';
  if (group.minAge == null && group.maxAge == null) return '—';
  return `${group.minAge ?? '—'}–${group.maxAge ?? '—'} سنة`;
}

export function groupCapacityLabel(group) {
  return `${group?.currentCapacity ?? 0}/${group?.maxCapacity ?? 0}`;
}

export function groupCapacityPercent(group) {
  const max = Number(group?.maxCapacity) || 0;
  const current = Number(group?.currentCapacity) || 0;

  if (max <= 0) return 0;
  return Math.min(100, Math.round((current / max) * 100));
}

export function getActiveEnrollment(enrollments = []) {
  if (!Array.isArray(enrollments)) return null;

  return (
    enrollments.find((item) => item.status === 'ACTIVE') ??
    enrollments.find((item) => !item.endDate) ??
    null
  );
}

export function getTodayAttendance(records = []) {
  if (!Array.isArray(records) || records.length === 0) return null;

  return [...records].sort((a, b) =>
    String(b.sessionDate ?? '').localeCompare(String(a.sessionDate ?? ''))
  )[0];
}

export function parseDate(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value !== 'string' || !value) return null;

  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00`
    : value;
  const date = new Date(normalized);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function toISODate(value = new Date()) {
  const date =
    value instanceof Date ? value : parseDate(value) || new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function startOfMonthISO(date = new Date()) {
  return toISODate(new Date(date.getFullYear(), date.getMonth(), 1));
}

export function currentMonthYear() {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

export function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

// Saturday is the start of the school week in Algeria.
export function startOfWeek(date = new Date()) {
  const next = new Date(date);
  const day = next.getDay();
  const diff = (day + 1) % 7;

  next.setDate(next.getDate() - diff);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function weekDays(offsetWeeks = 0) {
  const start = startOfWeek();
  start.setDate(start.getDate() + offsetWeeks * 7);

  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(start, index);

    return {
      date: toISODate(date),
      label: new Intl.DateTimeFormat('ar-DZ', {
        weekday: 'long',
      }).format(date),
      shortLabel: new Intl.DateTimeFormat('ar-DZ', {
        weekday: 'short',
      }).format(date),
      isToday: toISODate(date) === todayISO(),
    };
  });
}

export function formatDate(value) {
  const date = parseDate(value);
  if (!date) return value ? String(value) : '—';

  return new Intl.DateTimeFormat('ar-DZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value) {
  const date = parseDate(value);
  if (!date) return value ? String(value) : '—';

  return new Intl.DateTimeFormat('ar-DZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatMonthName(month, year = new Date().getFullYear()) {
  const numeric = Number(month);
  if (!numeric) return '—';

  return new Intl.DateTimeFormat('ar-DZ', { month: 'long' }).format(
    new Date(year, numeric - 1, 1)
  );
}

export function formatNumber(value, fallback = '0') {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return numeric.toLocaleString('ar-DZ');
}

export function formatMoney(minor, currency = 'DZD') {
  if (minor === undefined || minor === null || minor === '') return '—';

  const numeric = Number(minor);
  if (!Number.isFinite(numeric)) return '—';

  try {
    return new Intl.NumberFormat('ar-DZ', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(numeric / 100);
  } catch {
    return `${(numeric / 100).toLocaleString('ar-DZ')} ${currency}`;
  }
}

export function toMinorUnits(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return 0;
  return Math.round(numeric * 100);
}

export function fromMinorUnits(minor) {
  const numeric = Number(minor);
  if (!Number.isFinite(numeric)) return 0;
  return numeric / 100;
}

export function sumAttendanceStats(statsList = []) {
  const totals = {
    totalSessions: 0,
    totalRecords: 0,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    attended: 0,
    eligible: 0,
    attendanceRate: 0,
    total: 0,
  };

  for (const stats of statsList) {
    if (!stats) continue;

    totals.totalSessions += Number(stats.totalSessions) || 0;
    totals.totalRecords += Number(stats.totalRecords) || 0;
    totals.present += Number(stats.present) || 0;
    totals.absent += Number(stats.absent) || 0;
    totals.late += Number(stats.late) || 0;
    totals.excused += Number(stats.excused) || 0;
  }

  totals.attended = totals.present + totals.late;
  totals.eligible = totals.present + totals.absent + totals.late;
  totals.attendanceRate =
    totals.eligible > 0
      ? Math.round((totals.attended / totals.eligible) * 10000) / 100
      : 0;
  totals.total = totals.totalRecords;

  return totals;
}

export function extractItems(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;

  if (data && typeof data === 'object') {
    for (const value of Object.values(data)) {
      if (Array.isArray(value)) return value;
    }
  }

  return [];
}

export function formatVerseRange(record) {
  if (!record) return '—';

  const start = `${record.startSurahNumber}:${record.startVerse}`;
  const end = `${record.endSurahNumber}:${record.endVerse}`;

  return start === end ? start : `${start} – ${end}`;
}

export function getErrorMessage(error, fallback = 'تعذر إكمال الطلب.') {
  if (!error) return fallback;
  if (typeof error === 'string') return error;
  return error.message || error.error?.message || fallback;
}

export function todayDateInfo() {
  const now = new Date();

  try {
    return {
      gregorian: new Intl.DateTimeFormat('ar-DZ', {
        dateStyle: 'full',
      }).format(now),
      hijri: new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
        dateStyle: 'long',
      }).format(now),
    };
  } catch {
    return {
      gregorian: now.toLocaleDateString(),
      hijri: '',
    };
  }
}