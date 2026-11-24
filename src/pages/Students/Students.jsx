import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Eye, MoreVertical, Pencil, Plus, Search } from "lucide-react";
import Avatar from "../../components/common/Avatar.jsx";
import Card from "../../components/common/Card.jsx";
import Button from "../../components/common/Button.jsx";
import PageBanner from "../../components/layout/PageBanner.jsx";
import { useStudents } from "../../context/StudentsContext.jsx";
import { GROUPS, STATUS } from "../../data/mockData.js";

const LEVELS = ["المستوى الأول", "المستوى الثاني", "المستوى الثالث"];
const groupOf = (id) => GROUPS.find((group) => group.id === id);

export default function StudentsPage() {
  const navigate = useNavigate();
  const { students, storageError } = useStudents();
  const [level, setLevel] = useState("all");
  const [group, setGroup] = useState("all");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");

  const rows = useMemo(
    () =>
      students.filter((student) => {
        const studentGroup = groupOf(student.group);
        return (
          studentGroup &&
          (level === "all" || studentGroup.level === level) &&
          (group === "all" || student.group === group) &&
          (status === "all" || student.status === status) &&
          student.name?.includes(query.trim())
        );
      }),
    [students, level, group, status, query]
  );

  return (
    <section className="space-y-5">
      <PageBanner
        title="الطلاب"
        subtitle={`${students.length} طالباً مسجلاً في ${GROUPS.length} حلقات`}
        action={
          <div className="flex gap-2.5">
          <Button variant="outline" type="button" onClick={() => window.print()}>
            <Download size={18} />
            طباعة
          </Button>
          <Button type="button" icon={<Plus size={18} />} onClick={() => navigate("/students/new")}>
            تسجيل طالب جديد
          </Button>
          </div>
        }
      />

      {storageError && <p className="storage-warning" role="status">{storageError}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${level === "all" ? "border-brand bg-brand-soft text-brand" : "border-line bg-white text-muted"}`}
            type="button"
            onClick={() => setLevel("all")}
          >
            الكل <b>{students.length}</b>
          </button>
          {LEVELS.map((item) => (
            <button
              key={item}
              className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${level === item ? "border-brand bg-brand-soft text-brand" : "border-line bg-white text-muted"}`}
              type="button"
              onClick={() => setLevel(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <label>
            <select className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none" aria-label="تصفية حسب الحلقة" value={group} onChange={(event) => setGroup(event.target.value)}>
              <option value="all">كل الحلقات</option>
              {GROUPS.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </label>
          <label>
            <select className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none" aria-label="تصفية حسب حالة اليوم" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">حالة اليوم</option>
              {Object.entries(STATUS).map(([key, item]) => (
                <option key={key} value={key}>{item.label}</option>
              ))}
            </select>
          </label>
          <div className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3">
            <Search size={18} aria-hidden="true" />
            <input
              className="w-44 bg-transparent text-sm outline-none"
              aria-label="بحث في الطلاب"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="بحث في الطلاب"
            />
          </div>
        </div>
      </div>

      <Card padding={false} className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-canvas text-muted">
            <tr>
              <th className="px-5 py-3.5 text-right">الطالب</th>
              <th className="px-5 py-3.5 text-right">الحلقة</th>
              <th className="px-5 py-3.5 text-right">الأستاذ</th>
              <th className="px-5 py-3.5 text-right">تقدم الحفظ</th>
              <th className="px-5 py-3.5 text-right">حالة اليوم</th>
              <th className="px-5 py-3.5"><span className="sr-only">الإجراءات</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((student) => {
              const studentGroup = groupOf(student.group);
              const studentStatus = STATUS[student.status] ?? STATUS.present;
              return (
                <tr key={student.id}>
                  <td className="border-t border-line px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar variant={student.gender === "f" ? "girl" : "boy"} palette={student.color} />
                      <strong className="text-ink">{student.name}</strong>
                    </div>
                  </td>
                  <td className="border-t border-line px-5 py-4">
                    <div className="flex flex-col">
                      <strong>{studentGroup.name}</strong>
                      <span className="text-xs text-muted">{studentGroup.level}</span>
                    </div>
                  </td>
                  <td className="border-t border-line px-5 py-4 text-muted">{studentGroup.teacher}</td>
                  <td className="border-t border-line px-5 py-4">
                    <div className="flex min-w-36 items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${student.progress}%` }} />
                      </div>
                      <b className="tabular-nums">{student.progress}%</b>
                    </div>
                  </td>
                  <td className="border-t border-line px-5 py-4">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${studentStatus.tone === "danger" ? "bg-danger-soft text-danger" : studentStatus.tone === "warning" ? "bg-gold-soft text-[#9a6b19]" : "bg-brand-soft text-brand"}`}>
                      {studentStatus.label}
                    </span>
                  </td>
                  <td className="border-t border-line px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button className="rounded-lg p-2 text-muted hover:bg-canvas" type="button" aria-label={`عرض ${student.name}`}><Eye size={18} /></button>
                      <button className="rounded-lg p-2 text-muted hover:bg-canvas" type="button" aria-label={`تعديل ${student.name}`}><Pencil size={18} /></button>
                      <button className="rounded-lg p-2 text-muted hover:bg-canvas" type="button" aria-label={`المزيد عن ${student.name}`}><MoreVertical size={18} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="border-t border-line px-5 py-10 text-center text-muted">لا توجد نتائج مطابقة</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
