import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  History,
  Loader2,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  SearchX,
  UserRound,
  X,
} from "lucide-react";
import PageBanner from "../../components/layout/PageBanner";
import { useMemorizationStore } from "../../stores/memorizationStore";
import {
  EVALUATION_SCALE,
  MEMORIZATION_TYPES,
  MEMORIZATION_TYPE_LABELS,
  SURAHS,
  formatRange,
  getSurah,
  verseRangeError,
} from "../../utils/quran";

// "متابعة الحفظ" — design/redesign/06-hifz.png
// Data: this page reads state and calls actions of stores/memorizationStore only (all API access lives in the store).
// Everything visual lives in this file (Modal, ProgressBar, StudentCard, SessionModal, HistoryModal).

const PAGE_SIZE = 12;
const HISTORY_PAGE_SIZE = 10;
const SEGMENTS = 30;
const ALL = "ALL";

const inputCls =
  "w-full rounded-xl border border-[#e6e1d4] bg-white px-3.5 py-2.5 text-[15px] text-[#14231b] outline-none transition focus:border-[#1a6b3f] focus:ring-2 focus:ring-[#1a6b3f]/25 disabled:bg-[#f5f3ee] disabled:text-[#6b756f]";
const primaryBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#14502f] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1a6b3f] focus:outline-none focus:ring-2 focus:ring-[#1a6b3f]/40 disabled:cursor-not-allowed disabled:opacity-60";
const ghostBtn =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#e6e1d4] bg-white px-5 py-2.5 text-sm font-bold text-[#14231b] transition hover:bg-[#f5f3ee] focus:outline-none focus:ring-2 focus:ring-[#1a6b3f]/25 disabled:opacity-60";

