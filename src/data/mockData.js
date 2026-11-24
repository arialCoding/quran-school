import { ROUTES } from '../constants/routes';

export const GROUPS = [
  { id: 'g1', name: 'حلقة النور', level: 'المستوى الأول', teacher: 'الأستاذة سارة' },
  { id: 'g2', name: 'حلقة الفجر', level: 'المستوى الثاني', teacher: 'الشيخ عمر' },
  { id: 'g3', name: 'حلقة الفرقان', level: 'المستوى الثالث', teacher: 'الشيخ خالد' },
];

export const STATUS = {
  present: { label: 'حاضر', tone: 'success' },
  absent: { label: 'غائب', tone: 'danger' },
  late: { label: 'متأخر', tone: 'warning' },
};

export const mockSupervisorProfile = {
  name: 'أحمد بن يوسف',
  firstName: 'أحمد',
  role: 'مدير المدرسة',
  email: 'admin@quran-school.dz',
  schoolName: 'مدرسة القرآن',
  schoolSubtitle: 'إدارة مدرسة تحفيظ القرآن',
};

export const mockCurrentDate = {
  gregorian: 'السبت، 10 أكتوبر 2026',
  hijri: '28 ربيع الآخر 1448 هـ',
};

export const mockDashboardStats = [
  {
    id: 'students',
    label: 'إجمالي الطلاب',
    value: '48',
    badgeText: '48',
    icon: 'users',
    tone: 'emerald',
    trend: '2% عن الأسبوع الماضي',
    trendType: 'up',
  },
  {
    id: 'teachers',
    label: 'المعلمون',
    value: '6',
    badgeText: '6',
    icon: 'teachers',
    tone: 'indigo',
    trend: '1 معلم جديد',
    trendType: 'up',
  },
  {
    id: 'groups',
    label: 'المجموعات',
    value: '5',
    badgeText: '5',
    icon: 'groups',
    tone: 'amber',
    trend: 'دون تغيير',
    trendType: 'neutral',
  },
  {
    id: 'attendance',
    label: 'نسبة الحضور اليوم',
    value: '92%',
    badgeText: '%',
    icon: 'attendance',
    tone: 'emerald',
    trend: '5% عن الأسبوع الماضي',
    trendType: 'up',
  },
];

export const mockWeeklyAttendance = {
  current: [
    { day: 'السبت', percentage: 92, present: 44, absent: 3, late: 1, total: 48, isToday: true },
    { day: 'الأحد', percentage: 95, present: 46, absent: 2, late: 0, total: 48, isToday: false },
    { day: 'الاثنين', percentage: 96, present: 46, absent: 1, late: 1, total: 48, isToday: false },
    { day: 'الثلاثاء', percentage: 94, present: 45, absent: 2, late: 1, total: 48, isToday: false },
    { day: 'الأربعاء', percentage: 93, present: 45, absent: 3, late: 0, total: 48, isToday: false },
    { day: 'الخميس', percentage: 97, present: 47, absent: 1, late: 0, total: 48, isToday: false },
    { day: 'الجمعة', percentage: 94, present: 45, absent: 2, late: 1, total: 48, isToday: false },
  ],
  previous: [
    { day: 'السبت', percentage: 87, present: 42, absent: 5, late: 1, total: 48, isToday: false },
    { day: 'الأحد', percentage: 90, present: 43, absent: 4, late: 1, total: 48, isToday: false },
    { day: 'الاثنين', percentage: 91, present: 44, absent: 3, late: 1, total: 48, isToday: false },
    { day: 'الثلاثاء', percentage: 89, present: 43, absent: 4, late: 1, total: 48, isToday: false },
    { day: 'الأربعاء', percentage: 92, present: 44, absent: 3, late: 1, total: 48, isToday: false },
    { day: 'الخميس', percentage: 93, present: 45, absent: 2, late: 1, total: 48, isToday: false },
    { day: 'الجمعة', percentage: 88, present: 42, absent: 5, late: 1, total: 48, isToday: false },
  ],
};

export const mockDailyAttendance = {
  rate: 92,
  total: 48,
  present: 44,
  absent: 3,
  late: 1,
};

