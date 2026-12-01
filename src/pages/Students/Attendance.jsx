import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  CheckCheck,
  Clock,
  Plus,
  RefreshCw,
  Save,
  Search,
} from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ErrorNotice from '../../components/common/ErrorNotice';
import Modal from '../../components/common/Modal';
import TableStateRow from '../../components/common/TableStateRow';
import { SelectField, TextField } from '../../components/common/FormField';
import PageBanner from '../../components/layout/PageBanner';
import { useAttendanceStore, useAuthStore, useGroupStore } from '../../stores';
import {
  ATTENDANCE_STATUS,
  formatDate,
  formatNumber,
  getErrorMessage,
  studentName,
  teacherName,
  todayISO,
} from '../../utils/apiFormat';

const STATUS_OPTIONS = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'];

const STATUS_BUTTON_CLASSES = {
  PRESENT: 'border-brand bg-brand-soft text-brand',
  ABSENT: 'border-danger bg-danger-soft text-danger',
  LATE: 'border-gold bg-gold-soft text-[#9a6b19]',
  EXCUSED: 'border-indigo-400 bg-indigo-50 text-indigo-700',
};

const AVATAR_PALETTES = ['amber', 'sky', 'rose', 'violet', 'emerald', 'sage'];

function sessionTimeLabel(session) {
  if (session?.startTime && session?.endTime) {
    return `${session.startTime} – ${session.endTime}`;
  }
  return 'بدون توقيت';
}

function countStatuses(records = []) {
  const totals = { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 };
  records.forEach((record) => {
    if (totals[record.status] !== undefined) totals[record.status] += 1;
  });
  return totals;
}

/** Table rows for one session: enrolled students + anyone already recorded. */
function buildSessionRows(session, students = []) {
  if (!session) return [];

  const recordsByStudent = new Map(
    (session.records ?? []).map((record) => [String(record.studentId), record])
  );
  const rows = [];
  const seen = new Set();

  // Students currently enrolled, and already enrolled on the session date.
  students.forEach((student) => {
    const startDate = student.currentGroup?.startDate;
    if (startDate && startDate > session.sessionDate) return;

    seen.add(String(student.id));
    rows.push({
      key: String(student.id),
      studentId: student.id,
      name: studentName(student),
      record: recordsByStudent.get(String(student.id)) ?? null,
    });
  });

  // Students recorded in this session who have since left the group.
  (session.records ?? []).forEach((record) => {
    if (seen.has(String(record.studentId))) return;

    rows.push({
      key: String(record.studentId),
      studentId: record.studentId,
      name: record.studentName || `طالب #${record.studentId}`,
      record,
    });
  });

  return rows.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
}

const emptySessionForm = (date) => ({
  sessionDate: date,
  startTime: '',
  endTime: '',
  teacherId: '',
});

function validateSessionForm(form) {
  const errors = {};

  if (!form.sessionDate) errors.sessionDate = 'التاريخ مطلوب.';
  else if (form.sessionDate > todayISO()) {
    errors.sessionDate = 'لا يمكن إنشاء حصة بتاريخ مستقبلي.';
  }

  if (Boolean(form.startTime) !== Boolean(form.endTime)) {
    errors.endTime = 'أدخل وقت البداية والنهاية معاً أو اتركهما فارغين.';
  } else if (form.startTime && form.startTime >= form.endTime) {
    errors.endTime = 'يجب أن يكون وقت النهاية بعد وقت البداية.';
  }

  return errors;
}

