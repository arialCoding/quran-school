import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Save } from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ErrorNotice from '../../components/common/ErrorNotice';
import { SelectField, TextField } from '../../components/common/FormField';
import PageBanner from '../../components/layout/PageBanner';
import { ROUTES } from '../../constants/routes';
import {
  useEnrollmentStore,
  useGroupStore,
  useStudentStore,
} from '../../stores';
import {
  getErrorMessage,
  groupAgeRange,
  SCHOOL_LEVELS,
  todayISO,
} from '../../utils/apiFormat';

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  guardianPhone: '',
  schoolLevel: '',
  initialMemorization: '',
  groupId: '',
  startDate: todayISO(),
};

export default function AddStudentPage() {
  const navigate = useNavigate();

  const createStudent = useStudentStore((state) => state.createStudent);
  const savingStudent = useStudentStore((state) => state.saving);

  const enrollStudent = useEnrollmentStore((state) => state.enrollStudent);
  const savingEnrollment = useEnrollmentStore((state) => state.saving);

  const groups = useGroupStore((state) => state.groups);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [createdStudent, setCreatedStudent] = useState(null);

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
    if (!form.dateOfBirth) nextErrors.dateOfBirth = 'تاريخ الميلاد مطلوب.';
    if (!/^0\d{9}$/.test(form.guardianPhone.replace(/\s/g, ''))) {
      nextErrors.guardianPhone = 'أدخل رقماً صحيحاً من 10 أرقام.';
    }
    if (!form.schoolLevel) nextErrors.schoolLevel = 'اختر المستوى الدراسي.';
    if (form.groupId && !form.startDate) {
      nextErrors.startDate = 'تاريخ بداية التسجيل مطلوب.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice(null);

    if (!validate()) return;

    try {
      const student = await createStudent({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        dateOfBirth: form.dateOfBirth,
        guardianPhone: form.guardianPhone.replace(/\s/g, ''),
        schoolLevel: form.schoolLevel,
        ...(form.initialMemorization.trim()
          ? { initialMemorization: form.initialMemorization.trim() }
          : {}),
      });

      if (!form.groupId) {
        navigate(ROUTES.STUDENTS);
        return;
      }

      try {
        await enrollStudent({
          studentId: student.id,
          groupId: Number(form.groupId),
          startDate: form.startDate || todayISO(),
        });
        navigate(ROUTES.STUDENTS);
      } catch (enrollError) {
        setCreatedStudent(student);
        setNotice({
          type: 'warning',
          text: `تم إنشاء الطالب، لكن تعذر إضافته إلى الحلقة: ${getErrorMessage(
            enrollError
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

  if (createdStudent) {
    return (
      <section className="space-y-5">
        <PageBanner
          title="تم إنشاء الطالب"
          subtitle="تم حفظ بيانات الطالب بنجاح، لكن إسناده إلى الحلقة لم يكتمل."
        />

        <Card className="space-y-4">
          <p className="text-sm leading-relaxed text-ink">
            تم إنشاء الطالب{' '}
            <strong>
              {createdStudent.firstName} {createdStudent.lastName}
            </strong>
            . يمكنك إضافته إلى حلقة لاحقاً من صفحة المجموعات.
          </p>

          <ErrorNotice error={notice?.text} />

          <div className="flex flex-wrap gap-2.5">
            <Button onClick={() => navigate(ROUTES.STUDENTS)}>
              الانتقال إلى الطلاب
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
        title="تسجيل طالب جديد"
        subtitle="أدخل بيانات الطالب، ويمكنك إسناده إلى حلقة الآن أو لاحقاً."
      />

      <Link
        to={ROUTES.STUDENTS}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand"
      >
        <ArrowRight size={18} />
        العودة إلى الطلاب
      </Link>

      <ErrorNotice error={notice?.type === 'error' ? notice.text : ''} />

      <Card padding={false}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="border-b border-line p-5 md:p-7">
            <h2 className="mb-4 text-lg font-bold">البيانات الشخصية</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                name="firstName"
                label="الاسم"
                required
                value={form.firstName}
                onChange={setField('firstName')}
                error={errors.firstName}
              />
              <TextField
                name="lastName"
                label="اللقب"
                required
                value={form.lastName}
                onChange={setField('lastName')}
                error={errors.lastName}
              />
              <TextField
                name="dateOfBirth"
                label="تاريخ الميلاد"
                required
                type="date"
                value={form.dateOfBirth}
                onChange={setField('dateOfBirth')}
                error={errors.dateOfBirth}
              />
              <TextField
                name="guardianPhone"
                label="هاتف ولي الأمر"
                required
                dir="ltr"
                placeholder="05XXXXXXXX"
                value={form.guardianPhone}
                onChange={setField('guardianPhone')}
                error={errors.guardianPhone}
              />
            </div>
          </div>

          <div className="p-5 md:p-7">
            <h2 className="mb-4 text-lg font-bold">البيانات الدراسية</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                name="schoolLevel"
                label="المستوى الدراسي"
                required
                value={form.schoolLevel}
                onChange={setField('schoolLevel')}
                error={errors.schoolLevel}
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
                label="المحفوظ سابقاً (اختياري)"
                placeholder="مثال: جزء عمّ، سورة البقرة إلى الآية 100"
                value={form.initialMemorization}
                onChange={setField('initialMemorization')}
              />
            </div>
          </div>

          <div className="border-t border-line p-5 md:p-7">
            <h2 className="mb-1 text-lg font-bold">إسناد اختياري إلى حلقة</h2>
            <p className="mb-4 text-sm text-muted">
              اترك الحلقة فارغة إذا أردت إسناد الطالب لاحقاً من صفحة
              المجموعات.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                name="groupId"
                label="الحلقة"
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

              <TextField
                name="startDate"
                label="تاريخ بداية التسجيل"
                type="date"
                value={form.startDate}
                onChange={setField('startDate')}
                disabled={!form.groupId}
                error={errors.startDate}
                hint={
                  form.groupId
                    ? 'يُستخدم عند إضافة الطالب إلى الحلقة.'
                    : 'اختر حلقة أولاً لتفعيل هذا الحقل.'
                }
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-line p-5 md:px-7">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(ROUTES.STUDENTS)}
              disabled={savingStudent || savingEnrollment}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              icon={<Save size={18} />}
              loading={savingStudent || savingEnrollment}
            >
              حفظ الطالب
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
}