import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Card from '../common/Card';
import { mockWeeklyAttendance } from '../../data/mockData';

const PERIOD_LABELS = {
  current: 'الأسبوع الحالي',
  previous: 'الأسبوع الماضي',
};

export default function WeeklyAttendanceChart() {
  const [period, setPeriod] = useState('current');
  const [selectedDay, setSelectedDay] = useState('السبت');

  const data = mockWeeklyAttendance[period] || mockWeeklyAttendance.current;
  const activeItem =
    data.find((entry) => entry.day === selectedDay) || data[0];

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
              <strong className="text-brand">{activeItem.present} حاضر</strong>
              {' • '}
              {activeItem.absent} غائب
              {' • '}
              {activeItem.late} متأخر
            </span>
          ) : null}
        </div>

        <div className="relative">
          <select
            aria-label="اختيار فترة الحضور"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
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

      {/* Bar chart area */}
      <div className="mt-6 flex items-stretch gap-3">
        {/* Y-axis scale */}
        <div className="tabular-nums hidden sm:flex flex-col justify-between pb-7 pt-5 text-[11px] font-medium text-muted select-none">
          <span>100%</span>
          <span>75%</span>
          <span>50%</span>
          <span>25%</span>
        </div>

        <div className="relative flex-1">
          {/* Hairline horizontal rules */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-5 bottom-7 flex flex-col justify-between"
          >
            {[0, 1, 2, 3].map((line) => (
              <div key={line} className="border-b border-[#EFECE4]" />
            ))}
          </div>

          {/* 7-day bars */}
          <div className="relative z-10 grid grid-cols-7 gap-2 sm:gap-4">
            {data.map((item) => {
              const isSelected = activeItem?.day === item.day;
              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => setSelectedDay(item.day)}
                  onMouseEnter={() => setSelectedDay(item.day)}
                  className="group flex flex-col items-center focus:outline-none"
                >
                  <span className="tabular-nums mb-1.5 text-[11px] font-bold text-ink">
                    {item.percentage}%
                  </span>

                  <div className="flex h-44 w-full max-w-[36px] items-end justify-center sm:h-48">
                    <div
                      style={{ height: `${item.percentage}%` }}
                      className={`w-full rounded-t-xl transition-all duration-200 ${
                        item.isToday
                          ? 'bg-gradient-to-t from-[#8F651C] to-[#B8892D]'
                          : 'bg-[#146346] group-hover:bg-[#197754]'
                      } ${isSelected ? 'ring-2 ring-brand/25 ring-offset-2' : ''}`}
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
        </div>
      </div>
    </Card>
  );
}
