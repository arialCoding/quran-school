import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, KeyRound, Pencil, Plus, Search, UserPlus, X } from 'lucide-react';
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
import { useGroupStore, useTeacherStore } from '../../stores';
import {
  formatNumber,
  getErrorMessage,
  teacherName,
} from '../../utils/apiFormat';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

const PAGE_SIZE = 20;

function teacherToForm(teacher) {
  return {
    firstName: teacher.firstName ?? '',
    lastName: teacher.lastName ?? '',
    dateOfBirth: teacher.dateOfBirth ?? '',
    phone: teacher.phone ?? '',
    email: teacher.email ?? '',
    profession: teacher.profession ?? '',
  };
}

export default function TeachersPage() {
  const navigate = useNavigate();

  const teachers = useTeacherStore((state) => state.teachers);
  const pagination = useTeacherStore((state) => state.pagination);
  const loading = useTeacherStore((state) => state.loading);
  const saving = useTeacherStore((state) => state.saving);
  const error = useTeacherStore((state) => state.error);
  const fetchTeachers = useTeacherStore((state) => state.fetchTeachers);
  const updateTeacher = useTeacherStore((state) => state.updateTeacher);
  const deactivateTeacher = useTeacherStore(
    (state) => state.deactivateTeacher
  );
  const resetTeacherPassword = useTeacherStore(
    (state) => state.resetTeacherPassword
  );

  const groups = useGroupStore((state) => state.groups);
  const groupsLoading = useGroupStore((state) => state.loading);
  const groupsError = useGroupStore((state) => state.error);
  const groupSaving = useGroupStore((state) => state.saving);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);
  const assignTeacher = useGroupStore((state) => state.assignTeacher);
  const removeTeacher = useGroupStore((state) => state.removeTeacher);

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 350);
  const [page, setPage] = useState(1);

  const [editingTeacher, setEditingTeacher] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editErrors, setEditErrors] = useState({});
  const [assignmentGroupId, setAssignmentGroupId] = useState('');
  const [assignmentMessage, setAssignmentMessage] = useState('');

  const [resetTeacher, setResetTeacher] = useState(null);
  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});

  const [confirmDeactivate, setConfirmDeactivate] = useState(null);
  const [localError, setLocalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadTeachers = useCallback(
    () =>
      fetchTeachers({
        page,
        limit: PAGE_SIZE,
        ...(debouncedQuery.trim() ? { search: debouncedQuery.trim() } : {}),
      }),
    [fetchTeachers, page, debouncedQuery]
  );

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  useEffect(() => {
    fetchGroups({ limit: 100 });
  }, [fetchGroups]);

  const openEdit = (teacher) => {
    setEditingTeacher(teacher);
    setEditForm(teacherToForm(teacher));
    setEditErrors({});
    setAssignmentGroupId('');
    setAssignmentMessage('');
    setLocalError('');
    setSuccessMessage('');
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    if (!editingTeacher || !editForm) return;

    const nextErrors = {};

    if (!editForm.firstName.trim()) nextErrors.firstName = 'الاسم مطلوب.';
    if (!editForm.lastName.trim()) nextErrors.lastName = 'اللقب مطلوب.';
    if (!/^0\d{9}$/.test(editForm.phone.replace(/\s/g, ''))) {
      nextErrors.phone = 'أدخل رقماً صحيحاً من 10 أرقام.';
    }
    if (
      editForm.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email.trim())
    ) {
      nextErrors.email = 'أدخل بريداً إلكترونياً صحيحاً.';
    }

    setEditErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await updateTeacher(editingTeacher.id, {
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        dateOfBirth: editForm.dateOfBirth || null,
        phone: editForm.phone.replace(/\s/g, ''),
        email: editForm.email.trim() || null,
        profession: editForm.profession.trim() || null,
      });
      setEditingTeacher(null);
      setSuccessMessage('تم تحديث بيانات المعلم.');
      loadTeachers();
    } catch (err) {
      setLocalError(getErrorMessage(err));
    }
  };

  const openResetPassword = (teacher) => {
    setResetTeacher(teacher);
    setPasswordForm({ newPassword: '', confirmPassword: '' });
    setPasswordErrors({});
    setLocalError('');
    setSuccessMessage('');
  };

  const assignedGroups = useMemo(() => {
    if (!editingTeacher) return [];

    const inStore = groups.filter((group) =>
      (Array.isArray(group.teachers) ? group.teachers : []).some(
        (teacher) => String(teacher.id) === String(editingTeacher.id)
      )
    );

    if (groups.length > 0) return inStore;

    return Array.isArray(editingTeacher.groups) ? editingTeacher.groups : [];
  }, [groups, editingTeacher]);

  const availableGroups = useMemo(() => {
    const assignedIds = new Set(
      assignedGroups.map((group) => String(group.id))
    );

    return groups.filter(
      (group) =>
        group.isActive !== false && !assignedIds.has(String(group.id))
    );
  }, [groups, assignedGroups]);

  const handleAssignGroup = async () => {
    if (!editingTeacher || !assignmentGroupId) return;

    setLocalError('');
    setAssignmentMessage('');

    try {
      await assignTeacher(Number(assignmentGroupId), editingTeacher.id);
      setAssignmentGroupId('');
      setAssignmentMessage('تم إسناد المعلم إلى المجموعة.');
      await loadTeachers();
    } catch (err) {
      setLocalError(getErrorMessage(err));
    }
  };

  const handleRemoveGroup = async (group) => {
    if (!editingTeacher) return;

    setLocalError('');
    setAssignmentMessage('');

    try {
      await removeTeacher(group.id, editingTeacher.id);
      setAssignmentMessage('تم إزالة المعلم من المجموعة.');
      await loadTeachers();
    } catch (err) {
      setLocalError(getErrorMessage(err));
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    if (!resetTeacher) return;

    const nextErrors = {};

    if (passwordForm.newPassword.length < 8) {
      nextErrors.newPassword = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.';
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      nextErrors.confirmPassword = 'كلمتا المرور غير متطابقتين.';
    }

    setPasswordErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await resetTeacherPassword(resetTeacher.id, passwordForm.newPassword);
      setResetTeacher(null);
      setSuccessMessage('تم تحديث كلمة مرور المعلم.');
    } catch (err) {
      setLocalError(getErrorMessage(err));
    }
  };

  const handleDeactivate = async () => {
    if (!confirmDeactivate) return;

    try {
      await deactivateTeacher(confirmDeactivate.id);
      setConfirmDeactivate(null);
      setSuccessMessage('تم تعطيل حساب المعلم.');
      loadTeachers();
    } catch (err) {
      setLocalError(getErrorMessage(err));
    }
  };

  return (
    <section className="space-y-5">
      <PageBanner
        title="المعلمون"
        subtitle={`${formatNumber(pagination.total)} معلمين مسجلين`}
        action={
          <Button
            type="button"
            icon={<Plus size={18} />}
            onClick={() => navigate(ROUTES.TEACHER_NEW)}
          >
            إضافة أستاذ
          </Button>
        }
      />

      <ErrorNotice
        error={error || groupsError || localError}
        onRetry={() => {
          loadTeachers();
          fetchGroups({ limit: 100 });
        }}
      />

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
          إجمالي المعلمين{' '}
          <b className="text-ink">{formatNumber(pagination.total)}</b>
        </p>

        <div className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3">
          <Search size={18} aria-hidden="true" />
          <input
            className="w-44 bg-transparent text-sm outline-none"
            aria-label="بحث في المعلمين"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="بحث في المعلمين"
          />
        </div>
      </div>

      <Card padding={false} className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-canvas text-muted">
            <tr>
              <th className="px-5 py-3.5 text-right">المعلم</th>
              <th className="px-5 py-3.5 text-right">رقم الهاتف</th>
              <th className="px-5 py-3.5 text-right">البريد الإلكتروني</th>
              <th className="px-5 py-3.5 text-right">الحلقات المسندة</th>
              <th className="px-5 py-3.5 text-right">المهنة</th>
              <th className="px-5 py-3.5 text-right">الحالة</th>
              <th className="px-5 py-3.5">
                <span className="sr-only">الإجراءات</span>
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <TableStateRow colSpan={7} loading />
            ) : teachers.length === 0 ? (
              <TableStateRow
                colSpan={7}
                empty
                emptyLabel="لا يوجد معلمون مطابقون"
              />
            ) : (
              teachers.map((teacher) => (
                <tr key={teacher.id}>
                  <td className="border-t border-line px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar variant="supervisor" />
                      <div>
                        <strong className="block text-ink">
                          {teacherName(teacher)}
                        </strong>
                        <span className="text-xs text-muted">
                          معلم #{teacher.id}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td
                    className="tabular-nums border-t border-line px-5 py-4 text-muted"
                    dir="ltr"
                  >
                    {teacher.phone || '—'}
                  </td>

                  <td
                    className="border-t border-line px-5 py-4 text-muted"
                    dir="ltr"
                  >
                    {teacher.email || '—'}
                  </td>

                  <td className="border-t border-line px-5 py-4">
                    {teacher.groups?.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {teacher.groups.map((group) => (
                          <Badge key={group.id} variant="info">
                            {group.name}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted">غير مسند</span>
                    )}
                  </td>

                  <td className="border-t border-line px-5 py-4 text-muted">
                    {teacher.profession || '—'}
                  </td>

                  <td className="border-t border-line px-5 py-4">
                    <Badge variant={teacher.isActive ? 'success' : 'neutral'}>
                      {teacher.isActive ? 'نشط' : 'معطّل'}
                    </Badge>
                  </td>

                  <td className="border-t border-line px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(teacher)}
                        aria-label={`تعديل ${teacherName(teacher)}`}
                        className="rounded-lg p-2 text-muted hover:bg-canvas"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() => openResetPassword(teacher)}
                        aria-label={`إعادة تعيين كلمة مرور ${teacherName(
                          teacher
                        )}`}
                        className="rounded-lg p-2 text-muted hover:bg-canvas"
                      >
                        <KeyRound size={18} />
                      </button>

                      {teacher.isActive ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeactivate(teacher)}
                          aria-label={`تعطيل ${teacherName(teacher)}`}
                          className="rounded-lg p-2 text-muted hover:bg-danger-soft hover:text-danger"
                        >
                          <Ban size={18} />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onChange={setPage}
          disabled={loading}
        />
      </Card>

      <Modal
        isOpen={Boolean(editingTeacher)}
        onClose={() => setEditingTeacher(null)}
        title="تعديل بيانات المعلم"
        maxWidth="max-w-2xl"
      >
        {editingTeacher && editForm ? (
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
                label="تاريخ الميلاد (اختياري)"
                type="date"
                value={editForm.dateOfBirth}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    dateOfBirth: event.target.value,
                  }))
                }
              />
              <TextField
                name="phone"
                label="رقم الهاتف"
                required
                dir="ltr"
                value={editForm.phone}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    phone: event.target.value,
                  }))
                }
                error={editErrors.phone}
              />
              <TextField
                name="email"
                label="البريد الإلكتروني (اختياري)"
                type="email"
                dir="ltr"
                value={editForm.email}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
                error={editErrors.email}
              />
              <TextField
                name="profession"
                label="المهنة (اختياري)"
                value={editForm.profession}
                onChange={(event) =>
                  setEditForm((current) => ({
                    ...current,
                    profession: event.target.value,
                  }))
                }
              />
            </div>

            <div className="space-y-3 rounded-2xl border border-line p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-ink">المجموعات المسندة</h4>
                <span className="text-xs text-muted">
                  يمكن إسناد المعلم إلى أكثر من مجموعة.
                </span>
              </div>

              {assignedGroups.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {assignedGroups.map((group) => (
                    <Badge key={group.id} variant="info" className="gap-1.5">
                      <span>{group.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveGroup(group)}
                        disabled={groupSaving}
                        aria-label={`إزالة ${group.name} من مجموعات المعلم`}
                        className="rounded-full p-0.5 text-indigo-700/70 transition-colors hover:bg-white/60 hover:text-danger disabled:opacity-50"
                      >
                        <X size={12} aria-hidden="true" />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  لم يُسند هذا المعلم إلى أي مجموعة بعد.
                </p>
              )}

              <div className="flex flex-col gap-3 border-t border-line pt-3 sm:flex-row sm:items-end">
                <SelectField
                  name="assignmentGroupId"
                  label="إسناد إلى مجموعة"
                  value={assignmentGroupId}
                  onChange={(event) =>
                    setAssignmentGroupId(event.target.value)
                  }
                  disabled={groupsLoading || groupSaving}
                  className="min-w-0 flex-1"
                >
                  <option value="">
                    {groupsLoading ? 'جارٍ تحميل المجموعات…' : 'اختر مجموعة'}
                  </option>
                  {availableGroups.map((group) => (
                    <option key={group.id} value={group.id}>
                      {group.name}
                    </option>
                  ))}
                </SelectField>

                <Button
                  type="button"
                  size="md"
                  icon={<UserPlus size={16} />}
                  onClick={handleAssignGroup}
                  disabled={!assignmentGroupId || groupSaving}
                  loading={groupSaving && Boolean(assignmentGroupId)}
                >
                  إسناد
                </Button>
              </div>

              {!groupsLoading && availableGroups.length === 0 ? (
                <p className="text-xs text-muted">
                  لا توجد مجموعات نشطة أخرى متاحة للإسناد.
                </p>
              ) : null}

              {assignmentMessage ? (
                <p className="text-xs font-medium text-brand">
                  {assignmentMessage}
                </p>
              ) : null}
            </div>

            <ErrorNotice error={localError} />

            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingTeacher(null)}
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

      <Modal
        isOpen={Boolean(resetTeacher)}
        onClose={() => setResetTeacher(null)}
        title="إعادة تعيين كلمة المرور"
        maxWidth="max-w-md"
      >
        {resetTeacher ? (
          <form onSubmit={handleResetPassword} noValidate className="space-y-4">
            <p className="text-sm text-muted">
              سيتم تعيين كلمة مرور جديدة للمعلم{' '}
              <strong className="text-ink">{teacherName(resetTeacher)}</strong>.
            </p>

            <TextField
              name="newPassword"
              label="كلمة المرور الجديدة"
              required
              type="password"
              dir="ltr"
              value={passwordForm.newPassword}
              onChange={(event) =>
                setPasswordForm((current) => ({
                  ...current,
                  newPassword: event.target.value,
                }))
              }
              error={passwordErrors.newPassword}
            />

            <TextField
              name="confirmPassword"
              label="تأكيد كلمة المرور"
              required
              type="password"
              dir="ltr"
              value={passwordForm.confirmPassword}
              onChange={(event) =>
                setPasswordForm((current) => ({
                  ...current,
                  confirmPassword: event.target.value,
                }))
              }
              error={passwordErrors.confirmPassword}
            />

            <ErrorNotice error={localError} />

            <div className="flex justify-end gap-2.5 border-t border-line pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setResetTeacher(null)}
                disabled={saving}
              >
                إلغاء
              </Button>
              <Button type="submit" loading={saving}>
                تعيين كلمة المرور
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmDeactivate)}
        title="تعطيل حساب المعلم"
        description={
          confirmDeactivate
            ? `سيتم تعطيل حساب ${teacherName(
                confirmDeactivate
              )}. لن يتمكن من تسجيل الدخول بعد ذلك.`
            : ''
        }
        confirmLabel="تعطيل"
        danger
        loading={saving}
        onConfirm={handleDeactivate}
        onClose={() => setConfirmDeactivate(null)}
      />
    </section>
  );
}