const AVATAR_COLORS = [
  "bg-[#f7dfe3] text-[#b3303a]",
  "bg-[#d8ede5] text-[#14502f]",
  "bg-[#f6ead0] text-[#a97d27]",
  "bg-[#e3e0f5] text-[#5b3fa8]",
  "bg-[#d9eef3] text-[#1f7a8c]",
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const todayISO = () => {
  // Local date: the backend rejects dates after the server's local "today".
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const formatDate = (iso) => {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("ar-DZ-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(
    new Date(y, m - 1, d)
  );
};

const studentName = (s) => `${s.firstName} ${s.lastName}`;

function errorText(err, fallback = "تعذّر تنفيذ العملية.") {
  if (!err) return fallback;
  // Works with the fetch-based ApiError and with axios-style errors.
  const apiError = err.response?.data?.error ?? err.error ?? err;
  const code = apiError.code ?? err.code;
  const status = err.status ?? err.response?.status;
  if (code === "NETWORK_ERROR" || code === "ERR_NETWORK") return "تعذّر الاتصال بخادم المدرسة.";
  if (code === "STUDENT_NOT_IN_GROUP") return "هذا الطالب غير مسجّل في الحلقة المختارة.";
  if (status === 401 || status === 403) return "ليست لديك صلاحية تنفيذ هذه العملية.";
  return apiError.message || err.message || fallback;
}

// ---------------------------------------------------------------------------
// Modal shell: Esc / backdrop close, focus moved inside, background scroll locked
// ---------------------------------------------------------------------------
function Modal({ title, onClose, busy = false, wide = false, children }) {
  const titleId = useId();
  const ref = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.activeElement;
    ref.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [onClose, busy]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl outline-none ${
          wide ? "max-w-2xl" : "max-w-xl"
        }`}
      >
        <header className="flex items-center justify-between border-b border-[#e6e1d4] px-6 py-4">
          <h2 id={titleId} className="text-xl font-extrabold text-[#14502f]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="إغلاق"
            className="rounded-lg p-1.5 text-[#6b756f] hover:bg-[#f5f3ee] focus:outline-none focus:ring-2 focus:ring-[#1a6b3f]/25"
          >
            <X size={18} />
          </button>
        </header>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, hint, children, className = "" }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-[#14231b]">
        {label}
      </label>
      {children(id)}
      {hint && <p className="mt-1 text-xs text-[#6b756f]">{hint}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Segmented progress bar: memorized (green) | current (gold) | remaining (grey)
// ---------------------------------------------------------------------------
function ProgressBar({ percent }) {
  const done = Math.min(SEGMENTS - 1, Math.floor((percent / 100) * SEGMENTS));
  const hasCurrent = percent > 0;
  return (
    <div
      className="flex gap-[3px]"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label="التقدم الكلي"
    >
      {Array.from({ length: SEGMENTS }, (_, i) => {
        const tone =
          i < done ? "bg-[#14502f]" : i === done && hasCurrent ? "bg-[#c9a35a]" : "bg-[#e4ebe6]";
        return <span key={i} className={`h-2 flex-1 rounded-[3px] ${tone}`} />;
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Student card
// ---------------------------------------------------------------------------
function StudentCard({ student, onAddSession, onOpenHistory }) {
  const summary = useMemorizationStore((s) => s.summaries[student.id]) ?? { status: "loading" };
  const fetchStudentSummary = useMemorizationStore((s) => s.fetchStudentSummary);
  useEffect(() => {
    fetchStudentSummary(student.id);
  }, [student.id, fetchStudentSummary]);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [menuOpen]);

  const loading = summary.status === "loading";
  const failed = summary.status === "error";
  const surah = summary.currentSurahNumber ? getSurah(summary.currentSurahNumber) : null;

  return (
    <article className="rounded-2xl border border-[#e6e1d4] bg-white p-5 shadow-sm">
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden
            className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-xl font-extrabold ${
              AVATAR_COLORS[student.id % AVATAR_COLORS.length]
            }`}
          >
            {student.firstName?.[0] ?? <UserRound size={22} />}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-lg font-extrabold text-[#14231b]">{studentName(student)}</h3>
            <p className="truncate text-sm text-[#6b756f]">{student.groupName ?? "بدون حلقة"}</p>
          </div>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-label={`خيارات ${studentName(student)}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="rounded-lg p-1.5 text-[#6b756f] hover:bg-[#f5f3ee] focus:outline-none focus:ring-2 focus:ring-[#1a6b3f]/25"
          >
            <MoreVertical size={18} />
          </button>
          {menuOpen && (
            <div role="menu" className="absolute end-full top-0 z-10 me-1 w-44 rounded-xl border border-[#e6e1d4] bg-white p-1 shadow-lg">
              <button
                type="button"
                role="menuitem"
                disabled={!student.groupId}
                onClick={() => {
                  setMenuOpen(false);
                  onAddSession(student);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-[#14231b] hover:bg-[#f5f3ee] disabled:opacity-50"
              >
                <Plus size={15} /> إضافة حصة
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenHistory(student);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold text-[#14231b] hover:bg-[#f5f3ee]"
              >
                <History size={15} /> سجل الحصص
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="mt-4 flex items-end justify-between rounded-xl border border-[#e6e1d4] bg-[#fbfaf6] px-4 py-3">
        <div>
          <p className="text-xs text-[#6b756f]">الموضوع الحالي</p>
          {loading ? (
            <div className="mt-2 h-7 w-28 animate-pulse rounded bg-[#e6e1d4]" />
          ) : failed ? (
            <p className="mt-1 text-sm font-bold text-[#b3303a]">تعذّر التحميل</p>
          ) : surah ? (
            <p className="mt-0.5 font-['Amiri',serif] text-2xl font-bold text-[#14502f]">سورة {surah.name}</p>
          ) : (
            <p className="mt-1 text-sm font-bold text-[#6b756f]">لم يبدأ الحفظ بعد</p>
          )}
        </div>
        <div className="text-center">
          <p className="text-xs text-[#6b756f]">الآية</p>
          <p className="text-2xl font-extrabold text-[#14231b]">
            {loading ? "…" : (summary.currentVerse ?? "—")}
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-[#6b756f]">التقدم الكلي</span>
        <bdi dir="ltr" className="font-extrabold text-[#14231b]">
          {summary.status === "ready" ? `${summary.progressPercent}%` : "—"}
        </bdi>
      </div>
      <div className="mt-2">
        <ProgressBar percent={summary.status === "ready" ? summary.progressPercent : 0} />
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Create / edit session
// ---------------------------------------------------------------------------
function SessionModal({ groups, student: initialStudent, record, onSubmit, onClose }) {
  const isEdit = Boolean(record);
  const [groupId, setGroupId] = useState(record?.groupId ?? initialStudent?.groupId ?? "");
  const [studentId, setStudentId] = useState(record?.studentId ?? initialStudent?.id ?? "");
  const [form, setForm] = useState(() =>
    record
      ? {
          type: record.type,
          startSurahNumber: record.startSurahNumber,
          startVerse: record.startVerse,
          endSurahNumber: record.endSurahNumber,
          endVerse: record.endVerse,
          evaluation: record.evaluation ?? "",
          notes: record.notes ?? "",
          sessionDate: record.sessionDate,
        }
      : {
          type: MEMORIZATION_TYPES.NEW,
          startSurahNumber: 114,
          startVerse: 1,
          endSurahNumber: 114,
          endVerse: 1,
          evaluation: "",
          notes: "",
          sessionDate: todayISO(),
        }
  );
  const [touchedPosition, setTouchedPosition] = useState(isEdit);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const gid = isEdit ? null : Number(groupId) || null;
  const sid = isEdit ? null : Number(studentId) || null;
  const loadedStudents = useMemorizationStore((s) => (gid ? s.groupStudents[gid] : undefined));
  const students = loadedStudents ?? [];
  const studentsLoading = Boolean(gid) && !loadedStudents;
  const summary = useMemorizationStore((s) => (sid ? s.summaries[sid] : undefined)) ?? { status: "idle" };
  const fetchGroupStudents = useMemorizationStore((s) => s.fetchGroupStudents);
  const fetchStudentSummary = useMemorizationStore((s) => s.fetchStudentSummary);

  useEffect(() => {
    if (gid) fetchGroupStudents(gid);
  }, [gid, fetchGroupStudents]);
  useEffect(() => {
    if (sid) fetchStudentSummary(sid);
  }, [sid, fetchStudentSummary]);

  // Suggest continuing where the student stopped (same surah, next verse) until the user edits the range.
  useEffect(() => {
    if (touchedPosition || summary.status !== "ready" || !summary.currentSurahNumber) return;
    const max = getSurah(summary.currentSurahNumber).ayahCount;
    const verse = Math.min(summary.currentVerse + 1, max);
    setForm((f) => ({
      ...f,
      startSurahNumber: summary.currentSurahNumber,
      startVerse: verse,
      endSurahNumber: summary.currentSurahNumber,
      endVerse: verse,
    }));
  }, [summary, touchedPosition]);

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const setPosition = (key) => (e) => {
    setTouchedPosition(true);
    const value = e.target.value;
    setForm((f) => {
      const next = { ...f, [key]: value };
      // Keep verses inside the newly chosen surah.
      if (key === "startSurahNumber") next.startVerse = Math.min(Number(f.startVerse) || 1, getSurah(value).ayahCount);
      if (key === "endSurahNumber") next.endVerse = Math.min(Number(f.endVerse) || 1, getSurah(value).ayahCount);
      return next;
    });
  };

  const groupOptions =
    initialStudent?.groupId && !groups.some((g) => g.id === initialStudent.groupId)
      ? [...groups, { id: initialStudent.groupId, name: initialStudent.groupName ?? `#${initialStudent.groupId}` }]
      : groups;

  const startSurah = getSurah(form.startSurahNumber);
  const endSurah = getSurah(form.endSurahNumber);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      type: form.type,
      startSurahNumber: Number(form.startSurahNumber),
      startVerse: Number(form.startVerse),
      endSurahNumber: Number(form.endSurahNumber),
      endVerse: Number(form.endVerse),
      evaluation: form.evaluation === "" ? null : Number(form.evaluation),
      notes: form.notes.trim() || null,
      sessionDate: form.sessionDate,
    };

    let invalid = null;
    if (!isEdit && (!groupId || !studentId)) invalid = "اختر الحلقة والطالب.";
    else if (!payload.sessionDate) invalid = "اختر تاريخ الحصة.";
    else if (payload.sessionDate > todayISO()) invalid = "لا يمكن تسجيل حصة بتاريخ في المستقبل.";
    else
      invalid = verseRangeError(
        payload.startSurahNumber,
        payload.startVerse,
        payload.endSurahNumber,
        payload.endVerse
      );
    if (invalid) {
      setError(invalid);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // PATCH accepts only the editable fields; POST also needs the student and group.
      await onSubmit(isEdit ? payload : { studentId: Number(studentId), groupId: Number(groupId), ...payload });
    } catch (err) {
      setError(errorText(err, "تعذّر حفظ الحصة."));
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? "تعديل حصة الحفظ" : "إضافة حصة حفظ"} onClose={onClose} busy={saving}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="الحلقة">
            {(id) => (
              <select
                id={id}
                className={inputCls}
                value={groupId}
                disabled={isEdit}
                onChange={(e) => {
                  setGroupId(e.target.value);
                  setStudentId("");
                  setTouchedPosition(false);
                }}
              >
                <option value="">اختر الحلقة…</option>
                {groupOptions.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="الطالب">
            {(id) => (
              <select
                id={id}
                className={inputCls}
                value={studentId}
                disabled={isEdit || !groupId}
                onChange={(e) => {
                  setStudentId(e.target.value);
                  setTouchedPosition(false);
                }}
              >
                <option value="">{studentsLoading ? "جارٍ التحميل…" : "اختر الطالب…"}</option>
                {isEdit && <option value={studentId}>{initialStudent ? studentName(initialStudent) : studentId}</option>}
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {studentName(s)}
                  </option>
                ))}
              </select>
            )}
          </Field>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-sm font-bold text-[#14231b]">نوع الحصة</legend>
          <div role="radiogroup" aria-label="نوع الحصة" className="inline-flex rounded-xl border border-[#e6e1d4] bg-[#f5f3ee] p-1">
            {Object.values(MEMORIZATION_TYPES).map((type) => (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={form.type === type}
                onClick={() => setForm((f) => ({ ...f, type }))}
                className={`rounded-lg px-5 py-1.5 text-sm font-bold transition ${
                  form.type === type ? "bg-[#14502f] text-white shadow-sm" : "text-[#14231b] hover:bg-white"
                }`}
              >
                {MEMORIZATION_TYPE_LABELS[type]}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-[1fr_6rem] gap-3">
          <Field label="من سورة">
            {(id) => (
              <select id={id} className={inputCls} value={form.startSurahNumber} onChange={setPosition("startSurahNumber")}>
                {SURAHS.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="الآية">
            {(id) => (
              <input id={id} type="number" min={1} max={startSurah.ayahCount} className={inputCls} value={form.startVerse} onChange={setPosition("startVerse")} />
            )}
          </Field>
          <Field label="إلى سورة">
            {(id) => (
              <select id={id} className={inputCls} value={form.endSurahNumber} onChange={setPosition("endSurahNumber")}>
                {SURAHS.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="الآية" hint={`من ${endSurah.ayahCount}`}>
            {(id) => (
              <input id={id} type="number" min={1} max={endSurah.ayahCount} className={inputCls} value={form.endVerse} onChange={setPosition("endVerse")} />
            )}
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="التاريخ">
            {(id) => <input id={id} type="date" max={todayISO()} className={inputCls} value={form.sessionDate} onChange={setField("sessionDate")} />}
          </Field>
          <fieldset>
            <legend className="mb-1.5 text-sm font-bold text-[#14231b]">
              التقييم <span className="font-normal text-[#6b756f]">(اختياري)</span>
            </legend>
            <div role="radiogroup" aria-label="التقييم" className="flex gap-2">
              {Array.from({ length: EVALUATION_SCALE.max - EVALUATION_SCALE.min + 1 }, (_, i) => EVALUATION_SCALE.min + i).map((n) => {
                const active = Number(form.evaluation) === n;
                return (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    // Pressing the selected value again clears it.
                    onClick={() => setForm((f) => ({ ...f, evaluation: active ? "" : n }))}
                    className={`h-10 w-10 rounded-xl border text-sm font-extrabold transition ${
                      active ? "border-[#14502f] bg-[#14502f] text-white" : "border-[#e6e1d4] bg-white text-[#14231b] hover:bg-[#f5f3ee]"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <Field label="ملاحظات">
          {(id) => (
            <textarea id={id} rows={3} maxLength={1000} className={inputCls} placeholder="ملاحظات المعلم (اختياري)" value={form.notes} onChange={setField("notes")} />
          )}
        </Field>

        {error && (
          <p role="alert" className="flex items-center gap-2 rounded-xl border border-[#b3303a]/30 bg-[#b3303a]/5 px-3.5 py-2.5 text-sm font-bold text-[#b3303a]">
            <AlertCircle size={16} className="shrink-0" /> {error}
          </p>
        )}

        <footer className="flex gap-3 pt-1">
          <button type="submit" disabled={saving} className={primaryBtn}>
            {saving && <Loader2 size={16} className="animate-spin" />}
            {saving ? "جارٍ الحفظ…" : isEdit ? "حفظ التعديلات" : "حفظ الحصة"}
          </button>
          <button type="button" onClick={onClose} disabled={saving} className={ghostBtn}>
            إلغاء
          </button>
        </footer>
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Session history (edit only — the backend has no DELETE endpoint)
// ---------------------------------------------------------------------------
function Pager({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="الصفحات" className="mt-4 flex items-center justify-center gap-3 text-sm font-bold">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="الصفحة السابقة" className={`${ghostBtn} !px-3 !py-1.5`}>
        <ChevronRight size={16} />
      </button>
      <span className="text-[#6b756f]">
        {page} / {totalPages}
      </span>
      <button type="button" onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="الصفحة التالية" className={`${ghostBtn} !px-3 !py-1.5`}>
        <ChevronLeft size={16} />
      </button>
    </nav>
  );
}

function HistoryModal({ student, onEdit, onClose }) {
  const [page, setPage] = useState(1);
  const history = useMemorizationStore((s) => s.sessionHistory);
  const fetchSessionHistory = useMemorizationStore((s) => s.fetchSessionHistory);
  const clearSessionHistory = useMemorizationStore((s) => s.clearSessionHistory);

  useEffect(() => {
    fetchSessionHistory(student.id, { page, limit: HISTORY_PAGE_SIZE });
  }, [student.id, page, fetchSessionHistory]);
  // Leaving the modal forgets the list (the store would otherwise refresh it after later saves).
  useEffect(() => clearSessionHistory, [clearSessionHistory]);

  const mine = history.studentId === student.id;
  const items = mine ? history.items : [];
  const total = history.pagination.total;
  const totalPages = history.pagination.totalPages;
  const loading = !mine || history.loading;
  const error = mine ? history.error : null;

  return (
    <Modal title={`سجل حصص ${studentName(student)}`} onClose={onClose} wide>
      {loading && items.length === 0 ? (
        <div className="space-y-2" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-[#f5f3ee]" />
          ))}
        </div>
      ) : error ? (
        <p role="alert" className="flex items-center gap-2 font-bold text-[#b3303a]">
          <AlertCircle size={18} /> {errorText(error, "تعذّر تحميل السجل.")}
        </p>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-[#6b756f]">لا توجد حصص مسجّلة بعد.</p>
      ) : (
        <>
          <p className="mb-3 text-sm text-[#6b756f]">{total} حصة</p>
          <ul className={`space-y-2 ${loading ? "opacity-60" : ""}`}>
            {items.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#e6e1d4] px-4 py-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        r.type === "NEW" ? "bg-[#d8ede5] text-[#14502f]" : "bg-[#f6ead0] text-[#a97d27]"
                      }`}
                    >
                      {MEMORIZATION_TYPE_LABELS[r.type]}
                    </span>
                    <span className="font-bold text-[#14231b]">
                      <bdi>{formatRange(r)}</bdi>
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#6b756f]">
                    {formatDate(r.sessionDate)}
                    {r.evaluation != null && <> · التقييم {r.evaluation}/{EVALUATION_SCALE.max}</>}
                  </p>
                  {r.notes && <p className="mt-1 truncate text-xs text-[#6b756f]">{r.notes}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onEdit(r)}
                  aria-label="تعديل الحصة"
                  className="rounded-lg p-2 text-[#14502f] hover:bg-[#e4efe7] focus:outline-none focus:ring-2 focus:ring-[#1a6b3f]/25"
                >
                  <Pencil size={16} />
                </button>
              </li>
            ))}
          </ul>
          <Pager page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function QuranProgress() {
  const groups = useMemorizationStore((s) => s.groups);
  const items = useMemorizationStore((s) => s.students);
  const { total, totalPages } = useMemorizationStore((s) => s.studentsPagination);
  const loading = useMemorizationStore((s) => s.loadingStudents);
  const error = useMemorizationStore((s) => s.studentsError);
  const fetchGroups = useMemorizationStore((s) => s.fetchGroups);
  const fetchStudents = useMemorizationStore((s) => s.fetchStudents);
  const createSession = useMemorizationStore((s) => s.createSession);
  const updateSession = useMemorizationStore((s) => s.updateSession);

  const [groupId, setGroupId] = useState(ALL);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  // modal: null | { kind: "session", student?, record?, from? } | { kind: "history", student }
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef(null);

  // Server-side search, debounced; any filter change returns to page 1.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const loadStudents = useCallback(
    () => fetchStudents({ page, limit: PAGE_SIZE, search, groupId: groupId === ALL ? undefined : groupId }),
    [fetchStudents, page, search, groupId]
  );
  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);
  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3000);
  }, []);

  const closeModal = useCallback(() => setModal(null), []);
  // Closing the edit form returns to the history list when it was opened from there.
  const closeSession = useCallback(() => setModal((m) => (m?.from ? { kind: "history", student: m.from } : null)), []);

  const handleSubmit = async (payload) => {
    if (modal.record) {
      await updateSession(modal.record.id, modal.record.studentId, payload);
      showToast("تم تعديل الحصة");
    } else {
      await createSession(payload);
      showToast("تمت إضافة حصة الحفظ");
    }
    closeSession();
  };

  const selectGroup = (value) => {
    setGroupId(value);
    setPage(1);
  };

  const tabs = [{ id: ALL, name: "كل الحلقات" }, ...groups];

  return (
    <div>
      <PageBanner title="متابعة الحفظ" subtitle="رصد تقدم الطلاب في الحفظ والمراجعة اليومية." />

      <div className="mt-5 flex justify-end">
        <button type="button" onClick={() => setModal({ kind: "session" })} className={`${primaryBtn} !px-6 !py-3`}>
          <Plus size={18} />
          إضافة حصة حفظ
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="تصفية حسب الحلقة" className="flex flex-wrap gap-2">
          {tabs.map((g) => (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={groupId === g.id}
              onClick={() => selectGroup(g.id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-bold transition ${
                groupId === g.id
                  ? "border-[#14502f] bg-[#14502f] text-white"
                  : "border-[#e6e1d4] bg-white text-[#14231b] hover:bg-[#f5f3ee]"
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[#6b756f]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="بحث عن طالب"
            aria-label="بحث عن طالب"
            className="w-full rounded-xl border border-[#e6e1d4] bg-white py-2.5 ps-10 pe-3.5 text-sm outline-none transition focus:border-[#1a6b3f] focus:ring-2 focus:ring-[#1a6b3f]/25"
          />
        </div>
      </div>

      {toast && (
        <div role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-[#1a6b3f]/30 bg-[#e4efe7] px-4 py-3 text-sm font-bold text-[#14502f]">
          <CheckCircle2 size={16} /> {toast}
        </div>
      )}

      <div className="mt-5">
        {loading && items.length === 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="جارٍ التحميل">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-60 animate-pulse rounded-2xl border border-[#e6e1d4] bg-white" />
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-[#b3303a]/30 bg-[#b3303a]/5 px-6 py-12 text-center">
            <AlertCircle className="text-[#b3303a]" size={36} />
            <p className="font-bold text-[#b3303a]">{errorText(error, "تعذّر تحميل الطلاب.")}</p>
            <button type="button" onClick={loadStudents} className="rounded-xl border border-[#b3303a]/40 bg-white px-4 py-2 text-sm font-bold text-[#b3303a] hover:bg-[#b3303a]/5">
              إعادة المحاولة
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#e6e1d4] bg-white px-6 py-12 text-center text-[#6b756f]">
            <SearchX size={32} />
            <p className="font-bold">{search || groupId !== ALL ? "لا توجد نتائج مطابقة" : "لا يوجد طلاب بعد"}</p>
          </div>
        ) : (
          <>
            <div className={`grid gap-4 md:grid-cols-2 xl:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
              {items.map((s) => (
                <StudentCard
                  key={s.id}
                  student={s}
                  onAddSession={(student) => setModal({ kind: "session", student })}
                  onOpenHistory={(student) => setModal({ kind: "history", student })}
                />
              ))}
            </div>
            <Pager page={page} totalPages={totalPages} onChange={setPage} />
            <p className="sr-only" role="status">{total} طالب</p>

            <ul aria-label="دليل الألوان" className="mt-6 flex flex-wrap items-center gap-5 text-sm text-[#6b756f]">
              <li className="flex items-center gap-2"><i className="h-2.5 w-4 rounded-sm bg-[#14502f]" /> المحفوظ</li>
              <li className="flex items-center gap-2"><i className="h-2.5 w-4 rounded-sm bg-[#c9a35a]" /> الموضوع الحالي</li>
              <li className="flex items-center gap-2"><i className="h-2.5 w-4 rounded-sm bg-[#e4ebe6]" /> المتبقي</li>
            </ul>
          </>
        )}
      </div>

      {modal?.kind === "session" && (
        <SessionModal
          groups={groups}
          student={modal.student ?? modal.from}
          record={modal.record}
          onSubmit={handleSubmit}
          onClose={closeSession}
        />
      )}
      {modal?.kind === "history" && (
        <HistoryModal
          student={modal.student}
          onEdit={(record) => setModal({ kind: "session", record, from: modal.student })}
          onClose={closeModal}
        />
      )}
    </div>
  );
}