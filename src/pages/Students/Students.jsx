import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  ArrowRightLeft,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
} from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorNotice from '../../components/common/ErrorNotice';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import TableStateRow from '../../components/common/TableStateRow';
import { SelectField, TextField } from '../../components/common/FormField';
import PageBanner from '../../components/layout/PageBanner';
import { ROUTES } from '../../constants/routes';
import {
  useAuthStore,
  useEnrollmentStore,
  useGroupStore,
  useStudentStore,
} from '../../stores';
import {
  ATTENDANCE_STATUS,
  formatDate,
  formatNumber,
  getActiveEnrollment,
  getErrorMessage,
  getTodayAttendance,
  groupAgeRange,
  groupCapacityLabel,
  groupTeacherNames,
  studentName,
  SCHOOL_LEVELS,
  todayISO,
} from '../../utils/apiFormat';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

const PAGE_SIZE = 20;

function studentToForm(student) {
  return {
    firstName: student.firstName ?? '',
    lastName: student.lastName ?? '',
    dateOfBirth: student.dateOfBirth ?? '',
    guardianPhone: student.guardianPhone ?? '',
    schoolLevel: student.schoolLevel ?? '',
    initialMemorization: student.initialMemorization ?? '',
  };
}

function StudentActions({
  student,
  isAdmin,
  onView,
  onEdit,
  onMove,
  onArchive,
  mobile = false,
}) {
  return (
    <div className="flex justify-end gap-1">
      <button
        className={`rounded-lg text-muted hover:bg-canvas ${
          mobile ? 'h-11 w-11 p-0' : 'p-2'
        }`}
        type="button"
        aria-label={`عرض ${studentName(student)}`}
        onClick={onView}
      >
        <Eye size={18} />
      </button>

      <button
        className={`rounded-lg text-muted hover:bg-canvas ${
          mobile ? 'h-11 w-11 p-0' : 'p-2'
        }`}
        type="button"
        aria-label={`تعديل ${studentName(student)}`}
        onClick={onEdit}
      >
        <Pencil size={18} />
      </button>

      {isAdmin && !student.isArchived ? (
        <button
          className={`rounded-lg text-muted hover:bg-canvas hover:text-brand ${
            mobile ? 'h-11 w-11 p-0' : 'p-2'
          }`}
          type="button"
          aria-label={`نقل ${studentName(student)} إلى حلقة أخرى`}
          title="نقل إلى حلقة أخرى"
          onClick={onMove}
        >
          <ArrowRightLeft size={18} />
        </button>
      ) : null}

      {isAdmin && !student.isArchived ? (
        <button
          className={`rounded-lg text-muted hover:bg-danger-soft hover:text-danger ${
            mobile ? 'h-11 w-11 p-0' : 'p-2'
          }`}
          type="button"
          aria-label={`أرشفة ${studentName(student)}`}
          onClick={onArchive}
        >
          <Archive size={18} />
        </button>
      ) : null}
    </div>
  );
}

