import { useNavigate } from 'react-router-dom';
import { BookOpen, Check, UserPlus, Wallet } from 'lucide-react';
import Card from '../common/Card';
import { ROUTES } from '../../constants/routes';

const ACTIONS = [
  {
    id: 'register-student',
    label: 'تسجيل طالب جديد',
    path: ROUTES.STUDENT_NEW,
    icon: UserPlus,
    tone: 'emerald',
    roles: ['ADMIN'],
  },
  {
    id: 'record-attendance',
    label: 'تسجيل حضور يومي',
    path: ROUTES.ATTENDANCE,
    icon: Check,
    tone: 'indigo',
    roles: ['ADMIN', 'TEACHER'],
  },
  {
    id: 'add-hifz',
    label: 'إضافة حصة حفظ',
    path: ROUTES.QURAN_PROGRESS,
    icon: BookOpen,
    tone: 'amber',
    roles: ['ADMIN', 'TEACHER'],
  },
  {
    id: 'record-payment',
    label: 'تسجيل دفعة مالية',
    path: ROUTES.PAYMENTS,
    icon: Wallet,
    tone: 'rose',
    roles: ['ADMIN'],
  },
];

const TONE_CLASSES = {
  emerald: 'bg-brand-soft text-brand',
  indigo: 'bg-indigo-50 text-indigo-700',
  amber: 'bg-gold-soft text-[#9a6b19]',
  rose: 'bg-danger-soft text-danger',
};

export default function QuickActions({ role }) {
  const navigate = useNavigate();
  const actions = ACTIONS.filter(
    (action) => !action.roles || action.roles.includes(role)
  );

  return (
    <Card className="flex h-full flex-col border-[#EAE6DC]">
      <div className="mb-4">
        <h3 className="text-base font-bold text-ink sm:text-lg">مهام سريعة</h3>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2.5">
        {actions.map((action) => {
          const Icon = action.icon;
          const tone = TONE_CLASSES[action.tone] || TONE_CLASSES.emerald;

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