import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Save } from "lucide-react";
import Button from "../../components/common/Button.jsx";
import Card from "../../components/common/Card.jsx";
import PageBanner from "../../components/layout/PageBanner.jsx";
import { ROUTES } from "../../constants/routes.js";

const GROUPS = ["حلقة النور", "حلقة الفجر", "حلقة الفرقان"];
const INITIAL_VALUES = {
  firstName: "",
  lastName: "",
  phone: "",
  gender: "male",
  username: "",
  password: "",
  role: "teacher",
  group: "",
};

function validate(values) {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = "الاسم مطلوب";
  if (!values.lastName.trim()) errors.lastName = "اللقب مطلوب";
  if (!/^0[567]\d{8}$/.test(values.phone.replace(/\s/g, ""))) {
    errors.phone = "رقم هاتف غير صالح";
  }
  if (!/^[a-z0-9._-]{3,}$/i.test(values.username)) {
    errors.username = "3 أحرف على الأقل (لاتينية وأرقام فقط)";
  }
  if (values.password.length < 8) errors.password = "8 أحرف على الأقل";
  return errors;
}

function TextField({ label, required, hint, error, className = "", ...props }) {
  const id = `teacher-${props.name || label}`;
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-semibold text-ink" htmlFor={id}>
        {label}
        {required && <span className="mr-1 text-danger">*</span>}
      </label>
      <input
        id={id}
        className={`h-11 w-full rounded-xl border bg-white px-3.5 text-sm outline-none focus:ring-2 focus:ring-brand/10 ${
          error ? "border-danger" : "border-line focus:border-brand"
        }`}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
      {!error && hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function SegmentedField({ label, options, value, onChange, hint, className = "" }) {
  return (
    <div className={className}>
      <span className="mb-2 block text-sm font-semibold text-ink">{label}</span>
      <div className="flex h-11 rounded-xl border border-line bg-canvas p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`flex-1 rounded-lg text-sm font-semibold transition-colors ${
              value === option.value ? "bg-white text-brand shadow-sm" : "text-muted"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function Section({ title, description, children }) {
  return (
    <section className="grid gap-6 border-b border-line p-5 last:border-0 md:grid-cols-[1fr_2fr] md:p-7">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div className="grid gap-4.5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function TeacherCreatePage() {
  const navigate = useNavigate();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);

  const setField = (key) => (event) => {
    setValues((current) => ({ ...current, [key]: event.target.value }));
    setNotice(null);
  };
  const setValue = (key) => (value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setNotice(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setNotice(null);
    if (Object.keys(nextErrors).length > 0) return;

    setNotice({
      type: "error",
      text: "تعذر حفظ الحساب: خدمة إدارة المستخدمين غير متصلة بعد.",
    });
  };

  const cancel = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setNotice(null);
    navigate(ROUTES.TEACHERS);
  };

  return (
    <section className="space-y-5">
      <form onSubmit={handleSubmit} noValidate>
        <PageBanner
          title="إضافة أستاذ"
          subtitle="أنشئ حساباً للأستاذ ليتمكن من تسجيل الدخول"
          action={
            <div className="flex gap-2.5">
              <Button type="button" onClick={cancel}>إلغاء</Button>
              <Button type="submit" variant="primary" icon={<Save size={17} />}>حفظ الأستاذ</Button>
            </div>
          }
        />
        <button
          type="button"
          onClick={() => navigate(ROUTES.TEACHERS)}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand"
        >
          <ArrowRight size={16} />
          العودة إلى المعلمين
        </button>

        {notice && (
          <p className={`form-notice ${notice.type}`} role="status">{notice.text}</p>
        )}

        <Card padding={false} className="overflow-hidden">
          <Section title="البيانات الشخصية" description="الاسم ووسيلة التواصل.">
            <TextField label="الاسم" required placeholder="مثال: عمر" value={values.firstName} onChange={setField("firstName")} error={errors.firstName} />
            <TextField label="اللقب" required placeholder="مثال: الحداد" value={values.lastName} onChange={setField("lastName")} error={errors.lastName} />
            <TextField label="رقم الهاتف" required type="tel" dir="ltr" placeholder="0550 00 00 00" value={values.phone} onChange={setField("phone")} error={errors.phone} />
            <SegmentedField
              label="الجنس"
              options={[{ value: "male", label: "ذكر" }, { value: "female", label: "أنثى" }]}
              value={values.gender}
              onChange={setValue("gender")}
            />
          </Section>

          <Section title="حساب الدخول" description="يستخدمها الأستاذ للدخول من جهازه عبر شبكة المدرسة.">
            <TextField label="اسم المستخدم" required dir="ltr" placeholder="omar.haddad" hint="أحرف لاتينية وأرقام فقط" value={values.username} onChange={setField("username")} error={errors.username} />
            <TextField label="كلمة المرور المؤقتة" required type="password" dir="ltr" placeholder="••••••••" hint="8 أحرف على الأقل" value={values.password} onChange={setField("password")} error={errors.password} />
            <SegmentedField
              className="sm:col-span-2"
              label="الدور"
              options={[{ value: "teacher", label: "أستاذ" }, { value: "admin", label: "مدير" }]}
              value={values.role}
              onChange={setValue("role")}
              hint="الأستاذ لا يرى إلا حلقاته ولا يستطيع تنفيذ إجراءات المدير."
            />
          </Section>

          <Section title="الحلقات" description="يمكن تعيين الحلقة الآن أو لاحقاً.">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="teacher-group">الحلقة المسندة</label>
              <select
                id="teacher-group"
                className="h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                value={values.group}
                onChange={setField("group")}
              >
                <option value="">بدون حلقة حالياً</option>
                {GROUPS.map((group) => <option key={group}>{group}</option>)}
              </select>
            </div>
          </Section>
        </Card>
      </form>
    </section>
  );
}