function MoveStudentModal({ student, groups, onClose, onMoved }) {
  const enrollStudent = useEnrollmentStore((state) => state.enrollStudent);
  const endEnrollment = useEnrollmentStore((state) => state.endEnrollment);
  const saving = useEnrollmentStore((state) => state.saving);

  const [targetGroupId, setTargetGroupId] = useState('');
  const [moveDate, setMoveDate] = useState(todayISO());
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (!student) return;

    setTargetGroupId('');
    setMoveDate(todayISO());
    setLocalError('');
  }, [student]);

  const currentGroup = student?.currentGroup ?? null;
  const targetGroups = groups.filter(
    (group) =>
      group.isActive !== false &&
      String(group.id) !== String(currentGroup?.id)
  );
  const targetGroup = groups.find(
    (group) => String(group.id) === String(targetGroupId)
  );
  const atCapacity =
    Boolean(targetGroup) &&
    Number(targetGroup.maxCapacity) > 0 &&
    Number(targetGroup.currentCapacity) >= Number(targetGroup.maxCapacity);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError('');

    if (!student) return;
    if (!targetGroupId || !moveDate) {
      setLocalError('اختر الحلقة الجديدة وحدد تاريخ النقل.');
      return;
    }
    if (String(targetGroupId) === String(currentGroup?.id)) {
      setLocalError('الطالب مسجل بالفعل في هذه الحلقة.');
      return;
    }
    if (atCapacity) {
      setLocalError('الحلقة الجديدة وصلت إلى سعتها القصوى.');
      return;
    }
    if (currentGroup && !currentGroup.enrollmentId) {
      setLocalError('تعذر تحديد تسجيل الطالب الحالي. حدّث الصفحة وحاول مجدداً.');
      return;
    }

    try {
      if (currentGroup?.enrollmentId) {
        await endEnrollment(currentGroup.enrollmentId, { endDate: moveDate });
      }

      await enrollStudent({
        studentId: Number(student.id),
        groupId: Number(targetGroupId),
        startDate: moveDate,
      });

      onMoved?.();
    } catch (error) {
      setLocalError(getErrorMessage(error));
    }
  };

  return (
    <Modal
      isOpen={Boolean(student)}
      onClose={onClose}
      title={currentGroup ? 'نقل الطالب إلى حلقة أخرى' : 'إسناد الطالب إلى حلقة'}
      maxWidth="max-w-lg"
    >
      {student ? (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="rounded-xl bg-canvas px-3.5 py-3 text-sm">
            <span className="block text-xs text-muted">الطالب</span>
            <strong className="mt-0.5 block text-ink">
              {studentName(student)}
            </strong>
            <span className="mt-1 block text-xs text-muted">
              الحلقة الحالية:{' '}
              <b className="text-ink">{currentGroup?.name || 'غير مسجل'}</b>
            </span>
          </div>

          <ErrorNotice error={localError} />

          <SelectField
            name="targetGroupId"
            label="الحلقة الجديدة"
            required
            value={targetGroupId}
            onChange={(event) => setTargetGroupId(event.target.value)}
            disabled={saving}
          >
            <option value="">اختر حلقة</option>
            {targetGroups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name} ({groupCapacityLabel(group)})
              </option>
            ))}
          </SelectField>

          {targetGroups.length === 0 ? (
            <p className="text-sm text-muted">
              لا توجد حلقات نشطة أخرى متاحة للنقل إليها.
            </p>
          ) : null}

          {atCapacity ? (
            <ErrorNotice error="الحلقة الجديدة وصلت إلى سعتها القصوى." />
          ) : null}

          <TextField
            name="moveDate"
            label="تاريخ النقل"
            type="date"
            required
            value={moveDate}
            onChange={(event) => setMoveDate(event.target.value)}
            disabled={saving}
          />

          {currentGroup ? (
            <p className="text-xs text-muted">
              سيتم إنهاء تسجيل الطالب في «{currentGroup.name}» في تاريخ النقل،
              ثم تسجيله في الحلقة الجديدة.
            </p>
          ) : null}

          <div className="flex justify-end gap-2.5 border-t border-line pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              icon={<ArrowRightLeft size={16} />}
              loading={saving}
              disabled={!targetGroupId || atCapacity || targetGroups.length === 0}
            >
              {currentGroup ? 'نقل الطالب' : 'إسناد الطالب'}
            </Button>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}

