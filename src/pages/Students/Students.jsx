import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Download, Eye, MoreVertical, Pencil, Plus, Search } from "lucide-react";
import Avatar from "../../components/common/Avatar.jsx";
import ProgressBar from "../../components/common/ProgressBar.jsx";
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
    <section className="page">
      <div className="page-head">
        <div className="page-title">
          <h1>الطلاب</h1>
          <p>{students.length} طالباً مسجلاً في {GROUPS.length} حلقات</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-outline" type="button" onClick={() => window.print()}>
            <Download size={18} />
            طباعة
          </button>
          <button className="btn btn-primary" type="button" onClick={() => navigate("/students/new")}>
            <Plus size={18} />
            تسجيل طالب جديد
          </button>
        </div>
      </div>

      <div className="divider"><span>✸</span></div>

      {storageError && <p className="storage-warning" role="status">{storageError}</p>}

      <div className="filters">
        <div className="chips">
          <button
            className={`chip ${level === "all" ? "chip-active" : ""}`}
            type="button"
            onClick={() => setLevel("all")}
          >
            الكل <b>{students.length}</b>
          </button>
          {LEVELS.map((item) => (
            <button
              key={item}
              className={`chip ${level === item ? "chip-active" : ""}`}
              type="button"
              onClick={() => setLevel(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="filter-controls">
          <label className="select">
            <select aria-label="تصفية حسب الحلقة" value={group} onChange={(event) => setGroup(event.target.value)}>
              <option value="all">كل الحلقات</option>
              {GROUPS.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
          <label className="select">
            <select aria-label="تصفية حسب حالة اليوم" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">حالة اليوم</option>
              {Object.entries(STATUS).map(([key, item]) => (
                <option key={key} value={key}>{item.label}</option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
          <div className="search-local">
            <Search size={18} aria-hidden="true" />
            <input
              aria-label="بحث في الطلاب"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="بحث في الطلاب"
            />
          </div>
        </div>
      </div>

      <div className="card table-card">
        <table className="table">
          <thead>
            <tr>
              <th>الطالب</th>
              <th>الحلقة</th>
              <th>الأستاذ</th>
              <th>تقدم الحفظ</th>
              <th>حالة اليوم</th>
              <th><span className="sr-only">الإجراءات</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((student) => {
              const studentGroup = groupOf(student.group);
              const studentStatus = STATUS[student.status] ?? STATUS.present;
              return (
                <tr key={student.id}>
                  <td>
                    <div className="student">
                      <Avatar gender={student.gender} color={student.color} />
                      <strong>{student.name}</strong>
                    </div>
                  </td>
                  <td>
                    <div className="group-cell">
                      <strong>{studentGroup.name}</strong>
                      <span>{studentGroup.level}</span>
                    </div>
                  </td>
                  <td className="muted">{studentGroup.teacher}</td>
                  <td>
                    <div className="progress-cell">
                      <ProgressBar value={student.progress} />
                      <b>{student.progress}%</b>
                    </div>
                  </td>
                  <td>
                    <span className={`pill pill-${studentStatus.tone}`}>
                      <i /> {studentStatus.label}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="icon-btn" type="button" aria-label={`عرض ${student.name}`}><Eye size={18} /></button>
                      <button className="icon-btn" type="button" aria-label={`تعديل ${student.name}`}><Pencil size={18} /></button>
                      <button className="icon-btn" type="button" aria-label={`المزيد عن ${student.name}`}><MoreVertical size={18} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="empty">لا توجد نتائج مطابقة</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
