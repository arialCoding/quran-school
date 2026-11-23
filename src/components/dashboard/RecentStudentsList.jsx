import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, GraduationCap, Phone } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import Card from '../common/Card';
import Modal from '../common/Modal';
import { ROUTES } from '../../constants/routes';
import { mockRecentActivity } from '../../data/mockData';

export default function RecentStudentsList({ searchQuery = '' }) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = normalizedQuery
    ? mockRecentActivity.filter((item) =>
        [item.name, item.group, item.activity, item.status, item.teacher]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery)
      )
    : mockRecentActivity;

  return (
    <>
      <Card className="flex h-full flex-col border-[#EAE6DC]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-ink sm:text-lg">
            أحدث الطلاب
          </h3>

          <Link
            to={ROUTES.STUDENTS}
            className="text-xs font-bold text-brand transition-colors hover:text-brand-light hover:underline"
          >
            عرض الكل
          </Link>
        </div>

        {filteredItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-canvas/40 px-4 py-10 text-center">
            <p className="text-sm font-semibold text-ink">
              لا توجد نتائج مطابقة للبحث
            </p>
            <p className="mt-1 text-xs text-muted">
              جرّب البحث باسم طالب أو مجموعة أو حالة أخرى.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-right">
              <thead>
                <tr className="bg-[#F7F6F1] text-xs font-semibold text-muted">
                  <th className="rounded-r-xl py-2.5 pr-3 pl-2 font-semibold">
                    الاسم
                  </th>
                  <th className="py-2.5 px-2 font-semibold">المجموعة</th>
                  <th className="py-2.5 px-2 font-semibold">الحالة</th>
                  <th className="rounded-l-xl py-2.5 pl-3 pr-2 text-left font-semibold">
                    الوقت
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelectedStudent(item)}
                    className="cursor-pointer transition-colors hover:bg-[#FAF9F5]"
                  >
                    <td className="py-3 pr-2 pl-2">
                      <div className="flex items-center gap-3">
                        <Avatar
                          variant={item.avatarVariant}
                          palette={item.avatarPalette}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-ink">
                            {item.name}
                          </div>
                          <div className="truncate text-[11px] text-muted">
                            {item.activity}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-2 py-3 text-xs font-medium text-ink">
                      {item.group}
                    </td>
                    <td className="whitespace-nowrap px-2 py-3">
                      <Badge variant={item.statusTone}>{item.status}</Badge>
                    </td>
                    <td
                      dir="ltr"
                      className="tabular-nums whitespace-nowrap py-3 pl-3 pr-2 text-left text-xs font-semibold text-muted"
                    >
                      {item.time}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Student Quick-View Modal */}
      <Modal
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title="ملخص بيانات الطالب"
        maxWidth="max-w-md"
      >
        {selectedStudent ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <Avatar
                  variant={selectedStudent.avatarVariant}
                  palette={selectedStudent.avatarPalette}
                  size="lg"
                />
                <div>
                  <h4 className="text-base font-extrabold text-ink">
                    {selectedStudent.name}
                  </h4>
                  <p className="mt-0.5 text-xs text-muted">
                    {selectedStudent.group}
                  </p>
                </div>
              </div>
              <Badge variant={selectedStudent.statusTone}>
                {selectedStudent.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EAE6DC] bg-[#F7F6F1] p-3.5 text-xs">
              <div className="flex items-center gap-2 text-ink">
                <GraduationCap className="h-4 w-4 text-brand" aria-hidden="true" />
                <div>
                  <span className="block text-[11px] text-muted">المعلم</span>
                  <span className="font-bold">{selectedStudent.teacher}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-ink">
                <BookOpen className="h-4 w-4 text-gold" aria-hidden="true" />
                <div>
                  <span className="block text-[11px] text-muted">
                    السورة الحالية
                  </span>
                  <span className="font-bold">
                    {selectedStudent.surah} ({selectedStudent.ayah})
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">تقدم الحفظ</span>
                <span className="tabular-nums font-bold text-brand">
                  {selectedStudent.hifzProgress}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                <div
                  style={{ width: `${selectedStudent.hifzProgress}%` }}
                  className="h-full rounded-full bg-gradient-to-l from-gold to-brand"
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>هاتف الولي:</span>
              </span>
              <span dir="ltr" className="tabular-nums font-bold text-ink">
                {selectedStudent.guardianPhone}
              </span>
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}
