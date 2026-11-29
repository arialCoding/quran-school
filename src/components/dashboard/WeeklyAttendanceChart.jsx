import { useEffect, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Card from '../common/Card';
import { useAttendanceStore } from '../../stores';
import {
  sumAttendanceStats,
  todayISO,
  weekDays,
} from '../../utils/apiFormat';

const PERIOD_LABELS = {
  current: 'الأسبوع الحالي',
  previous: 'الأسبوع الماضي',
};

export default function WeeklyAttendanceChart({ groups = [] }) {
  const [period, setPeriod] = useState('current');
  const [selectedDate, setSelectedDate] = useState(todayISO());

  const attendanceSeries = useAttendanceStore(
    (state) => state.attendanceSeries
  );
  const loading = useAttendanceStore((state) => state.loading);
  const fetchAttendanceSeries = useAttendanceStore(
    (state) => state.fetchAttendanceSeries
  );

  const days = useMemo(
    () => weekDays(period === 'current' ? 0 : -1),
    [period]
  );

  const groupIdsKey = groups.map((group) => group.id).join(',');

  useEffect(() => {
    if (!groupIdsKey) return;

    fetchAttendanceSeries(
      groups.map((group) => group.id),
      days.map((day) => day.date)
    );
  }, [fetchAttendanceSeries, groupIdsKey, days]); // eslint-disable-line react-hooks/exhaustive-deps

  const data = useMemo(
    () =>
      days.map((day) => {
        const statsByGroup = attendanceSeries[day.date] || {};
        const stats = sumAttendanceStats(Object.values(statsByGroup));

        return {
          date: day.date,
          day: day.label,
          percentage: Math.round(stats.attendanceRate || 0),
          present: stats.present,
          absent: stats.absent,
          late: stats.late,
          excused: stats.excused,
          total: stats.totalRecords,
          isToday: day.isToday,
        };
      }),
    [days, attendanceSeries]
  );

  const activeItem =
    data.find((item) => item.date === selectedDate) ||
    data.find((item) => item.isToday) ||
    data[0];

  return (
    <Card className="flex h-full flex-col justify-between border-[#EAE6DC]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-base font-bold text-ink sm:text-lg">
            حضور الطلاب خلال الأسبوع
          </h3>

          {activeItem ? (
            <span className="tabular-nums rounded-full bg-[#F7F6F1] px-3 py-1 text-xs font-medium text-muted">
              {activeItem.day}:{' '}
              {activeItem.total > 0 ? (
                <>
                  <strong className="text-brand">
                    {activeItem.present} حاضر
                  </strong>
                  {' • '}
                  {activeItem.absent} غائب
                  {' • '}
                  {activeItem.late} متأخر
                </>
              ) : (
                'لا توجد بيانات'
              )}
            </span>
          ) : null}
        </div>

        <div className="relative">
          <select
            aria-label="اختيار فترة الحضور"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            className="h-9 appearance-none rounded-xl border border-[#EAE6DC] bg-[#F7F6F1] pr-3.5 pl-8 text-xs font-semibold text-ink transition-colors hover:border-brand/40 focus:border-brand focus:outline-none"
          >
            {Object.entries(PERIOD_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>

          <ChevronDown
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="mt-6 flex items-stretch gap-3">
        <div className="tabular-nums hidden sm:flex flex-col justify-between pb-7 pt-5 text-[11px] font-medium text-muted select-none">
          <span>100%</span>
          <span>75%</span>
          <span>50%</span>
          <span>25%</span>
        </div>

        <div className="relative flex-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-5 bottom-7 flex flex-col justify-between"
          >
            {[0, 1, 2, 3].map((line) => (
              <div key={line} className="border-b border-[#EFECE4]" />
            ))}
          </div>

          <div className="relative z-10 grid grid-cols-7 gap-2 sm:gap-4">
            {data.map((item) => {
              const isSelected = activeItem?.date === item.date;

              return (
                <button
                  key={item.date}
                  type="button"
                  onClick={() => setSelectedDate(item.date)}
                  onMouseEnter={() => setSelectedDate(item.date)}
                  className="group flex flex-col items-center focus:outline-none"
                >
                  <span className="tabular-nums mb-1.5 text-[11px] font-bold text-ink">
                    {item.total > 0 ? `${item.percentage}%` : '—'}
                  </span>

                  <div className="flex h-44 w-full max-w-[36px] items-end justify-center sm:h-48">
                    <div
                      style={{
                        height: `${item.total > 0 ? item.percentage : 0}%`,
                      }}
                      className={`w-full rounded-t-xl transition-all duration-200 ${
                        item.isToday
                          ? 'bg-gradient-to-t from-[#8F651C] to-[#B8892D]'
                          : 'bg-[#146346] group-hover:bg-[#197754]'
                      } ${
                        isSelected
                          ? 'ring-2 ring-brand/25 ring-offset-2'
                          : ''
                      }`}
                    />
                  </div>

                  <span
                    className={`mt-2.5 text-xs ${
                      item.isToday
                        ? 'font-bold text-[#9a6b19]'
                        : isSelected
                          ? 'font-bold text-ink'
                          : 'font-medium text-muted'
                    }`}
                  >
                    {item.day}
                  </span>
                </button>
              );
            })}
          </div>

          {loading ? (
            <p className="mt-4 text-center text-xs text-muted">
              جارٍ تحميل بيانات الحضور…
            </p>
          ) : null}

          {!loading && groups.length === 0 ? (
            <p className="mt-4 text-center text-xs text-muted">
              لا توجد مجموعات لعرض حضورها.
            </p>
          ) : null}
        </div>
      </div>
    </Card>
  );
}