export default function StudentsPage() {
  const navigate = useNavigate();

  const role = useAuthStore((state) => state.user?.role);
  const isAdmin = role === 'ADMIN';

  const students = useStudentStore((state) => state.students);
  const studentDetails = useStudentStore((state) => state.studentDetails);
  const pagination = useStudentStore((state) => state.pagination);
  const loading = useStudentStore((state) => state.loading);
  const detailsLoading = useStudentStore((state) => state.detailsLoading);
  const saving = useStudentStore((state) => state.saving);
  const error = useStudentStore((state) => state.error);
  const fetchStudentOverview = useStudentStore(
    (state) => state.fetchStudentOverview
  );
  const updateStudent = useStudentStore((state) => state.updateStudent);
  const archiveStudent = useStudentStore((state) => state.archiveStudent);

  const groups = useGroupStore((state) => state.groups);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 350);
  const [groupId, setGroupId] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [page, setPage] = useState(1);

  const [selectedRow, setSelectedRow] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editErrors, setEditErrors] = useState({});
  const [confirmArchive, setConfirmArchive] = useState(null);
  const [movingStudent, setMovingStudent] = useState(null);
  const [localError, setLocalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchGroups({ limit: 100 });
  }, [fetchGroups]);

  const loadStudents = useCallback(
    () =>
      fetchStudentOverview({
        page,
        limit: PAGE_SIZE,
        ...(debouncedQuery.trim() ? { search: debouncedQuery.trim() } : {}),
        ...(groupId ? { groupId: Number(groupId) } : {}),
        isArchived: showArchived,
      }),
    [fetchStudentOverview, page, debouncedQuery, groupId, showArchived]
  );

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const groupById = useMemo(
    () => new Map(groups.map((group) => [String(group.id), group])),
    [groups]
  );

  const rows = useMemo(
    () =>
      students.map((student) => {
        const detail = studentDetails[String(student.id)] || {};
        const enrollment = getActiveEnrollment(detail.enrollments);
        const group = enrollment
          ? groupById.get(String(enrollment.groupId))
          : null;
        const attendance = getTodayAttendance(detail.todayAttendance);

        return { student, detail, enrollment, group, attendance };
      }),
    [students, studentDetails, groupById]
  );

  const openEdit = (student) => {
    setEditingStudent(student);
    setEditForm(studentToForm(student));
    setEditErrors({});
    setLocalError('');
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    if (!editingStudent || !editForm) return;

    const nextErrors = {};

    if (!editForm.firstName.trim()) nextErrors.firstName = 'الاسم مطلوب.';
    if (!editForm.lastName.trim()) nextErrors.lastName = 'اللقب مطلوب.';
    if (!editForm.dateOfBirth) nextErrors.dateOfBirth = 'تاريخ الميلاد مطلوب.';
    if (!/^0\d{9}$/.test(editForm.guardianPhone.replace(/\s/g, ''))) {
      nextErrors.guardianPhone = 'أدخل رقماً صحيحاً من 10 أرقام.';
    }
    if (!editForm.schoolLevel) nextErrors.schoolLevel = 'اختر المستوى الدراسي.';

    setEditErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await updateStudent(editingStudent.id, {
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        dateOfBirth: editForm.dateOfBirth,
        guardianPhone: editForm.guardianPhone.replace(/\s/g, ''),
        schoolLevel: editForm.schoolLevel,
        initialMemorization: editForm.initialMemorization.trim() || null,
      });
      setEditingStudent(null);
      loadStudents();
    } catch (err) {
      setLocalError(getErrorMessage(err));
    }
  };

  const handleArchive = async () => {
    if (!confirmArchive) return;

    try {
      await archiveStudent(confirmArchive.id);
      setConfirmArchive(null);
      loadStudents();
    } catch (err) {
      setLocalError(getErrorMessage(err));
    }
  };

  return (
    <section className="space-y-5">
      <PageBanner
        title="الطلاب"
        subtitle={`${formatNumber(pagination.total)} طالباً • ${formatNumber(
          groups.length
        )} حلقة`}
        action={
          <div className="flex gap-2.5">
            <Button
              variant="outline"
              type="button"
              onClick={() => window.print()}
            >
              <Download size={18} />
              طباعة
            </Button>
            {isAdmin ? (
              <Button
                type="button"
                icon={<Plus size={18} />}
                onClick={() => navigate(ROUTES.STUDENT_NEW)}
              >
                تسجيل طالب جديد
              </Button>
            ) : null}
          </div>
        }
      />

      <ErrorNotice error={error || localError} onRetry={loadStudents} />

      {successMessage ? (
        <div
          role="status"
          className="rounded-xl border border-brand/20 bg-brand-soft px-3.5 py-3 text-xs font-medium text-brand"
        >
          {successMessage}
        </div>
      ) : null}

      {detailsLoading && !loading ? (
        <p className="text-xs text-muted" role="status">
          جارٍ تحميل بيانات الحلقة والحفظ والحضور…
        </p>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <label className="flex h-10 items-center justify-center gap-2 rounded-xl border border-line bg-white px-2 text-sm sm:px-3">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(event) => {
                setShowArchived(event.target.checked);
                setPage(1);
              }}
              className="h-4 w-4 rounded border-line accent-brand"
            />
            <span className="font-medium text-ink">المؤرشفون</span>
          </label>

          <select
            className="h-10 min-w-0 w-full rounded-xl border border-line bg-white px-2 text-sm outline-none sm:w-auto sm:px-3"
            aria-label="تصفية حسب الحلقة"
            value={groupId}
            onChange={(event) => {
              setGroupId(event.target.value);
              setPage(1);
            }}
          >
            <option value="">كل الحلقات</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex h-10 w-full min-w-0 items-center gap-2 rounded-xl border border-line bg-white px-3 sm:w-auto">
          <Search size={18} aria-hidden="true" />
          <input
            className="min-w-0 w-full bg-transparent text-sm outline-none sm:w-44"
            aria-label="بحث في الطلاب"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="بحث في الطلاب"
          />
        </div>
      </div>

      <Card padding={false} className="overflow-x-auto">
        <table className="hidden w-full border-collapse text-sm sm:table">
          <thead className="bg-canvas text-muted">
            <tr>
              <th className="px-5 py-3.5 text-right">الطالب</th>
              <th className="px-5 py-3.5 text-right">الحلقة</th>
              <th className="px-5 py-3.5 text-right">الأستاذ</th>
              <th className="px-5 py-3.5 text-right">الحفظ</th>
              <th className="px-5 py-3.5 text-right">حالة اليوم</th>
              <th className="px-5 py-3.5">
                <span className="sr-only">الإجراءات</span>
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <TableStateRow colSpan={6} loading />
            ) : rows.length === 0 ? (
              <TableStateRow colSpan={6} empty />
            ) : (
              rows.map(({ student, detail, group, attendance }) => {
                const status = attendance
                  ? ATTENDANCE_STATUS[attendance.status]
                  : null;
                return (
                  <tr key={student.id}>
                    <td className="border-t border-line px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar variant="boy" palette="amber" />
                        <div>
                          <strong className="block text-ink">
                            {studentName(student)}
                          </strong>
                          <span className="text-xs text-muted">
                            {student.schoolLevel || 'بدون مستوى'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="border-t border-line px-5 py-4">
                      {group ? (
                        <div className="flex flex-col">
                          <strong>{group.name}</strong>
                          <span className="text-xs text-muted">
                            {groupAgeRange(group)} • {groupCapacityLabel(group)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted">غير مسجل في حلقة</span>
                      )}
                    </td>

                    <td className="border-t border-line px-5 py-4 text-muted">
                      {groupTeacherNames(group)}
                    </td>

                    <td className="border-t border-line px-5 py-4">
                      {detail.progress ? (
                        <div className="flex flex-col gap-0.5">
                          <strong className="text-ink">
                            {formatNumber(
                              detail.progress.totalRecordedVerses
                            )}{' '}
                            آية مسجلة
                          </strong>
                          <span className="text-xs text-muted">
                            {formatNumber(detail.progress.totalSessions)}{' '}
                            جلسة • تقييم{' '}
                            {detail.progress.averageEvaluation ?? '—'}/5
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted">لا توجد بيانات</span>
                      )}
                    </td>

                    <td className="border-t border-line px-5 py-4">
                      <Badge variant={status?.variant || 'neutral'}>
                        {status?.label || 'لم يُسجّل'}
                      </Badge>
                    </td>

                    <td className="border-t border-line px-5 py-4">
                      <StudentActions
                        student={student}
                        isAdmin={isAdmin}
                        onView={() =>
                          setSelectedRow({ student, detail, group, attendance })
                        }
                        onEdit={() => openEdit(student)}
                        onMove={() => {
                          setLocalError('');
                          setSuccessMessage('');
                          setMovingStudent(student);
                        }}
                        onArchive={() => setConfirmArchive(student)}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        <div className="divide-y divide-line sm:hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-muted" role="status">
              جارٍ التحميل…
            </div>
          ) : rows.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">
              لا توجد نتائج مطابقة
            </div>
          ) : (
            rows.map(({ student, detail, group, attendance }) => {
              const status = attendance
                ? ATTENDANCE_STATUS[attendance.status]
                : null;

              return (
                <article key={student.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar variant="boy" palette="amber" />
                      <div className="min-w-0">
                        <strong className="block break-words text-ink">
                          {studentName(student)}
                        </strong>
                        <span className="text-xs text-muted">
                          {student.schoolLevel || 'بدون مستوى'}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-left">
                      <span className="mb-1 block text-[10px] text-muted">
                        حالة اليوم
                      </span>
                      <Badge variant={status?.variant || 'neutral'}>
                        {status?.label || 'لم يُسجّل'}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid gap-2 rounded-xl bg-canvas p-3 text-sm">
                    <div>
                      <span className="block text-xs text-muted">الحلقة</span>
                      <strong>{group?.name || 'غير مسجل في حلقة'}</strong>
                      {group ? (
                        <span className="block text-xs text-muted">
                          {groupAgeRange(group)} • {groupCapacityLabel(group)}
                        </span>
                      ) : null}
                    </div>
                    <div>
                      <span className="block text-xs text-muted">الأستاذ</span>
                      <span>{groupTeacherNames(group) || '—'}</span>
                    </div>
                    <div>
                      <span className="block text-xs text-muted">الحفظ</span>
                      {detail.progress ? (
                        <span>
                          {formatNumber(detail.progress.totalRecordedVerses)}{' '}
                          آية مسجلة •{' '}
                          {formatNumber(detail.progress.totalSessions)} جلسة •
                          {' تقييم '}
                          {detail.progress.averageEvaluation ?? '—'}/5
                        </span>
                      ) : (
                        <span className="text-muted">لا توجد بيانات</span>
                      )}
                    </div>
                  </div>

                  <StudentActions
                    student={student}
                    isAdmin={isAdmin}
                    mobile
                    onView={() =>
                      setSelectedRow({ student, detail, group, attendance })
                    }
                    onEdit={() => openEdit(student)}
                    onMove={() => {
                      setLocalError('');
                      setSuccessMessage('');
                      setMovingStudent(student);
                    }}
                    onArchive={() => setConfirmArchive(student)}
                  />
                </article>
              );
            })
          )}
        </div>

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onChange={setPage}
          disabled={loading}
        />
      </Card>

      <Modal
        isOpen={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title="بيانات الطالب"
        maxWidth="max-w-2xl"
      >
        {selectedRow ? (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Avatar variant="boy" palette="amber" size="lg" />
                <div>
                  <h4 className="text-base font-extrabold text-ink">
                    {studentName(selectedRow.student)}
                  </h4>
                  <p className="text-xs text-muted">
                    {selectedRow.student.schoolLevel || 'بدون مستوى'}
                  </p>
                </div>
              </div>

              <Badge
                variant={
                  selectedRow.student.isArchived ? 'neutral' : 'success'
                }
              >
                {selectedRow.student.isArchived ? 'مؤرشف' : 'نشط'}
              </Badge>
            </div>

            <div className="grid gap-3 rounded-2xl border border-line bg-canvas/50 p-4 sm:grid-cols-2">
              <div>
                <span className="block text-xs text-muted">تاريخ الميلاد</span>
                <strong>{formatDate(selectedRow.student.dateOfBirth)}</strong>
              </div>
              <div>
                <span className="block text-xs text-muted">هاتف الولي</span>
                <strong dir="ltr" className="tabular-nums">
                  {selectedRow.student.guardianPhone || '—'}
                </strong>
              </div>
              <div>
                <span className="block text-xs text-muted">المحفوظ سابقاً</span>
                <strong>
                  {selectedRow.student.initialMemorization || '—'}
                </strong>
              </div>
              <div>
                <span className="block text-xs text-muted">تاريخ التسجيل</span>
                <strong>{formatDate(selectedRow.student.createdAt)}</strong>
              </div>
            </div>

            <div className="grid gap-3 rounded-2xl border border-line p-4 sm:grid-cols-2">
              <div>
                <span className="block text-xs text-muted">الحلقة</span>
                <strong>{selectedRow.group?.name || 'غير مسجل'}</strong>
                {selectedRow.group ? (
                  <span className="mt-1 block text-xs text-muted">
                    {groupAgeRange(selectedRow.group)} •{' '}
                    {groupTeacherNames(selectedRow.group)}
                  </span>
                ) : null}
              </div>

              <div>
                <span className="block text-xs text-muted">حالة اليوم</span>
                <Badge
                  variant={
                    selectedRow.attendance
                      ? ATTENDANCE_STATUS[selectedRow.attendance.status]
                          ?.variant || 'neutral'
                      : 'neutral'
                  }
                >
                  {selectedRow.attendance
                    ? ATTENDANCE_STATUS[selectedRow.attendance.status]?.label ||
                      selectedRow.attendance.status
                    : 'لم يُسجّل'}
                </Badge>
              </div>

              <div className="sm:col-span-2">
                <span className="block text-xs text-muted">ملخص الحفظ</span>
                {selectedRow.detail.progress ? (
                  <p className="mt-1 leading-relaxed">
                    {formatNumber(
                      selectedRow.detail.progress.newSessions
                    )}{' '}
                    جلسة حفظ جديد،{' '}
                    {formatNumber(
                      selectedRow.detail.progress.revisionSessions
                    )}{' '}
                    جلسة مراجعة، مجموع الآيات المسجلة{' '}
                    {formatNumber(
                      selectedRow.detail.progress.totalRecordedVerses
                    )}
                    ، ومتوسط التقييم{' '}
                    {selectedRow.detail.progress.averageEvaluation ?? '—'}/5.
                  </p>
                ) : (
                  <p className="mt-1 text-muted">لا توجد بيانات حفظ.</p>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(editingStudent)}
        onClose={() => setEditingStudent(null)}
        title="تعديل بيانات الطالب"
        maxWidth="max-w-2xl"
      >
        {editingStudent && editForm ? (
          <form onSubmit={handleEditSubmit} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                name="firstName"
                label="الاسم"
                required
                value={editForm.firstName}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    firstName: event.target.value,
                  }))
                }
                error={editErrors.firstName}
              />
              <TextField
                name="lastName"
                label="اللقب"
                required
                value={editForm.lastName}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    lastName: event.target.value,
                  }))
                }
                error={editErrors.lastName}
              />
              <TextField
                name="dateOfBirth"
                label="تاريخ الميلاد"
                required
                type="date"
                value={editForm.dateOfBirth}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    dateOfBirth: event.target.value,
                  }))
                }
                error={editErrors.dateOfBirth}
              />
              <TextField
                name="guardianPhone"
                label="هاتف ولي الأمر"
                required
                dir="ltr"
                value={editForm.guardianPhone}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    guardianPhone: event.target.value,
                  }))
                }
                error={editErrors.guardianPhone}
              />
              <SelectField
                name="schoolLevel"
                label="المستوى الدراسي"
                required
                value={editForm.schoolLevel}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    schoolLevel: event.target.value,
                  }))
                }
                error={editErrors.schoolLevel}
              >
                <option value="">اختر...</option>
                {SCHOOL_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </SelectField>
              <TextField
                name="initialMemorization"
                label="المحفوظ سابقاً"
                value={editForm.initialMemorization}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    initialMemorization: event.target.value,
                  }))
                }
              />
            </div>

            <ErrorNotice error={localError} />

            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingStudent(null)}
                disabled={saving}
              >
                إلغاء
              </Button>
              <Button type="submit" loading={saving}>
                حفظ التعديلات
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>

      <MoveStudentModal
        student={movingStudent}
        groups={groups}
        onClose={() => setMovingStudent(null)}
        onMoved={async () => {
          setMovingStudent(null);
          setSuccessMessage('تم نقل الطالب إلى الحلقة الجديدة.');
          await Promise.all([loadStudents(), fetchGroups({ limit: 100 })]);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(confirmArchive)}
        title="أرشفة الطالب"
        description={
          confirmArchive
            ? `سيتم أرشفة ${studentName(
                confirmArchive
              )}. يمكن استرجاعه لاحقاً من خلال تصفية المؤرشفين.`
            : ''
        }
        confirmLabel="أرشفة"
        danger
        loading={saving}
        onConfirm={handleArchive}
        onClose={() => setConfirmArchive(null)}
      />
    </section>
  );
}