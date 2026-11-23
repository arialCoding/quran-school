import { useNavigate } from 'react-router-dom';
import Button from '../common/Button';
import Card from '../common/Card';
import { ROUTES } from '../../constants/routes';
import { mockDailyAttendance } from '../../data/mockData';

export default function DailyAttendanceStatus() {
  const navigate = useNavigate();
  const { rate, total, present, absent, late } = mockDailyAttendance;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    {
      key: 'present',
      label: 'حاضر',
      count: present,
      color: '#146346',
      dotClass: 'bg-[#146346]',
    },
    {
      key: 'absent',
      label: 'غائب',
      count: absent,
      color: '#D95353',
      dotClass: 'bg-[#D95353]',
    },
    {
      key: 'late',
      label: 'متأخر',
      count: late,
      color: '#C9973A',
      dotClass: 'bg-gold',
    },
  ];

  let accumulated = 0;

  return (
    <Card className="flex h-full flex-col justify-between border-[#EAE6DC]">
      <div>
        <h3 className="text-base font-bold text-ink sm:text-lg">
          حالة الحضور اليوم
        </h3>

        {/* Side-by-side legend & donut matching design/index.png */}
        <div className="my-5 flex flex-col items-center justify-between gap-5 sm:flex-row">
          <ul className="w-full flex-1 space-y-3">
            {segments.map((seg) => (
              <li
                key={seg.key}
                className="flex items-center justify-between gap-4 text-sm"
              >
                <span className="flex items-center gap-2 font-medium text-ink">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${seg.dotClass}`}
                    aria-hidden="true"
                  />
                  {seg.label}
                </span>
                <span className="tabular-nums font-bold text-ink">
                  {seg.count}
                </span>
              </li>
            ))}
          </ul>

          <div className="relative h-36 w-36 shrink-0">
            <svg
              viewBox="0 0 136 136"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label={`نسبة الحضور اليوم ${rate}%`}
            >
              <circle
                cx="68"
                cy="68"
                r={radius}
                fill="none"
                stroke="#efede6"
                strokeWidth="15"
              />
              {segments.map((seg) => {
                const length =
                  total > 0 ? (seg.count / total) * circumference : 0;
                const dashArray = `${length} ${circumference - length}`;
                const dashOffset = -accumulated;
                accumulated += length;

                return (
                  <circle
                    key={seg.key}
                    cx="68"
                    cy="68"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="15"
                    strokeDasharray={dashArray}
                    strokeDashoffset={dashOffset}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="tabular-nums text-2xl font-extrabold text-ink">
                {rate}%
              </span>
              <span className="text-xs font-medium text-muted">حضور</span>
            </div>
          </div>
        </div>
      </div>

      <Button
        variant="soft"
        fullWidth
        onClick={() => navigate(ROUTES.ATTENDANCE)}
      >
        عرض تفاصيل الحضور
      </Button>
    </Card>
  );
}
