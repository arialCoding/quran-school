import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, GraduationCap, Phone } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import Card from '../common/Card';
import Modal from '../common/Modal';
import { ROUTES } from '../../constants/routes';
import {
  formatDate,
  formatDateTime,
  studentName,
} from '../../utils/apiFormat';

const PALETTES = ['amber', 'sky', 'violet', 'emerald', 'rose'];

export default function RecentStudentsList({
  students = [],
  loading = false,
  searchQuery = '',
}) {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredItems = useMemo(() => {
    if (!normalizedQuery) return students;

    return students.filter((student) =>
      [
        studentName(student),
        student.schoolLevel,
        student.guardianPhone,
        student.initialMemorization,
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [students, normalizedQuery]);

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

        {loading ? (
          <p className="py-8 text-center text-sm text-muted">
            جارٍ تحميل الطلاب…
          </p>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-canvas/40 px-4 py-10 text-center">
            <p className="text-sm font-semibold text-ink">
              لا توجد نتائج مطابقة
            </p>
            <p className="mt-1 text-xs text-muted">
              جرّب البحث باسم طالب أو مستوى دراسي آخر.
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
                  <th className="py-2.5 px-2 font-semibold">المستوى</th>
                  <th className="py-2.5 px-2 font-semibold">ولي الأمر</th>
                  <th className="rounded-l-xl py-2.5 pl-3 pr-2 text-left font-semibold">
                    التسجيل
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EFECE4]">
                {filteredItems.map((student, index) => (
                  <tr
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className="cursor-pointer transition-colors hover:bg-[#FAF9F5]"
                  >
                    <td className="py-3 pr-2 pl-2">
                      <div className="flex items-center gap-3">
                        <Avatar
                          variant="boy"
                          palette={PALETTES[index % PALETTES.length]}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-ink">
                            {studentName(student)}
                          </div>
                          <div className="truncate text-[11px] text-muted">
                            {student.isArchived ? 'مؤرشف' : 'نشط'}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-2 py-3 text-xs font-medium text-ink">
                      {student.schoolLevel || '—'}
                    </td>

                    <td
                      dir="ltr"
                      className="tabular-nums whitespace-nowrap px-2 py-3 text-right text-xs font-medium text-muted"
                    >
                      {student.guardianPhone || '—'}
                    </td>

                    <td className="whitespace-nowrap py-3 pl-3 pr-2 text-left text-xs font-semibold text-muted">
                      {formatDate(student.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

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
                <Avatar variant="boy" palette="amber" size="lg" />
                <div>
                  <h4 className="text-base font-extrabold text-ink">
                    {studentName(selectedStudent)}
                  </h4>
                  <p className="mt-0.5 text-xs text-muted">
                    {selectedStudent.schoolLevel || 'بدون مستوى دراسي'}
                  </p>
                </div>
              </div>

              <Badge
                variant={selectedStudent.isArchived ? 'neutral' : 'success'}
              >
                {selectedStudent.isArchived ? 'مؤرشف' : 'نشط'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EAE6DC] bg-[#F7F6F1] p-3.5 text-xs">
              <div className="flex items-center gap-2 text-ink">
                <GraduationCap
                  className="h-4 w-4 text-brand"
                  aria-hidden="true"
                />
                <div>
                  <span className="block text-[11px] text-muted">
                    المحفوظ سابقاً
                  </span>
                  <span className="font-bold">
                    {selectedStudent.initialMemorization || '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-ink">
                <CalendarDays
                  className="h-4 w-4 text-gold"
                  aria-hidden="true"
                />
                <div>
                  <span className="block text-[11px] text-muted">
                    تاريخ الميلاد
                  </span>
                  <span className="font-bold">
                    {formatDate(selectedStudent.dateOfBirth)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>هاتف الولي:</span>
              </span>
              <span dir="ltr" className="tabular-nums font-bold text-ink">
                {selectedStudent.guardianPhone || '—'}
              </span>
            </div>

            <div className="text-xs text-muted">
              مسجل في النظام: {formatDateTime(selectedStudent.createdAt)}
            </div>
          </div>
        ) : null}
      </Modal>
    </>
  );
}