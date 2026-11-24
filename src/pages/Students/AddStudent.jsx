import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Save } from "lucide-react";
import { useStudents } from "../../context/StudentsContext.jsx";
import { GROUPS } from "../../data/mockData.js";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import PageBanner from "../../components/layout/PageBanner.jsx";

const SCHOOL_LEVELS = ["ابتدائي", "متوسط", "ثانوي", "جامعي", "غير متمدرس"];
const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  gender: "m",
  birthDate: "",
  guardianPhone: "",
  schoolLevel: "",
  group: "",
  memorized: "",
};

const inputClass = "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/10";

export default function AddStudentPage() {
  const navigate = useNavigate();
  const { addStudent } = useStudents();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const setField = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = "الاسم مطلوب";
    if (!form.lastName.trim()) nextErrors.lastName = "اللقب مطلوب";
    if (!form.birthDate) nextErrors.birthDate = "تاريخ الميلاد مطلوب";
    if (!/^0\d{9}$/.test(form.guardianPhone.replace(/\s/g, ""))) {
      nextErrors.guardianPhone = "أدخل رقماً صحيحاً من 10 أرقام";
    }
    if (!form.schoolLevel) nextErrors.schoolLevel = "اختر المستوى الدراسي";
    if (!form.group) nextErrors.group = "اختر الحلقة";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = (event) => {
    event.preventDefault();
    if (!validate()) return;
    addStudent(form);
    navigate("/students");
  };

  const field = (key, label, input) => (
    <div>
      <label className="mb-2 block text-sm font-semibold text-ink" htmlFor={`student-${key}`}>{label}</label>
      {input}
      {errors[key] && <small className="mt-1.5 block text-xs text-danger">{errors[key]}</small>}
    </div>
  );

  return (
    <section className="space-y-5">
      <PageBanner
        title="تسجيل طالب جديد"
        subtitle="أدخل بيانات الطالب ثم اختر الحلقة المناسبة له"
      />
      <button className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-brand" type="button" onClick={() => navigate("/students")}>
          <ArrowRight size={18} /> العودة إلى الطلاب
      </button>

      <Card padding={false}>
        <form onSubmit={submit} noValidate>
          <div className="border-b border-line p-5 md:p-7">
            <h2 className="mb-4 text-lg font-bold">البيانات الشخصية</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {field("firstName", "الاسم", <input id="student-firstName" className={inputClass} value={form.firstName} onChange={setField("firstName")} />)}
              {field("lastName", "اللقب", <input id="student-lastName" className={inputClass} value={form.lastName} onChange={setField("lastName")} />)}
              {field("gender", "الجنس", (
                <select id="student-gender" className={inputClass} value={form.gender} onChange={setField("gender")}>
                  <option value="m">ذكر</option>
                  <option value="f">أنثى</option>
                </select>
              ))}
              {field("birthDate", "تاريخ الميلاد", <input id="student-birthDate" type="date" className={inputClass} value={form.birthDate} onChange={setField("birthDate")} />)}
              {field("guardianPhone", "هاتف ولي الأمر", (
                <input id="student-guardianPhone" dir="ltr" className={inputClass} placeholder="05XXXXXXXX" value={form.guardianPhone} onChange={setField("guardianPhone")} />
              ))}
            </div>
          </div>

          <div className="p-5 md:p-7">
            <h2 className="mb-4 text-lg font-bold">البيانات الدراسية</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {field("schoolLevel", "المستوى الدراسي", (
                <select id="student-schoolLevel" className={inputClass} value={form.schoolLevel} onChange={setField("schoolLevel")}>
                  <option value="">اختر...</option>
                  {SCHOOL_LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
                </select>
              ))}
              {field("group", "الحلقة", (
                <select id="student-group" className={inputClass} value={form.group} onChange={setField("group")}>
                  <option value="">اختر...</option>
                  {GROUPS.map((group) => (
                    <option key={group.id} value={group.id}>{group.name} — {group.level}</option>
                  ))}
                </select>
              ))}
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="student-memorized">المحفوظ سابقاً (اختياري)</label>
                <input id="student-memorized" className={inputClass} placeholder="مثال: جزء عمّ، سورة البقرة إلى الآية 100" value={form.memorized} onChange={setField("memorized")} />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-line p-5 md:px-7">
            <Button type="button" variant="outline" onClick={() => navigate("/students")}>إلغاء</Button>
            <Button type="submit" icon={<Save size={18} />}>حفظ الطالب</Button>
          </div>
        </form>
      </Card>
    </section>
  );
}
