import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import ErrorNotice from '../../components/common/ErrorNotice';
import { SelectField } from '../../components/common/FormField';
import PageBanner from '../../components/layout/PageBanner';
import {
  useAuthStore,
  useGroupStore,
  useReportStore,
  useStudentStore,
} from '../../stores';
import {
  currentMonthYear,
  formatMoney,
  formatMonthName,
  formatNumber,
  getErrorMessage,
  studentName,
} from '../../utils/apiFormat';

const YEARS_BACK = 5;

function StatItem({ label, value, tone = 'text-ink' }) {
  return (
    <div className="rounded-xl bg-canvas px-3 py-2.5">
      <div className={`text-lg font-extrabold tabular-nums ${tone}`}>{value}</div>
      <div className="mt-0.5 text-xs text-muted">{label}</div>
    </div>
  );
}

function ReportCard({
  icon: Icon,
  title,
  description,
  badge,
  loading,
  error,
  children,
  onDownload,
  downloading,
  disabled,
}) {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-ink">{title}</h3>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {badge ? <div className="mt-3">{badge}</div> : null}

      <div className="mt-4 flex-1">
        {loading ? (
          <div className="grid grid-cols-2 gap-2.5" aria-hidden="true">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-[60px] animate-pulse rounded-xl bg-canvas" />
            ))}
          </div>
        ) : error ? (
          <ErrorNotice error={error} />
        ) : (
          children
        )}
      </div>

      {onDownload ? (
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDownload('csv')}
            loading={downloading === 'csv'}
            disabled={disabled || Boolean(downloading)}
            icon={<FileSpreadsheet className="h-4 w-4" aria-hidden="true" />}
          >
            CSV
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => onDownload('pdf')}
            loading={downloading === 'pdf'}
            disabled={disabled || Boolean(downloading)}
            icon={<Download className="h-4 w-4" aria-hidden="true" />}
            className="text-brand"
          >
            تنزيل PDF
          </Button>
        </div>
      ) : null}
    </Card>
  );
}

