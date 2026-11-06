import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Save } from "lucide-react";
import { useStudents } from "../../context/StudentsContext.jsx";
import { GROUPS } from "../../data/mockData.js";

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
    <div className={`field ${errors[key] ? "field-error" : ""}`}>
      <label htmlFor={`student-${key}`}>{label}</label>
      {input}
      {errors[key] && <small>{errors[key]}</small>}
    </div>
  );

  return (
    <section className="page">
      <div className="page-head">
        <div className="page-title">
          <button className="back" type="button" onClick={() => navigate("/students")}>
            <ArrowRight size={18} /> العودة إلى الطلاب
          </button>
          <h1>تسجيل طالب جديد</h1>
          <p>أدخل بيانات الطالب ثم اختر الحلقة المناسبة له</p>
        </div>
      </div>

      <div className="divider"><span>✸</span></div>

      <form className="card form-card" onSubmit={submit} noValidate>
        <h2>البيانات الشخصية</h2>
        <div className="grid">
          {field("firstName", "الاسم", <input id="student-firstName" value={form.firstName} onChange={setField("firstName")} />)}
          {field("lastName", "اللقب", <input id="student-lastName" value={form.lastName} onChange={setField("lastName")} />)}
          {field(
            "gender",
            "الجنس",
            <select id="student-gender" value={form.gender} onChange={setField("gender")}>
              <option value="m">ذكر</option>
              <option value="f">أنثى</option>
            </select>
          )}
          {field("birthDate", "تاريخ الميلاد", <input id="student-birthDate" type="date" value={form.birthDate} onChange={setField("birthDate")} />)}
          {field(
            "guardianPhone",
            "هاتف ولي الأمر",
            <input
              id="student-guardianPhone"
              dir="ltr"
              className="ltr-right"
              placeholder="05XXXXXXXX"
              value={form.guardianPhone}
              onChange={setField("guardianPhone")}
            />
          )}
        </div>

        <h2>البيانات الدراسية</h2>
        <div className="grid">
          {field(
            "schoolLevel",
            "المستوى الدراسي",
            <select id="student-schoolLevel" value={form.schoolLevel} onChange={setField("schoolLevel")}>
              <option value="">اختر...</option>
              {SCHOOL_LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}
            </select>
          )}
          {field(
            "group",
            "الحلقة",
            <select id="student-group" value={form.group} onChange={setField("group")}>
              <option value="">اختر...</option>
              {GROUPS.map((group) => (
                <option key={group.id} value={group.id}>{group.name} — {group.level}</option>
              ))}
            </select>
          )}
          <div className="field span-2">
            <label htmlFor="student-memorized">المحفوظ سابقاً (اختياري)</label>
            <input
              id="student-memorized"
              placeholder="مثال: جزء عمّ، سورة البقرة إلى الآية 100"
              value={form.memorized}
              onChange={setField("memorized")}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={() => navigate("/students")}>إلغاء</button>
          <button type="submit" className="btn btn-primary"><Save size={18} /> حفظ الطالب</button>
        </div>
      </form>
    </section>
  );
}
