
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import Avatar from "../../components/common/Avatar.jsx";
import Button from "../../components/common/Button.jsx";
import Card from "../../components/common/Card.jsx";
import PageBanner from "../../components/layout/PageBanner.jsx";
import { ROUTES } from "../../constants/routes.js";
import { GROUPS } from "../../data/mockData.js";

const TEACHERS = [
  { id: 1, name: "الشيخ عمر", phone: "0550 14 28 91", gender: "m", group: "g2", role: "أستاذ", status: "active" },
  { id: 2, name: "الأستاذة سارة", phone: "0552 87 40 12", gender: "f", group: "g1", role: "أستاذة", status: "active" },
  { id: 3, name: "الشيخ خالد", phone: "0661 33 19 05", gender: "m", group: "g3", role: "أستاذ", status: "active" },
];

export default function TeachersPage() {
  const navigate = useNavigate();
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");

  const rows = useMemo(
    () => TEACHERS.filter((teacher) => {
      const matchesGroup = group === "all" || teacher.group === group;
      const matchesQuery = teacher.name.includes(query.trim()) || teacher.phone.includes(query.trim());
      return matchesGroup && matchesQuery;
    }),
    [group, query]
  );

  return (
    <section className="space-y-5">
      <PageBanner
        title="المعلمون"
        subtitle={`${TEACHERS.length} معلمين يديرون ${GROUPS.length} حلقات قرآنية`}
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-muted">
          إجمالي المعلمين <b className="text-ink">{TEACHERS.length}</b>
        </p>
        <div className="flex flex-wrap gap-2">
          <label>
            <select
              className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none"
              aria-label="تصفية حسب الحلقة"
              value={group}
              onChange={(event) => setGroup(event.target.value)}
            >
              <option value="all">كل الحلقات</option>
              {GROUPS.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </select>
          </label>
          <div className="flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3">
            <Search size={18} aria-hidden="true" />
            <input
              className="w-44 bg-transparent text-sm outline-none"
              aria-label="بحث في المعلمين"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="بحث في المعلمين"
            />
          </div>
        </div>
      </div>

      <Card padding={false} className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-canvas text-muted">
            <tr>
              <th className="px-5 py-3.5 text-right">المعلم</th>
              <th className="px-5 py-3.5 text-right">رقم الهاتف</th>
              <th className="px-5 py-3.5 text-right">الحلقة المسندة</th>
              <th className="px-5 py-3.5 text-right">الدور</th>
              <th className="px-5 py-3.5 text-right">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((teacher) => {
              const assignedGroup = GROUPS.find((item) => item.id === teacher.group);
              return (
                <tr key={teacher.id}>
                  <td className="border-t border-line px-5 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        variant={teacher.gender === "f" ? "girl" : "boy"}
                        palette={teacher.gender === "f" ? "sky" : "emerald"}
                      />
                      <strong className="text-ink">{teacher.name}</strong>
                    </div>
                  </td>
                  <td className="border-t border-line px-5 py-4 text-muted" dir="ltr">{teacher.phone}</td>
                  <td className="border-t border-line px-5 py-4">
                    <strong>{assignedGroup?.name}</strong>
                    <span className="mt-0.5 block text-xs text-muted">{assignedGroup?.level}</span>
                  </td>
                  <td className="border-t border-line px-5 py-4 text-muted">{teacher.role}</td>
                  <td className="border-t border-line px-5 py-4">
                    <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
                      نشط
                    </span>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="border-t border-line px-5 py-10 text-center text-muted">
                  لا توجد نتائج مطابقة
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </section>
  );
}