export default function AttendancePage() {
  const role = useAuthStore((state) => state.user?.role);
  const isAdmin = role === 'ADMIN';

  const groups = useGroupStore((state) => state.groups);
  const groupsLoading = useGroupStore((state) => state.loading);
  const groupsError = useGroupStore((state) => state.error);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);

  const groupDay = useAttendanceStore((state) => state.groupDay);
  const loading = useAttendanceStore((state) => state.groupDayLoading);
  const saving = useAttendanceStore((state) => state.groupDaySaving);
  const loadError = useAttendanceStore((state) => state.groupDayError);
  const fetchGroupDay = useAttendanceStore((state) => state.fetchGroupDay);
  const createGroupSession = useAttendanceStore(
    (state) => state.createGroupSession
  );
  const saveSessionAttendance = useAttendanceStore(
    (state) => state.saveSessionAttendance
  );

  const [groupId, setGroupId] = useState(null);
  const [date, setDate] = useState(todayISO());
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [search, setSearch] = useState('');
  // Unsaved selections for the selected session: { [studentId]: status }
  const [marks, setMarks] = useState({});
  const [notice, setNotice] = useState(null);
  // Id of a just-created session to select once the reload includes it.
  const pendingSessionRef = useRef(null);

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sessionForm, setSessionForm] = useState(() => emptySessionForm(date));
  const [sessionFormErrors, setSessionFormErrors] = useState({});
  const [sessionFormError, setSessionFormError] = useState('');

  useEffect(() => {
    fetchGroups({ limit: 100 });
  }, [fetchGroups]);

  const activeGroups = useMemo(
    () =>
      groups
        .filter((group) => group.isActive !== false)
        .sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar')),
    [groups]
  );

  // Select the first group by default, or when the selected one disappears.
  useEffect(() => {
    if (activeGroups.length === 0) {
      setGroupId(null);
      return;
    }
    if (!activeGroups.some((group) => String(group.id) === groupId)) {
      setGroupId(String(activeGroups[0].id));
    }
  }, [activeGroups, groupId]);

  const selectedGroup =
    activeGroups.find((group) => String(group.id) === groupId) ?? null;

  // Load the selected group's sessions for the selected date.
  useEffect(() => {
    if (!groupId) return;
    setMarks({});
    fetchGroupDay(groupId, date);
  }, [fetchGroupDay, groupId, date, reloadKey]);

  // groupDay may still hold the previous group/date while a request runs.
  const dayIsCurrent =
    groupDay &&
    String(groupDay.groupId) === groupId &&
    groupDay.date === date;

  const sessions = useMemo(() => {
    if (!dayIsCurrent) return [];
    return [...groupDay.sessions].sort(
      (a, b) =>
        String(a.startTime ?? '').localeCompare(String(b.startTime ?? '')) ||
        a.id - b.id
    );
  }, [dayIsCurrent, groupDay]);

  // Keep a valid session selected: default to the most recent one.
  useEffect(() => {
    if (!dayIsCurrent || loading) return;
    if (sessions.some((session) => session.id === selectedSessionId)) {
      if (pendingSessionRef.current === selectedSessionId) {
        pendingSessionRef.current = null;
      }
      return;
    }
    // A new session is selected but the reload has not returned it yet.
    if (
      pendingSessionRef.current !== null &&
      pendingSessionRef.current === selectedSessionId
    ) {
      return;
    }
    setSelectedSessionId(
      sessions.length > 0 ? sessions[sessions.length - 1].id : null
    );
  }, [dayIsCurrent, loading, sessions, selectedSessionId]);

  const selectedSession =
    sessions.find((session) => session.id === selectedSessionId) ?? null;

  const rows = useMemo(
    () =>
      buildSessionRows(selectedSession, dayIsCurrent ? groupDay.students : []),
    [selectedSession, dayIsCurrent, groupDay]
  );

  const statusOf = useCallback(
    (row) => marks[row.key] ?? row.record?.status ?? null,
    [marks]
  );

  const isDirty = useCallback(
    (row) => Boolean(marks[row.key]) && marks[row.key] !== row.record?.status,
    [marks]
  );

  const visibleRows = useMemo(() => {
    const term = search.trim();
    if (!term) return rows;
    return rows.filter((row) => row.name.includes(term));
  }, [rows, search]);

  const counts = useMemo(() => {
    const totals = { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0, none: 0 };
    rows.forEach((row) => {
      const status = statusOf(row);
      if (status) totals[status] += 1;
      else totals.none += 1;
    });
    return totals;
  }, [rows, statusOf]);

  const dirtyRows = useMemo(() => rows.filter(isDirty), [rows, isDirty]);

  const teacherLabel = (session) => {
    if (!session?.teacherId) return null;
    const teacher = selectedGroup?.teachers?.find(
      (item) => String(item.id) === String(session.teacherId)
    );
    return teacher ? teacherName(teacher) : null;
  };

  // ---- Actions -----------------------------------------------------------

  const confirmDiscard = () =>
    dirtyRows.length === 0 ||
    window.confirm('لديك تغييرات غير محفوظة. هل تريد تجاهلها؟');

  const selectGroup = (id) => {
    if (id === groupId || !confirmDiscard()) return;
    setNotice(null);
    pendingSessionRef.current = null;
    setSelectedSessionId(null);
    setGroupId(id);
  };

  const handleDateChange = (event) => {
    const value = event.target.value;
    if (!value || value > todayISO() || !confirmDiscard()) return;
    setNotice(null);
    pendingSessionRef.current = null;
    setSelectedSessionId(null);
    setDate(value);
  };

  const selectSession = (id) => {
    if (id === selectedSessionId || !confirmDiscard()) return;
    setNotice(null);
    pendingSessionRef.current = null;
    setMarks({});
    setSelectedSessionId(id);
  };

  const handleRefresh = () => {
    if (!confirmDiscard()) return;
    setNotice(null);
    setReloadKey((key) => key + 1);
  };

  const setStatus = (row, status) => {
    setNotice(null);
    setMarks((current) => {
      const next = { ...current };
      if (status === row.record?.status) delete next[row.key];
      else next[row.key] = status;
      return next;
    });
  };

  const markAllPresent = () => {
    setNotice(null);
    setMarks((current) => {
      const next = { ...current };
      visibleRows.forEach((row) => {
        if (!statusOf(row)) next[row.key] = 'PRESENT';
      });
      return next;
    });
  };

  const handleSave = async () => {
    if (!selectedSession || dirtyRows.length === 0) return;
    setNotice(null);

    const toCreate = [];
    const toUpdate = [];
    dirtyRows.forEach((row) => {
      if (row.record) toUpdate.push({ id: row.record.id, status: marks[row.key] });
      else toCreate.push({ studentId: row.studentId, status: marks[row.key] });
    });

    try {
      await saveSessionAttendance(selectedSession.id, { toCreate, toUpdate });
      setNotice({ type: 'success', text: 'تم حفظ الحضور بنجاح.' });
      setReloadKey((key) => key + 1);
    } catch (error) {
      setNotice({ type: 'error', text: getErrorMessage(error) });
      // Reload so partially saved records show as saved. The unsaved marks
      // are kept (this reload does not go through the effect that clears them).
      await fetchGroupDay(groupId, date);
    }
  };

  const openSessionModal = () => {
    if (!confirmDiscard()) return;
    setSessionForm(emptySessionForm(date));
    setSessionFormErrors({});
    setSessionFormError('');
    setSessionModalOpen(true);
  };

  const setSessionField = (key) => (event) => {
    const value = event.target.value;
    setSessionForm((current) => ({ ...current, [key]: value }));
    setSessionFormErrors((current) => ({ ...current, [key]: undefined }));
    setSessionFormError('');
  };

  const handleCreateSession = async (event) => {
    event.preventDefault();
    if (!selectedGroup) return;

    const errors = validateSessionForm(sessionForm);
    setSessionFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      const created = await createGroupSession({
        groupId: Number(selectedGroup.id),
        sessionDate: sessionForm.sessionDate,
        ...(sessionForm.startTime
          ? { startTime: sessionForm.startTime, endTime: sessionForm.endTime }
          : {}),
        ...(isAdmin && sessionForm.teacherId
          ? { teacherId: Number(sessionForm.teacherId) }
          : {}),
      });

      setSessionModalOpen(false);
      setNotice({
        type: 'success',
        text: 'تم إنشاء الحصة. سجّل حضور الطلاب ثم اضغط «حفظ الحضور».',
      });
      pendingSessionRef.current = created?.id ?? null;
      setSelectedSessionId(created?.id ?? null);
      if (sessionForm.sessionDate !== date) setDate(sessionForm.sessionDate);
      else setReloadKey((key) => key + 1);
    } catch (error) {
      setSessionFormError(getErrorMessage(error));
    }
  };

  // ---- Render ------------------------------------------------------------

  const subtitle = selectedSession
    ? `${selectedGroup?.name ?? ''} • ${formatDate(
        selectedSession.sessionDate
      )} • ${sessionTimeLabel(selectedSession)} • ${formatNumber(
        counts.PRESENT
      )} حاضر، ${formatNumber(counts.ABSENT)} غائب، ${formatNumber(
        counts.LATE
      )} متأخر، ${formatNumber(counts.EXCUSED)} بعذر`
    : `${selectedGroup ? `${selectedGroup.name} • ` : ''}${formatDate(
        date
      )} • اختر حصة أو أنشئ حصة جديدة لتسجيل الحضور.`;

  const sessionsLoading = loading && !dayIsCurrent;

  return (
    <section className="space-y-5">
      <PageBanner
        title="الحضور والغياب"
        subtitle={subtitle}
        action={
          <Button
            variant="gold"
            size="lg"
            onClick={handleSave}
            loading={saving && !sessionModalOpen}
            disabled={!selectedSession || dirtyRows.length === 0 || loading}
            icon={<Save className="h-4 w-4" aria-hidden="true" />}
          >
            {dirtyRows.length > 0
              ? `حفظ الحضور (${formatNumber(dirtyRows.length)})`
              : 'حفظ الحضور'}
          </Button>
        }
      />

      {notice?.type === 'success' ? (
        <div
          role="status"
          className="rounded-xl border border-brand/20 bg-brand-soft px-3.5 py-3 text-xs font-medium text-brand"
        >
          {notice.text}
        </div>
      ) : null}
      {notice?.type === 'error' ? <ErrorNotice error={notice.text} /> : null}
      <ErrorNotice error={groupsError || loadError} onRetry={handleRefresh} />

      {/* Group tabs */}
      {activeGroups.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2.5" role="tablist">
          {activeGroups.map((group) => {
            const id = String(group.id);
            const active = groupId === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectGroup(id)}
                className={`h-11 rounded-full border px-5 text-sm font-semibold transition-colors ${
                  active
                    ? 'border-brand bg-brand text-white'
                    : 'border-line bg-white text-ink hover:bg-canvas'
                }`}
              >
                {group.name}
              </button>
            );
          })}
        </div>
      ) : (
        <Card className="py-10 text-center text-sm text-muted">
          {groupsLoading
            ? 'جارٍ تحميل المجموعات…'
            : 'لا توجد مجموعات نشطة. أنشئ مجموعة أولاً أو تواصل مع الإدارة.'}
        </Card>
      )}

      {selectedGroup ? (
        <>
          {/* Sessions of the day */}
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-brand" aria-hidden="true" />
                <h2 className="text-base font-bold text-ink">حصص اليوم</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex items-center gap-2 text-sm font-semibold text-ink">
                  التاريخ
                  <input
                    type="date"
                    value={date}
                    max={todayISO()}
                    onChange={handleDateChange}
                    className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                  />
                </label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRefresh}
                  disabled={loading || saving}
                  icon={
                    <RefreshCw
                      className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  }
                >
                  تحديث
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={openSessionModal}
                  disabled={saving}
                  icon={<Plus className="h-4 w-4" aria-hidden="true" />}
                >
                  حصة جديدة
                </Button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {sessionsLoading ? (
                <p className="col-span-full py-4 text-center text-sm text-muted">
                  جارٍ تحميل الحصص…
                </p>
              ) : sessions.length === 0 ? (
                <button
                  type="button"
                  onClick={openSessionModal}
                  className="col-span-full rounded-2xl border-2 border-dashed border-line px-4 py-8 text-center text-sm text-muted transition-colors hover:border-brand hover:text-brand"
                >
                  لا توجد حصص لهذه المجموعة في {formatDate(date)}. اضغط لإنشاء
                  حصة جديدة.
                </button>
              ) : (
                sessions.map((session, index) => {
                  const selected = session.id === selectedSessionId;
                  const sessionCounts = countStatuses(session.records);
                  const recorded = session.records?.length ?? 0;
                  const teacher = teacherLabel(session);

                  return (
                    <button
                      key={session.id}
                      type="button"
                      onClick={() => selectSession(session.id)}
                      aria-pressed={selected}
                      className={`rounded-2xl border p-4 text-right transition-colors ${
                        selected
                          ? 'border-brand bg-brand-soft/60 ring-2 ring-brand/15'
                          : 'border-line bg-white hover:bg-canvas'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-sm text-ink">
                          الحصة {formatNumber(index + 1)}
                        </strong>
                        <span className="inline-flex items-center gap-1 text-xs text-muted">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {sessionTimeLabel(session)}
                        </span>
                      </div>

                      {teacher ? (
                        <p className="mt-1 text-xs text-muted">المعلم: {teacher}</p>
                      ) : null}

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {recorded === 0 ? (
                          <Badge variant="neutral">لم يُسجّل الحضور</Badge>
                        ) : (
                          <>
                            <Badge variant="success">
                              {formatNumber(sessionCounts.PRESENT)} حاضر
                            </Badge>
                            <Badge variant="danger">
                              {formatNumber(sessionCounts.ABSENT)} غائب
                            </Badge>
                            {sessionCounts.LATE > 0 ? (
                              <Badge variant="warning">
                                {formatNumber(sessionCounts.LATE)} متأخر
                              </Badge>
                            ) : null}
                            {sessionCounts.EXCUSED > 0 ? (
                              <Badge variant="info">
                                {formatNumber(sessionCounts.EXCUSED)} بعذر
                              </Badge>
                            ) : null}
                          </>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </Card>

          {/* Attendance of the selected session */}
          {selectedSession ? (
            <Card padding={false} className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
                <div className="relative min-w-[200px] flex-1">
                  <Search
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="ابحث عن طالب..."
                    aria-label="البحث عن طالب"
                    className="h-10 w-full rounded-xl border border-line bg-white pr-9 pl-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                  />
                </div>

                <Button
                  variant="soft"
                  size="sm"
                  onClick={markAllPresent}
                  disabled={loading || saving || visibleRows.length === 0}
                  icon={<CheckCheck className="h-4 w-4" aria-hidden="true" />}
                >
                  تحديد الكل حاضر
                </Button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead className="bg-canvas text-muted">
                    <tr>
                      <th className="px-5 py-3.5 text-right">الطالب</th>
                      <th className="px-5 py-3.5 text-right">التسجيل</th>
                      <th className="px-5 py-3.5 text-right">الحالة</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleRows.length === 0 ? (
                      <TableStateRow
                        colSpan={3}
                        empty
                        emptyLabel={
                          search.trim()
                            ? 'لا توجد نتائج مطابقة.'
                            : 'لا يوجد طلاب مسجلون في هذه المجموعة بتاريخ الحصة.'
                        }
                      />
                    ) : (
                      visibleRows.map((row) => {
                        const status = statusOf(row);
                        const dirty = isDirty(row);

                        return (
                          <tr key={row.key} className="hover:bg-canvas/50">
                            <td className="border-t border-line px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <Avatar
                                  variant="boy"
                                  palette={
                                    AVATAR_PALETTES[
                                      Number(row.studentId) %
                                        AVATAR_PALETTES.length
                                    ]
                                  }
                                />
                                <strong className="text-ink">{row.name}</strong>
                              </div>
                            </td>

                            <td className="border-t border-line px-5 py-3.5">
                              <div
                                className="flex flex-wrap gap-2"
                                role="radiogroup"
                                aria-label={`حضور ${row.name}`}
                              >
                                {STATUS_OPTIONS.map((option) => {
                                  const selected = status === option;
                                  return (
                                    <button
                                      key={option}
                                      type="button"
                                      role="radio"
                                      aria-checked={selected}
                                      disabled={saving}
                                      onClick={() => setStatus(row, option)}
                                      className={`h-9 min-w-[64px] rounded-full border px-3.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                                        selected
                                          ? STATUS_BUTTON_CLASSES[option]
                                          : 'border-line bg-white text-muted hover:bg-canvas'
                                      }`}
                                    >
                                      {ATTENDANCE_STATUS[option].label}
                                    </button>
                                  );
                                })}
                              </div>
                            </td>

                            <td className="border-t border-line px-5 py-3.5">
                              {dirty ? (
                                <Badge variant="warning">غير محفوظ</Badge>
                              ) : row.record ? (
                                <Badge variant="success">محفوظ</Badge>
                              ) : (
                                <Badge variant="neutral">لم يُسجّل</Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {counts.none > 0 ? (
                <div className="border-t border-line px-5 py-3 text-xs text-muted">
                  {formatNumber(counts.none)} طالب لم يُسجّل حضورهم بعد في هذه
                  الحصة.
                </div>
              ) : null}
            </Card>
          ) : null}
        </>
      ) : null}

      {/* New session */}
      <Modal
        isOpen={sessionModalOpen}
        onClose={() => !saving && setSessionModalOpen(false)}
        title={`حصة جديدة${selectedGroup ? ` — ${selectedGroup.name}` : ''}`}
      >
        <form onSubmit={handleCreateSession} className="space-y-4" noValidate>
          <TextField
            label="تاريخ الحصة"
            name="sessionDate"
            type="date"
            required
            max={todayISO()}
            value={sessionForm.sessionDate}
            onChange={setSessionField('sessionDate')}
            error={sessionFormErrors.sessionDate}
          />

          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="وقت البداية"
              name="startTime"
              type="time"
              value={sessionForm.startTime}
              onChange={setSessionField('startTime')}
            />
            <TextField
              label="وقت النهاية"
              name="endTime"
              type="time"
              value={sessionForm.endTime}
              onChange={setSessionField('endTime')}
              error={sessionFormErrors.endTime}
            />
          </div>
          <p className="-mt-2 text-xs text-muted">
            التوقيت اختياري، لكن يجب إدخال البداية والنهاية معاً.
          </p>

          {isAdmin ? (
            <SelectField
              label="المعلم"
              name="teacherId"
              value={sessionForm.teacherId}
              onChange={setSessionField('teacherId')}
              hint="اختياري. تظهر فقط المعلمون المسندون لهذه المجموعة."
            >
              <option value="">بدون تحديد</option>
              {(selectedGroup?.teachers ?? []).map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacherName(teacher)}
                </option>
              ))}
            </SelectField>
          ) : null}

          {sessionFormError ? <ErrorNotice error={sessionFormError} /> : null}

          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => setSessionModalOpen(false)}
              disabled={saving}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              loading={saving}
              icon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              إنشاء الحصة
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