export const mockRecentActivity = [
  {
    id: 1,
    name: 'يوسف رحماني',
    group: 'المستوى الثاني',
    teacher: 'الشيخ عمر',
    surah: 'سورة الملك',
    ayah: 'الآية 15',
    hifzProgress: 68,
    guardianPhone: '0550 14 28 91',
    activity: 'حفظ سورة الملك - الآيات 1-15',
    status: 'حاضر',
    statusTone: 'success',
    time: '08:15',
    avatarVariant: 'boy',
    avatarPalette: 'amber',
  },
  {
    id: 2,
    name: 'فاطمة زهور',
    group: 'المستوى الأول',
    teacher: 'الأستاذة سارة',
    surah: 'سورة النبأ',
    ayah: 'الآية 24',
    hifzProgress: 42,
    guardianPhone: '0552 87 40 12',
    activity: 'إشعار غياب مسجل من الحلقة',
    status: 'غائب',
    statusTone: 'danger',
    time: '—',
    avatarVariant: 'girl',
    avatarPalette: 'sky',
  },
  {
    id: 3,
    name: 'أحمد بن سعيد',
    group: 'المستوى الثالث',
    teacher: 'الشيخ خالد',
    surah: 'سورة يس',
    ayah: 'الآية 48',
    hifzProgress: 84,
    guardianPhone: '0661 33 19 05',
    activity: 'مراجعة جزء عمّ مع الشيخ خالد',
    status: 'متأخر',
    statusTone: 'warning',
    time: '08:25',
    avatarVariant: 'boy',
    avatarPalette: 'rose',
  },
  {
    id: 4,
    name: 'مريم بوجو',
    group: 'المستوى الثاني',
    teacher: 'الشيخ عمر',
    surah: 'سورة القلم',
    ayah: 'الآية 32',
    hifzProgress: 61,
    guardianPhone: '0770 91 54 38',
    activity: 'تسميع سورة القلم - تقييم ممتاز',
    status: 'حاضر',
    statusTone: 'success',
    time: '08:07',
    avatarVariant: 'girl',
    avatarPalette: 'violet',
  },
  {
    id: 5,
    name: 'إبراهيم قادري',
    group: 'المستوى الأول',
    teacher: 'الأستاذة سارة',
    surah: 'سورة التكوير',
    ayah: 'الآية 29',
    hifzProgress: 35,
    guardianPhone: '0554 62 08 77',
    activity: 'سداد الرسوم الشهرية - أكتوبر',
    status: 'حاضر',
    statusTone: 'success',
    time: '08:02',
    avatarVariant: 'boy',
    avatarPalette: 'emerald',
  },
];

export const mockQuickActions = [
  {
    id: 'register-student',
    label: 'تسجيل طالب جديد',
    path: ROUTES.STUDENTS,
    icon: 'user-plus',
    tone: 'emerald',
  },
  {
    id: 'record-attendance',
    label: 'تسجيل حضور يومي',
    path: ROUTES.ATTENDANCE,
    icon: 'check',
    tone: 'indigo',
  },
  {
    id: 'add-hifz',
    label: 'إضافة حصة حفظ',
    path: ROUTES.QURAN_PROGRESS,
    icon: 'book',
    tone: 'amber',
  },
  {
    id: 'record-payment',
    label: 'تسجيل دفعة مالية',
    path: ROUTES.PAYMENTS,
    icon: 'wallet',
    tone: 'rose',
  },
];

export const mockAlerts = [
  {
    id: 1,
    title: 'مدفوعات متأخرة',
    description: '3 طلاب لم يسددوا الرسوم',
    time: 'منذ 20 دقيقة',
    type: 'danger',
    unread: true,
  },
  {
    id: 2,
    title: 'انتهاء صلاحية بطاقة الحفظ',
    description: 'طالب بمستوى ثانٍ',
    time: 'منذ ساعة',
    type: 'warning',
    unread: true,
  },
  {
    id: 3,
    title: 'تمت إضافة معلم جديد',
    description: 'انضم أستاذ جديد إلى المدرسة',
    time: 'منذ 3 ساعات',
    type: 'success',
    unread: true,
  },
  {
    id: 4,
    title: 'تقرير الحضور الأسبوعي جاهز',
    description: 'يمكنك الاطلاع عليه الآن',
    time: 'اليوم 08:00',
    type: 'info',
    unread: false,
  },
  {
    id: 5,
    title: 'تحديث جدول حلقة المستوى الثالث',
    description: 'تم تعديل موعد المراجعة إلى الساعة 16:30',
    time: 'أمس',
    type: 'info',
    unread: false,
  },
  {
    id: 6,
    title: 'اكتمال سعة مجموعة الفجر',
    description: 'بلغت المجموعة الحد الأقصى المسجل (15 طالباً)',
    time: 'منذ يومين',
    type: 'warning',
    unread: false,
  },
];
