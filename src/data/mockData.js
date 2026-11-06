
export const GROUPS = [
  { id: "noor", name: "حلقة النور", level: "المستوى الثاني", teacher: "الشيخ عمر" },
  { id: "fajr", name: "حلقة الفجر", level: "المستوى الأول", teacher: "الأستاذة سارة" },
  { id: "furqan", name: "حلقة الفرقان", level: "المستوى الثالث", teacher: "الشيخ خالد" },
];

export const STATUS = {
  present: { label: "حاضر", tone: "ok" },
  absent: { label: "غائب", tone: "bad" },
  late: { label: "متأخر", tone: "warn" },
};

export const STUDENTS = [
  { id: 1, name: "يوسف رحماني", group: "noor", progress: 72, status: "present", gender: "m", color: "#d9a441" },
  { id: 2, name: "فاطمة زهور", group: "fajr", progress: 40, status: "absent", gender: "f", color: "#3b5bb5" },
  { id: 3, name: "أحمد بن سعيد", group: "furqan", progress: 88, status: "late", gender: "m", color: "#c8404f" },
  { id: 4, name: "مريم بوجو", group: "noor", progress: 65, status: "present", gender: "f", color: "#7a3fc0" },
  { id: 5, name: "إبراهيم قادري", group: "fajr", progress: 30, status: "present", gender: "m", color: "#2b8fa3" },
  { id: 6, name: "خديجة مرابط", group: "furqan", progress: 92, status: "present", gender: "f", color: "#0f6b4a" },
  { id: 7, name: "عمر لعيبي", group: "noor", progress: 55, status: "present", gender: "m", color: "#d9a441" },
  { id: 8, name: "آية سعدي", group: "fajr", progress: 47, status: "present", gender: "f", color: "#3b5bb5" },
];
