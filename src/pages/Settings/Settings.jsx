import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ErrorNotice from '../../components/common/ErrorNotice';
import { TextAreaField, TextField } from '../../components/common/FormField';
import PageBanner from '../../components/layout/PageBanner';
import { useSchoolStore } from '../../stores';

const emptyForm = { name: '', directorName: '', phone: '', address: '' };

export default function SettingsPage() {
  const school = useSchoolStore((state) => state.school);
  const loading = useSchoolStore((state) => state.loading);
  const saving = useSchoolStore((state) => state.saving);
  const error = useSchoolStore((state) => state.error);
  const fetchSchool = useSchoolStore((state) => state.fetchSchool);
  const updateSchool = useSchoolStore((state) => state.updateSchool);
  const clearError = useSchoolStore((state) => state.clearError);

  const [form, setForm] = useState(emptyForm);
  const [validationError, setValidationError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchSchool();
  }, [fetchSchool]);

  useEffect(() => {
    if (!school) return;
    setForm({
      name: school.name ?? '',
      directorName: school.directorName ?? '',
      phone: school.phone ?? '',
      address: school.address ?? '',
    });
  }, [school]);

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setValidationError('');
    setSuccess(false);
    clearError();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setValidationError('اسم المدرسة مطلوب ويجب أن يتكون من حرفين على الأقل.');
      return;
    }

    try {
      await updateSchool({
        name: form.name.trim(),
        directorName: form.directorName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      });
      setSuccess(true);
    } catch {
      setSuccess(false);
    }
  };

  const profileMissing = error?.code === 'SCHOOL_NOT_FOUND';

  return (
    <section className="space-y-5">
      <PageBanner
        title="إعدادات المدرسة"
        subtitle="تحديث اسم المدرسة وبيانات المدير ووسائل التواصل والعنوان."
      />

      {profileMissing ? (
        <div className="rounded-xl border border-gold/30 bg-gold-soft/50 px-4 py-3 text-sm text-ink">
          لم يتم إعداد ملف المدرسة بعد. أدخل البيانات أدناه لإنشائه.
        </div>
      ) : error ? <ErrorNotice error={error} onRetry={fetchSchool} /> : null}

      {success ? (
        <div role="status" className="rounded-xl border border-brand/20 bg-brand-soft px-4 py-3 text-sm font-medium text-brand">
          تم حفظ إعدادات المدرسة بنجاح.
        </div>
      ) : null}

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="اسم المدرسة"
              name="name"
              required
              maxLength={120}
              value={form.name}
              onChange={setField('name')}
              disabled={loading && !school}
            />
            <TextField
              label="اسم المدير"
              name="directorName"
              maxLength={80}
              value={form.directorName}
              onChange={setField('directorName')}
              hint="يُستخدم هذا الاسم بدلاً من اسم المستخدم في واجهة المشرف."
            />
            <TextField
              label="رقم الهاتف"
              name="phone"
              dir="ltr"
              maxLength={20}
              value={form.phone}
              onChange={setField('phone')}
            />
            <TextAreaField
              label="العنوان"
              name="address"
              maxLength={200}
              value={form.address}
              onChange={setField('address')}
              rows={3}
            />
          </div>

          {validationError ? <ErrorNotice error={validationError} /> : null}

          <div className="flex justify-start border-t border-line pt-4">
            <Button
              type="submit"
              loading={saving}
              disabled={loading && !school}
              icon={<Save className="h-4 w-4" aria-hidden="true" />}
            >
              حفظ الإعدادات
            </Button>
          </div>
        </form>
      </Card>
    </section>
  );
}
