import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Save } from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ErrorNotice from '../../components/common/ErrorNotice';
import { SelectField, TextField } from '../../components/common/FormField';
import PageBanner from '../../components/layout/PageBanner';
import { ROUTES } from '../../constants/routes';
import { useGroupStore, useTeacherStore } from '../../stores';
import {
  getErrorMessage,
  groupAgeRange,
} from '../../utils/apiFormat';

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  phone: '',
  email: '',
  profession: 'Teacher',
  username: '',
  password: '',
  groupId: '',
};

export default function TeacherCreatePage() {
  const navigate = useNavigate();

  const createTeacher = useTeacherStore((state) => state.createTeacher);
  const savingTeacher = useTeacherStore((state) => state.saving);

  const assignTeacher = useGroupStore((state) => state.assignTeacher);
  const savingGroup = useGroupStore((state) => state.saving);

  const groups = useGroupStore((state) => state.groups);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [createdTeacher, setCreatedTeacher] = useState(null);

  useEffect(() => {
    fetchGroups({ limit: 100 });
  }, [fetchGroups]);

  const setField = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setNotice(null);
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.firstName.trim()) nextErrors.firstName = 'الاسم مطلوب.';
    if (!form.lastName.trim()) nextErrors.lastName = 'اللقب مطلوب.';
    if (!/^0\d{9}$/.test(form.phone.replace(/\s/g, ''))) {
      nextErrors.phone = 'أدخل رقماً صحيحاً من 10 أرقام.';
    }
    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      nextErrors.email = 'أدخل بريداً إلكترونياً صحيحاً.';
    }
    if (!/^[a-z0-9._-]{3,}$/i.test(form.username.trim())) {
      nextErrors.username = '3 أحرف على الأقل (لاتينية وأرقام فقط).';
    }
    if (form.password.length < 8) {
      nextErrors.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice(null);

    if (!validate()) return;

    try {
      const teacher = await createTeacher({
        username: form.username.trim(),
        password: form.password,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        dateOfBirth: form.dateOfBirth || undefined,
        phone: form.phone.replace(/\s/g, ''),
        email: form.email.trim() || undefined,
        profession: form.profession.trim() || 'Teacher',
      });

      if (!form.groupId) {
        navigate(ROUTES.TEACHERS);
        return;
      }

      try {
        await assignTeacher(Number(form.groupId), teacher.id);
        navigate(ROUTES.TEACHERS);
      } catch (assignError) {
        setCreatedTeacher(teacher);
        setNotice({
          type: 'warning',
          text: `تم إنشاء حساب المعلم، لكن تعذر إسناده إلى الحلقة: ${getErrorMessage(
            assignError
          )}. يمكنك إسناده لاحقاً من صفحة المجموعات.`,
        });
      }
    } catch (error) {
      setNotice({
        type: 'error',
        text: getErrorMessage(error),
      });
    }
  };

  if (createdTeacher) {
    return (
      <section className="space-y-5">
        <PageBanner
          title="تم إنشاء حساب المعلم"
          subtitle="تم حفظ الحساب بنجاح، لكن إسناده إلى الحلقة لم يكتمل."
        />

        <Card className="space-y-4">
          <p className="text-sm leading-relaxed text-ink">
            تم إنشاء حساب المعلم{' '}
            <strong>
              {createdTeacher.firstName} {createdTeacher.lastName}
            </strong>{' '}
            باسم المستخدم{' '}
            <strong dir="ltr" className="tabular-nums">
              {createdTeacher.username || form.username}
            </strong>
            . يمكنك إسناده إلى حلقة لاحقاً من صفحة المجموعات.
          </p>

          <ErrorNotice error={notice?.text} />

          <div className="flex flex-wrap gap-2.5">
            <Button onClick={() => navigate(ROUTES.TEACHERS)}>
              الانتقال إلى المعلمين
            </Button>
            <Button variant="outline" onClick={() => navigate(ROUTES.GROUPS)}>
              إدارة المجموعات
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <PageBanner
        title="إضافة أستاذ"
        subtitle="أنشئ حساباً للأستاذ ليتمكن من تسجيل الدخول."
      />

      <Link
        to={ROUTES.TEACHERS}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand"
      >
        <ArrowRight size={16} />
        العودة إلى المعلمين
      </Link>

      <ErrorNotice error={notice?.type === 'error' ? notice.text : ''} />

      <Card padding={false}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="border-b border-line p-5 md:p-7">
            <h2 className="mb-1 text-lg font-bold">البيانات الشخصية</h2>
            <p className="mb-4 text-sm text-muted">
              الاسم ووسيلة التواصل وبيانات الحساب.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                name="firstName"
                label="الاسم"
                required
                placeholder="مثال: عمر"
                value={form.firstName}
                onChange={setField('firstName')}
                error={errors.firstName}
              />
              <TextField
                name="lastName"
                label="اللقب"
                required
                placeholder="مثال: الحداد"
                value={form.lastName}
                onChange={setField('lastName')}
                error={errors.lastName}
              />
              <TextField
                name="dateOfBirth"
                label="تاريخ الميلاد (اختياري)"
                type="date"
                value={form.dateOfBirth}
                onChange={setField('dateOfBirth')}
              />
              <TextField
                name="phone"
                label="رقم الهاتف"
                required
                type="tel"
                dir="ltr"
                placeholder="0550000000"
                value={form.phone}
                onChange={setField('phone')}
                error={errors.phone}
              />
              <TextField
                name="email"
                label="البريد الإلكتروني (اختياري)"
                type="email"
                dir="ltr"
                placeholder="teacher@example.com"
                value={form.email}
                onChange={setField('email')}
                error={errors.email}
              />
              <TextField
                name="profession"
                label="المهنة (اختياري)"
                placeholder="Teacher"
                value={form.profession}
                onChange={setField('profession')}
              />
            </div>
          </div>

          <div className="border-b border-line p-5 md:p-7">
            <h2 className="mb-1 text-lg font-bold">حساب الدخول</h2>
            <p className="mb-4 text-sm text-muted">
              يستخدمها الأستاذ للدخول من جهازه عبر شبكة المدرسة.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                name="username"
                label="اسم المستخدم"
                required
                dir="ltr"
                placeholder="omar.haddad"
                value={form.username}
                onChange={setField('username')}
                error={errors.username}
                hint="3 أحرف على الأقل، أحرف لاتينية وأرقام فقط."
              />
              <TextField
                name="password"
                label="كلمة المرور المؤقتة"
                required
                type="password"
                dir="ltr"
                placeholder="••••••••"
                value={form.password}
                onChange={setField('password')}
                error={errors.password}
                hint="8 أحرف على الأقل."
              />
            </div>
          </div>

          <div className="p-5 md:p-7">
            <h2 className="mb-1 text-lg font-bold">إسناد اختياري إلى حلقة</h2>
            <p className="mb-4 text-sm text-muted">
              يمكنك إسناد الحلقة الآن أو لاحقاً من صفحة المجموعات.
            </p>

            <SelectField
              name="groupId"
              label="الحلقة المسندة"
              value={form.groupId}
              onChange={setField('groupId')}
            >
              <option value="">بدون حلقة حالياً</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name} — {groupAgeRange(group)}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-line p-5 md:px-7">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(ROUTES.TEACHERS)}
              disabled={savingTeacher || savingGroup}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              icon={<Save size={18} />}
              loading={savingTeacher || savingGroup}
            >
              حفظ الأستاذ
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
}