export default function ReportsPage() {
  const role = useAuthStore((state) => state.user?.role);
  const isAdmin = role === 'ADMIN';

  const groups = useGroupStore((state) => state.groups);
  const groupsError = useGroupStore((state) => state.error);
  const fetchGroups = useGroupStore((state) => state.fetchGroups);

  const students = useStudentStore((state) => state.studentOptions);
  const studentsLoading = useStudentStore((state) => state.studentOptionsLoading);
  const fetchStudents = useStudentStore((state) => state.fetchStudentOptions);

  const summaries = useReportStore((state) => state.summaries);
  const summariesLoading = useReportStore((state) => state.summariesLoading);
  const fetchReportSummaries = useReportStore(
    (state) => state.fetchReportSummaries
  );
  const downloadReport = useReportStore((state) => state.downloadReport);

  const initial = useMemo(() => currentMonthYear(), []);
  const [month, setMonth] = useState(String(initial.month));
  const [year, setYear] = useState(String(initial.year));
  const [groupId, setGroupId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [incomeWholeYear, setIncomeWholeYear] = useState(true);

  // { type, format } of the file currently downloading
  const [downloading, setDownloading] = useState(null);
  const [downloadErrors, setDownloadErrors] = useState({});

  useEffect(() => {
    fetchGroups({ limit: 100 });
  }, [fetchGroups]);

  // Students for the student filter (scoped to the selected group).
  useEffect(() => {
    fetchStudents({ ...(groupId ? { groupId: Number(groupId) } : {}) });
  }, [fetchStudents, groupId]);

  const sortedGroups = useMemo(
    () =>
      [...groups].sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar')),
    [groups]
  );

  const sortedStudents = useMemo(
    () =>
      [...students].sort((a, b) => studentName(a).localeCompare(studentName(b), 'ar')),
    [students]
  );

  const yearOptions = useMemo(
    () => Array.from({ length: YEARS_BACK + 1 }, (_, index) => initial.year - index),
    [initial.year]
  );

  // Filters sent to the backend for each report.
  const scopeParams = useMemo(
    () => ({
      month: Number(month),
      year: Number(year),
      ...(groupId ? { groupId: Number(groupId) } : {}),
      ...(studentId ? { studentId: Number(studentId) } : {}),
    }),
    [month, year, groupId, studentId]
  );

  const incomeParams = useMemo(
    () => ({
      year: Number(year),
      ...(incomeWholeYear ? {} : { month: Number(month) }),
    }),
    [year, month, incomeWholeYear]
  );

  const loadSummaries = useCallback(
    () =>
      fetchReportSummaries({
        memorization: scopeParams,
        attendance: scopeParams,
        ...(isAdmin ? { income: incomeParams } : {}),
      }),
    [fetchReportSummaries, scopeParams, incomeParams, isAdmin]
  );

  useEffect(() => {
    if (!role) return;
    setDownloadErrors({});
    loadSummaries();
  }, [loadSummaries, role]);

  const handleGroupChange = (event) => {
    setGroupId(event.target.value);
    setStudentId(''); // the selected student may not belong to the new group
  };

  const handleDownload = async (type, format) => {
    setDownloading({ type, format });
    setDownloadErrors((current) => ({ ...current, [type]: null }));

    try {
      await downloadReport(type, type === 'income' ? incomeParams : scopeParams, format);
    } catch (error) {
      setDownloadErrors((current) => ({
        ...current,
        [type]: `تعذر تنزيل الملف: ${getErrorMessage(error)}`,
      }));
    } finally {
      setDownloading(null);
    }
  };

  const downloadingFormat = (type) =>
    downloading?.type === type ? downloading.format : null;

  const periodLabel = `${formatMonthName(month, Number(year))} ${year}`;
  const incomePeriodLabel = incomeWholeYear
    ? `سنة ${year}`
    : periodLabel;

  const selectedGroup = sortedGroups.find((group) => String(group.id) === groupId);
  const selectedStudent = sortedStudents.find(
    (student) => String(student.id) === studentId
  );
  const scopeLabel = [
    selectedGroup ? selectedGroup.name : 'جميع المجموعات',
    selectedStudent ? studentName(selectedStudent) : null,
  ]
    .filter(Boolean)
    .join(' • ');

  const memorization = summaries.memorization;
  const attendance = summaries.attendance;
  const income = summaries.income;

  const incomeMonths = income?.data?.monthlyBreakdown ?? [];
  const maxIncomeMonth = Math.max(1, ...incomeMonths.map((row) => Number(row.amountMinor) || 0));

  return (
    <section className="space-y-5">
      <PageBanner
        title="التقارير"
        subtitle={`أنشئ ونزّل تقارير المدرسة • ${periodLabel} • ${scopeLabel}`}
      />

      <ErrorNotice error={groupsError} />

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1.4fr_1.4fr_auto] xl:items-end">
          <SelectField
            label="الشهر"
            name="month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          >
            {Array.from({ length: 12 }, (_, index) => index + 1).map((value) => (
              <option key={value} value={value}>
                {formatMonthName(value, Number(year))}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="السنة"
            name="year"
            value={year}
            onChange={(event) => setYear(event.target.value)}
          >
            {yearOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="المجموعة"
            name="groupId"
            value={groupId}
            onChange={handleGroupChange}
          >
            <option value="">جميع المجموعات</option>
            {sortedGroups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
                {group.isActive === false ? ' (غير نشطة)' : ''}
              </option>
            ))}
          </SelectField>

          <SelectField
            label="الطالب"
            name="studentId"
            value={studentId}
            onChange={(event) => setStudentId(event.target.value)}
            disabled={studentsLoading}
            hint={
              !groupId && students.length >= 100
                ? 'تظهر أول 100 طالب فقط، اختر مجموعة لتضييق القائمة.'
                : undefined
            }
          >
            <option value="">جميع الطلاب</option>
            {sortedStudents.map((student) => (
              <option key={student.id} value={student.id}>
                {studentName(student)}
              </option>
            ))}
          </SelectField>

          <Button
            variant="outline"
            onClick={loadSummaries}
            disabled={summariesLoading}
            icon={
              <RefreshCw
                className={`h-4 w-4 ${summariesLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            }
          >
            تحديث
          </Button>
        </div>
      </Card>

      {/* Report cards */}
      <div
        className={`grid grid-cols-1 gap-5 md:grid-cols-2 ${
          isAdmin ? 'xl:grid-cols-3' : 'xl:grid-cols-2'
        }`}
      >
        <ReportCard
          icon={ClipboardCheck}
          title="تقرير الحضور الشهري"
          description="نسبة الحضور لكل طالب ومجموعة"
          badge={<Badge variant="neutral">{periodLabel}</Badge>}
          loading={summariesLoading && !attendance}
          error={attendance?.error}
          onDownload={(format) => handleDownload('attendance', format)}
          downloading={downloadingFormat('attendance')}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <StatItem
              label="نسبة الحضور"
              value={`${formatNumber(attendance?.data?.attendanceRate)}%`}
              tone="text-brand"
            />
            <StatItem label="الحصص" value={formatNumber(attendance?.data?.totalSessions)} />
            <StatItem label="حاضر" value={formatNumber(attendance?.data?.present)} />
            <StatItem
              label="غائب"
              value={formatNumber(attendance?.data?.absent)}
              tone="text-danger"
            />
            <StatItem label="متأخر" value={formatNumber(attendance?.data?.late)} />
            <StatItem label="بعذر" value={formatNumber(attendance?.data?.excused)} />
          </div>
          {downloadErrors.attendance ? (
            <ErrorNotice className="mt-3" error={downloadErrors.attendance} />
          ) : null}
        </ReportCard>

        <ReportCard
          icon={BookOpenCheck}
          title="تقرير الحفظ الشهري"
          description="تقدم كل طالب في الحفظ والمراجعة"
          badge={<Badge variant="neutral">{periodLabel}</Badge>}
          loading={summariesLoading && !memorization}
          error={memorization?.error}
          onDownload={(format) => handleDownload('memorization', format)}
          downloading={downloadingFormat('memorization')}
        >
          <div className="grid grid-cols-2 gap-2.5">
            <StatItem
              label="جلسات حفظ جديد"
              value={formatNumber(memorization?.data?.totalNewSessions)}
              tone="text-brand"
            />
            <StatItem
              label="جلسات مراجعة"
              value={formatNumber(memorization?.data?.totalRevisionSessions)}
            />
            <StatItem
              label="الآيات المسجلة"
              value={formatNumber(memorization?.data?.totalRecordedVerses)}
            />
            <StatItem
              label="إجمالي الجلسات"
              value={formatNumber(
                (Number(memorization?.data?.totalNewSessions) || 0) +
                  (Number(memorization?.data?.totalRevisionSessions) || 0)
              )}
            />
          </div>
          <p className="mt-3 text-xs text-muted">
            «الآيات المسجلة» تمثل النشاط المسجل وقد تشمل آيات مكررة.
          </p>
          {downloadErrors.memorization ? (
            <ErrorNotice className="mt-3" error={downloadErrors.memorization} />
          ) : null}
        </ReportCard>

        {isAdmin ? (
          <ReportCard
            icon={Wallet}
            title="تقرير المدفوعات"
            description="الرسوم المحصّلة حسب الشهر والطالب"
            badge={
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral">{incomePeriodLabel}</Badge>
                <div className="inline-flex rounded-full border border-line p-0.5 text-xs">
                  {[
                    { value: true, label: 'السنة كاملة' },
                    { value: false, label: 'الشهر المحدد' },
                  ].map((option) => (
                    <button
                      key={String(option.value)}
                      type="button"
                      onClick={() => setIncomeWholeYear(option.value)}
                      aria-pressed={incomeWholeYear === option.value}
                      className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
                        incomeWholeYear === option.value
                          ? 'bg-brand text-white'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            }
            loading={summariesLoading && !income}
            error={income?.error}
            onDownload={(format) => handleDownload('income', format)}
            downloading={downloadingFormat('income')}
          >
            <StatItem
              label="إجمالي المحصّل"
              value={formatMoney(income?.data?.totalIncomeMinor ?? 0, income?.data?.currency || 'DZD')}
              tone="text-brand"
            />

            {incomeMonths.length > 0 ? (
              <ul className="mt-3 space-y-1.5" aria-label="التفصيل الشهري">
                {incomeMonths.map((row) => (
                  <li key={row.month} className="flex items-center gap-2 text-xs">
                    <span className="w-14 shrink-0 text-muted">
                      {formatMonthName(row.month, Number(year))}
                    </span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-canvas">
                      <span
                        className="block h-full rounded-full bg-brand"
                        style={{
                          width: `${Math.max(
                            4,
                            Math.round(((Number(row.amountMinor) || 0) / maxIncomeMonth) * 100)
                          )}%`,
                        }}
                      />
                    </span>
                    <span className="w-24 shrink-0 text-left tabular-nums text-ink">
                      {formatMoney(row.amountMinor, income?.data?.currency || 'DZD')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-muted">لا توجد مدفوعات في هذه الفترة.</p>
            )}
            <p className="mt-3 text-xs text-muted">
              يُحسب المدخول حسب تاريخ الدفع، ولا تنطبق عليه تصفية المجموعة أو الطالب.
            </p>
            {downloadErrors.income ? (
              <ErrorNotice className="mt-3" error={downloadErrors.income} />
            ) : null}
          </ReportCard>
        ) : null}

        {/* تقرير المعلمين: add here once the backend exposes /reports/teachers */}
      </div>
    </section>
  );
}
