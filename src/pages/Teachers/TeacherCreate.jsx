import { useState } from "react";
import Button from "../../components/common/Button.jsx";
import Field from "../../components/common/Field.jsx";
import Segmented from "../../components/common/Segmented.jsx";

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

function Section({ title, description, children }) {
  return (
    <section className="grid gap-8 border-b border-line p-7 last:border-0 md:grid-cols-[1fr_2fr]">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <div className="grid gap-4.5 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function TeacherCreatePage() {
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
  };

  return (
    <section className="page">
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-brand">إضافة أستاذ</h1>
            <p className="mt-0.5 text-muted">أنشئ حساباً للأستاذ ليتمكن من تسجيل الدخول</p>
          </div>
          <div className="flex gap-2.5">
            <Button type="button" onClick={cancel}>إلغاء</Button>
            <Button type="submit" variant="primary">💾 حفظ الأستاذ</Button>
          </div>
        </div>
        <div className="my-5 h-px bg-line" />

        {notice && (
          <p className={`form-notice ${notice.type}`} role="status">{notice.text}</p>
        )}

        <div className="rounded-2xl border border-line bg-white">
          <Section title="البيانات الشخصية" description="الاسم ووسيلة التواصل.">
            <Field label="الاسم" required placeholder="مثال: عمر" value={values.firstName} onChange={setField("firstName")} error={errors.firstName} />
            <Field label="اللقب" required placeholder="مثال: الحداد" value={values.lastName} onChange={setField("lastName")} error={errors.lastName} />
            <Field label="رقم الهاتف" required type="tel" dir="ltr" placeholder="0550 00 00 00" value={values.phone} onChange={setField("phone")} error={errors.phone} />
            <Segmented
              label="الجنس"
              options={[{ value: "male", label: "ذكر" }, { value: "female", label: "أنثى" }]}
              value={values.gender}
              onChange={setValue("gender")}
            />
          </Section>

          <Section title="حساب الدخول" description="يستخدمها الأستاذ للدخول من جهازه عبر شبكة المدرسة.">
            <Field label="اسم المستخدم" required dir="ltr" placeholder="omar.haddad" hint="أحرف لاتينية وأرقام فقط" value={values.username} onChange={setField("username")} error={errors.username} />
            <Field label="كلمة المرور المؤقتة" required type="password" dir="ltr" placeholder="••••••••" hint="8 أحرف على الأقل" value={values.password} onChange={setField("password")} error={errors.password} />
            <Segmented
              className="sm:col-span-2"
              label="الدور"
              options={[{ value: "teacher", label: "أستاذ" }, { value: "admin", label: "مدير" }]}
              value={values.role}
              onChange={setValue("role")}
              hint="الأستاذ لا يرى إلا حلقاته ولا يستطيع تنفيذ إجراءات المدير."
            />
          </Section>

          <Section title="الحلقات" description="يمكن تعيين الحلقة الآن أو لاحقاً.">
            <Field className="sm:col-span-2" label="الحلقة المسندة">
              {(id, className) => (
                <select id={id} className={className} value={values.group} onChange={setField("group")}>
                  <option value="">بدون حلقة حالياً</option>
                  {GROUPS.map((group) => <option key={group}>{group}</option>)}
                </select>
              )}
            </Field>
          </Section>
        </div>
      </form>
    </section>
  );
}
