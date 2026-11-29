import {
  BookOpenCheck,
  CheckCircle2,
  GraduationCap,
  Layers,
  Users,
  Wallet,
} from 'lucide-react';
import Badge from '../common/Badge';
import Card from '../common/Card';

const ICON_MAP = {
  users: Users,
  teachers: GraduationCap,
  groups: Layers,
  attendance: CheckCircle2,
  memorization: BookOpenCheck,
  income: Wallet,
};

const TONE_MAP = {
  emerald: 'bg-brand-soft text-brand',
  indigo: 'bg-indigo-50 text-indigo-700',
  amber: 'bg-gold-soft text-[#9a6b19]',
  rose: 'bg-danger-soft text-danger',
};

export default function StatCard({ stat }) {
  const Icon = ICON_MAP[stat.icon] || Users;
  const iconTone = TONE_MAP[stat.tone] || TONE_MAP.emerald;
  const trendVariant = stat.trendType === 'up' ? 'success' : 'neutral';

  return (
    <Card className="border-[#EAE6DC] p-5 transition-colors duration-150 hover:border-brand/25">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconTone}`}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1 text-right">
          <div className="tabular-nums text-[28px] font-extrabold leading-none text-ink">
            {stat.value}
          </div>
          <div className="mt-1.5 text-sm font-medium text-muted">
            {stat.label}
          </div>
        </div>
      </div>

      {stat.trend ? (
        <div className="mt-4">
          <Badge variant={trendVariant}>
            {stat.trendType === 'up' ? (
              <span className="text-[10px]" aria-hidden="true">
                ▲
              </span>
            ) : null}
            <span>{stat.trend}</span>
          </Badge>
        </div>
      ) : null}
    </Card>
  );
}