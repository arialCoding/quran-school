import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Ban,
  BookOpen,
  CalendarPlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  UserPlus,
  UserRoundMinus,
} from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import ErrorNotice from '../../components/common/ErrorNotice';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import { SelectField, TextField } from '../../components/common/FormField';
import PageBanner from '../../components/layout/PageBanner';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  useAuthStore,
  useEnrollmentStore,
  useGroupStore,
  useStudentStore,
  useTeacherStore,
} from '../../stores';
import {
  formatNumber,
  getActiveEnrollment,
  getErrorMessage,
  groupAgeRange,
  groupCapacityLabel,
  studentName,
  teacherName,
  todayISO,
} from '../../utils/apiFormat';

const PAGE_SIZE = 20;
const EMPTY_FORM = {
  name: '',
  minAge: '',
  maxAge: '',
  maxCapacity: '',
};

function groupToForm(group) {
  return {
    name: group.name ?? '',
    minAge: group.minAge ?? '',
    maxAge: group.maxAge ?? '',
    maxCapacity: group.maxCapacity ?? '',
  };
}

function AssignStudentModal({ group, onClose, onEnrolled }) {
  const students = useStudentStore((state) => state.students);
  const studentDetails = useStudentStore((state) => state.studentDetails);
  const pagination = useStudentStore((state) => state.pagination);
  const loading = useStudentStore((state) => state.loading);
  const studentsError = useStudentStore((state) => state.error);
  const fetchStudentOverview = useStudentStore(
    (state) => state.fetchStudentOverview
  );
  const enrollStudent = useEnrollmentStore((state) => state.enrollStudent);
  const saving = useEnrollmentStore((state) => state.saving);

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 350);
  const [page, setPage] = useState(1);
  const [studentId, setStudentId] = useState('');
  const [startDate, setStartDate] = useState(todayISO());
  const [localError, setLocalError] = useState('');

  const loadStudents = useCallback(
    () =>
      fetchStudentOverview({
        page,
        limit: 20,
        isArchived: false,
        ...(debouncedQuery.trim() ? { search: debouncedQuery.trim() } : {}),
      }),
    [fetchStudentOverview, page, debouncedQuery]
  );

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const eligibleStudents = useMemo(
    () =>
      students.filter(
        (student) =>
          !getActiveEnrollment(
            studentDetails[String(student.id)]?.enrollments
          )
      ),
    [students, studentDetails]
  );

  const atCapacity =
    Number(group.maxCapacity) > 0 &&
    Number(group.currentCapacity) >= Number(group.maxCapacity);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError('');
    if (!studentId || !startDate) {
      setLocalError('اختر طالباً وحدد تاريخ بداية التسجيل.');
      return;
    }

    try {
      await enrollStudent({
        studentId: Number(studentId),
        groupId: Number(group.id),
        startDate,
      });
      onEnrolled();
    } catch (error) {
      setLocalError(getErrorMessage(error));
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={`إضافة طالب إلى ${group.name}`}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <ErrorNotice
          error={localError || studentsError}
          onRetry={loadStudents}
        />
        {atCapacity ? (
          <ErrorNotice error="وصلت المجموعة إلى سعتها القصوى." />
        ) : null}
        <div className="relative">
          <Search
            size={17}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
              setStudentId('');
            }}
            placeholder="ابحث عن طالب..."
            aria-label="بحث عن طالب غير مسجل في مجموعة"
            className="h-11 w-full rounded-xl border border-line bg-white pr-10 pl-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
          />
        </div>
        <SelectField
          label="الطالب غير المسجل في مجموعة"
          name="studentId"
          value={studentId}
          onChange={(event) => setStudentId(event.target.value)}
          required
        >
          <option value="">
            {loading ? 'جارٍ تحميل الطلاب…' : 'اختر طالباً'}
          </option>
          {eligibleStudents.map((student) => (
            <option key={student.id} value={student.id}>
              {studentName(student)}
            </option>
          ))}
        </SelectField>
        {!loading && eligibleStudents.length === 0 ? (
          <p className="text-sm text-muted">
            لا يوجد طلاب متاحون في هذه الصفحة. ابحث أو انتقل إلى صفحة أخرى.
          </p>
        ) : null}
        <TextField
          name="startDate"
          label="تاريخ بداية التسجيل"
          type="date"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
          required
        />
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onChange={(nextPage) => {
            setPage(nextPage);
            setStudentId('');
          }}
          disabled={loading}
        />
        <div className="flex justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            إلغاء
          </Button>
          <Button
            type="submit"
            icon={<CalendarPlus size={16} />}
            loading={saving}
            disabled={atCapacity || loading || !eligibleStudents.length}
          >
            إضافة الطالب
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function GroupCard({
  group,
  isAdmin,
  teachers,
  saving,
  selectedTeacherId,
  onSelectTeacher,
  onAssignTeacher,
  onRemoveTeacher,
  onEdit,
  onDeactivate,
  onAddStudent,
}) {
  const assignedTeachers = Array.isArray(group.teachers) ? group.teachers : [];
  const assignedTeacherIds = new Set(
    assignedTeachers.map((teacher) => String(teacher.id))
  );
  const availableTeachers = teachers.filter(
    (teacher) => !assignedTeacherIds.has(String(teacher.id))
  );

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-ink">{group.name}</h2>
          <p className="mt-1 text-xs text-muted">حلقة #{group.id}</p>
        </div>
        <Badge variant={group.isActive ? 'success' : 'neutral'}>
          {group.isActive ? 'نشطة' : 'معطّلة'}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-xl bg-canvas p-3 text-sm">
        <div>
          <span className="block text-xs text-muted">الفئة العمرية</span>
          <strong className="mt-1 block text-ink">{groupAgeRange(group)}</strong>
        </div>
        <div>
          <span className="block text-xs text-muted">الطلاب / السعة</span>
          <strong className="mt-1 block text-ink" dir="ltr">
            {groupCapacityLabel(group)}
          </strong>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-muted">المعلمون</h3>
        {assignedTeachers.length ? (
          <ul className="mt-2 space-y-2">
            {assignedTeachers.map((teacher) => (
              <li
                key={teacher.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="truncate font-medium text-ink">
                  {teacherName(teacher)}
                </span>
                {isAdmin ? (
                  <button
                    type="button"
                    onClick={() => onRemoveTeacher(group, teacher)}
                    disabled={saving}
                    aria-label={`إزالة ${teacherName(teacher)} من ${group.name}`}
                    className="rounded-lg p-1.5 text-muted hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                  >
                    <UserRoundMinus size={16} aria-hidden="true" />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted">لا يوجد معلم مسند.</p>
        )}
      </div>

      {isAdmin ? (
        <div className="mt-auto space-y-3 border-t border-line pt-3">
          {group.isActive && availableTeachers.length ? (
            <div className="flex items-end gap-2">
              <SelectField
                label="إسناد معلم"
                name={`teacher-${group.id}`}
                value={selectedTeacherId}
                onChange={(event) =>
                  onSelectTeacher(group.id, event.target.value)
                }
                className="min-w-0 flex-1"
              >
                <option value="">اختر معلماً</option>
                {availableTeachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacherName(teacher)}
                  </option>
                ))}
              </SelectField>
              <Button
                size="sm"
                icon={<UserPlus size={16} />}
                onClick={() => onAssignTeacher(group)}
                disabled={!selectedTeacherId || saving}
                aria-label={`إسناد معلم إلى ${group.name}`}
              >
                إسناد
              </Button>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {group.isActive ? (
              <Button
                variant="soft"
                size="sm"
                icon={<UserPlus size={15} />}
                onClick={() => onAddStudent(group)}
                disabled={
                  Number(group.maxCapacity) > 0 &&
                  Number(group.currentCapacity) >= Number(group.maxCapacity)
                }
              >
                إضافة طالب
              </Button>
            ) : null}
            <Button
              variant="outline"
              size="sm"
              icon={<Pencil size={15} />}
              onClick={() => onEdit(group)}
            >
              تعديل
            </Button>
            {group.isActive ? (
              <Button
                variant="ghost"
                size="sm"
                icon={<Ban size={15} />}
                onClick={() => onDeactivate(group)}
              >
                تعطيل
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </Card>
  );
}

export default function GroupsPage() {
  const role = useAuthStore((state) => state.user?.role);
  const isAdmin = role === 'ADMIN';

  const groups = useGroupStore((state) => state.groups);
  const pagination = useGroupStore((state) => state.pagination);
  const loading = useGroupStore((state) => state.loading);
  const saving = useGroupStore((state) => state.saving);
  const groupsError = useGroupStore((state) => state.error);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);
  const createGroup = useGroupStore((state) => state.createGroup);
  const updateGroup = useGroupStore((state) => state.updateGroup);
  const deactivateGroup = useGroupStore((state) => state.deactivateGroup);
  const assignTeacher = useGroupStore((state) => state.assignTeacher);
  const removeTeacher = useGroupStore((state) => state.removeTeacher);

  const teachers = useTeacherStore((state) => state.teachers);
  const teachersError = useTeacherStore((state) => state.error);
  const fetchTeachers = useTeacherStore((state) => state.fetchTeachers);

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 350);
  const [page, setPage] = useState(1);
  const [showInactive, setShowInactive] = useState(false);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [groupForStudent, setGroupForStudent] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);
  const [selectedTeacherIds, setSelectedTeacherIds] = useState({});
  const [localError, setLocalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadGroups = useCallback(
    () =>
      fetchGroups({
        page,
        limit: PAGE_SIZE,
        ...(debouncedQuery.trim() ? { search: debouncedQuery.trim() } : {}),
      }),
    [fetchGroups, page, debouncedQuery]
  );

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  useEffect(() => {
    if (isAdmin) fetchTeachers({ limit: 100 });
  }, [fetchTeachers, isAdmin]);

  const visibleGroups = useMemo(
    () =>
      groups.filter((group) =>
        showInactive ? group.isActive === false : group.isActive !== false
      ),
    [groups, showInactive]
  );

  const activeTeachers = useMemo(
    () => teachers.filter((teacher) => teacher.isActive !== false),
    [teachers]
  );

  const refreshGroups = async () => {
    await loadGroups();
    if (isAdmin) await fetchTeachers({ limit: 100 });
  };

  const openCreate = () => {
    setEditingGroup(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setLocalError('');
    setSuccessMessage('');
    setIsGroupModalOpen(true);
  };

  const openEdit = (group) => {
    setEditingGroup(group);
    setForm(groupToForm(group));
    setFormErrors({});
    setLocalError('');
    setSuccessMessage('');
    setIsGroupModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError('');
    setSuccessMessage('');

    const errors = {};
    const minAge = Number(form.minAge);
    const maxAge = Number(form.maxAge);
    const maxCapacity = Number(form.maxCapacity);
    if (!form.name.trim()) errors.name = 'اسم المجموعة مطلوب.';
    if (form.minAge === '' || !Number.isInteger(minAge) || minAge < 0) {
      errors.minAge = 'أدخل عمراً صحيحاً.';
    }
    if (
      form.maxAge === '' ||
      !Number.isInteger(maxAge) ||
      maxAge < 0 ||
      (Number.isInteger(minAge) && maxAge < minAge)
    ) {
      errors.maxAge = 'يجب أن يكون العمر الأعلى أكبر من أو مساوياً للأدنى.';
    }
    if (
      form.maxCapacity === '' ||
      !Number.isInteger(maxCapacity) ||
      maxCapacity < 1
    ) {
      errors.maxCapacity = 'يجب أن تكون السعة طالباً واحداً على الأقل.';
    }
    setFormErrors(errors);
    if (Object.keys(errors).length) return;

    const payload = {
      name: form.name.trim(),
      minAge,
      maxAge,
      maxCapacity,
    };

    try {
      if (editingGroup) {
        await updateGroup(editingGroup.id, payload);
      } else {
        await createGroup(payload);
      }
      setEditingGroup(null);
      setIsGroupModalOpen(false);
      setSuccessMessage(
        editingGroup ? 'تم تحديث بيانات المجموعة.' : 'تم إنشاء المجموعة.'
      );
      await loadGroups();
    } catch (error) {
      setLocalError(getErrorMessage(error));
    }
  };

  const handleAssignTeacher = async (group) => {
    const teacherId = selectedTeacherIds[group.id];
    if (!teacherId) return;

    setLocalError('');
    setSuccessMessage('');
    try {
      await assignTeacher(group.id, Number(teacherId));
      setSelectedTeacherIds((current) => ({ ...current, [group.id]: '' }));
      setSuccessMessage('تم إسناد المعلم إلى المجموعة.');
      await refreshGroups();
    } catch (error) {
      setLocalError(getErrorMessage(error));
    }
  };

  const handleRemoveTeacher = async (group, teacher) => {
    setLocalError('');
    setSuccessMessage('');
    try {
      await removeTeacher(group.id, teacher.id);
      setSuccessMessage('تم إزالة المعلم من المجموعة.');
      await refreshGroups();
    } catch (error) {
      setLocalError(getErrorMessage(error));
    }
  };

  const handleDeactivate = async () => {
    if (!confirmDeactivate) return;

    setLocalError('');
    setSuccessMessage('');
    try {
      await deactivateGroup(confirmDeactivate.id);
      setConfirmDeactivate(null);
      setSuccessMessage('تم تعطيل المجموعة.');
      await loadGroups();
    } catch (error) {
      setLocalError(getErrorMessage(error));
    }
  };

  const handleRetry = () => refreshGroups();
  const pageError = localError || groupsError || (isAdmin ? teachersError : null);

  return (
    <section className="space-y-5">
      <PageBanner
        title="المجموعات"
        subtitle={`${formatNumber(pagination.total)} مجموعة مسجلة`}
        action={
          isAdmin ? (
            <Button
              icon={<Plus size={18} />}
              onClick={openCreate}
            >
              مجموعة جديدة
            </Button>
          ) : null
        }
      />

      <ErrorNotice error={pageError} onRetry={handleRetry} />

      {successMessage ? (
        <div
          role="status"
          className="rounded-xl border border-brand/20 bg-brand-soft px-3.5 py-3 text-xs font-medium text-brand"
        >
          {successMessage}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-muted">
          {showInactive ? 'المجموعات المعطّلة' : 'المجموعات النشطة'}{' '}
          <b className="text-ink">{formatNumber(visibleGroups.length)}</b>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin ? (
            <button
              type="button"
              aria-pressed={showInactive}
              onClick={() => setShowInactive((current) => !current)}
              className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas"
            >
              {showInactive ? 'عرض النشطة' : 'عرض المعطّلة'}
            </button>
          ) : null}
          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="ابحث عن مجموعة..."
              aria-label="بحث في المجموعات"
              className="h-11 w-full rounded-xl border border-line bg-white pr-10 pl-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
            />
          </div>
        </div>
      </div>

      {loading && groups.length === 0 ? (
        <Card className="flex items-center justify-center gap-2 py-12 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          جارٍ تحميل المجموعات…
        </Card>
      ) : visibleGroups.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-12 text-center">
          <BookOpen size={36} className="text-brand" aria-hidden="true" />
          <p className="font-bold text-ink">
            {showInactive
              ? 'لا توجد مجموعات معطّلة.'
              : groups.length
                ? 'لا توجد مجموعات مطابقة.'
                : 'لا توجد مجموعات بعد.'}
          </p>
          {isAdmin && !showInactive && groups.length === 0 ? (
            <Button icon={<Plus size={17} />} onClick={openCreate}>
              إنشاء أول مجموعة
            </Button>
          ) : null}
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              isAdmin={isAdmin}
              teachers={activeTeachers}
              saving={saving}
              selectedTeacherId={selectedTeacherIds[group.id] ?? ''}
              onSelectTeacher={(groupId, teacherId) =>
                setSelectedTeacherIds((current) => ({
                  ...current,
                  [groupId]: teacherId,
                }))
              }
              onAssignTeacher={handleAssignTeacher}
              onRemoveTeacher={handleRemoveTeacher}
              onEdit={openEdit}
              onDeactivate={setConfirmDeactivate}
              onAddStudent={setGroupForStudent}
            />
          ))}
        </div>
      )}

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onChange={setPage}
        disabled={loading}
      />

      {groupForStudent ? (
        <AssignStudentModal
          group={groupForStudent}
          onClose={() => setGroupForStudent(null)}
          onEnrolled={async () => {
            setGroupForStudent(null);
            setSuccessMessage('تم تسجيل الطالب في المجموعة.');
            await refreshGroups();
          }}
        />
      ) : null}

      <Modal
        isOpen={isAdmin && isGroupModalOpen}
        onClose={() => {
          setEditingGroup(null);
          setIsGroupModalOpen(false);
          setLocalError('');
        }}
        title={editingGroup ? 'تعديل المجموعة' : 'إنشاء مجموعة'}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <ErrorNotice error={localError} />
          <TextField
            name="name"
            label="اسم المجموعة"
            required
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
            error={formErrors.name}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              name="minAge"
              label="أدنى عمر"
              type="number"
              min="0"
              required
              value={form.minAge}
              onChange={(event) =>
                setForm((current) => ({ ...current, minAge: event.target.value }))
              }
              error={formErrors.minAge}
            />
            <TextField
              name="maxAge"
              label="أعلى عمر"
              type="number"
              min="0"
              required
              value={form.maxAge}
              onChange={(event) =>
                setForm((current) => ({ ...current, maxAge: event.target.value }))
              }
              error={formErrors.maxAge}
            />
          </div>
          <TextField
            name="maxCapacity"
            label="السعة القصوى"
            type="number"
            min="1"
            required
            value={form.maxCapacity}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                maxCapacity: event.target.value,
              }))
            }
            error={formErrors.maxCapacity}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setEditingGroup(null);
                setIsGroupModalOpen(false);
              }}
              disabled={saving}
            >
              إلغاء
            </Button>
            <Button type="submit" loading={saving}>
              {editingGroup ? 'حفظ التعديلات' : 'إنشاء المجموعة'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmDeactivate)}
        title="تعطيل المجموعة"
        description={`هل تريد تعطيل مجموعة "${
          confirmDeactivate?.name ?? ''
        }"؟`}
        confirmLabel="تعطيل المجموعة"
        onConfirm={handleDeactivate}
        onClose={() => setConfirmDeactivate(null)}
        loading={saving}
        danger
      />
    </section>
  );
}
