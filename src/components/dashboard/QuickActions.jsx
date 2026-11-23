import { useNavigate } from 'react-router-dom';
import { BookOpen, Check, UserPlus, Wallet } from 'lucide-react';
import Card from '../common/Card';
import { mockQuickActions } from '../../data/mockData';

const ACTION_ICONS = {
  'user-plus': UserPlus,
  check: Check,
  book: BookOpen,
  wallet: Wallet,
};

const ACTION_TONES = {
  emerald: 'bg-brand-soft text-brand',
  indigo: 'bg-indigo-50 text-indigo-700',
  amber: 'bg-gold-soft text-[#9a6b19]',
  rose: 'bg-danger-soft text-danger',
};

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <Card className="flex h-full flex-col border-[#EAE6DC]">
      <div className="mb-4">
        <h3 className="text-base font-bold text-ink sm:text-lg">مهام سريعة</h3>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2.5">
        {mockQuickActions.map((action) => {
          const Icon = ACTION_ICONS[action.icon] || UserPlus;
          const tone = ACTION_TONES[action.tone] || ACTION_TONES.emerald;

          return (
            <button
              key={action.id}
              type="button"
              onClick={() => navigate(action.path)}
              className="flex w-full items-center gap-3 rounded-2xl border border-[#ECE9E0] bg-white px-4 py-3 text-right transition-colors duration-150 hover:border-brand/35 hover:bg-[#FAF9F5]"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone}`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-sm font-semibold text-ink">
                {action.label}
              </span>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
