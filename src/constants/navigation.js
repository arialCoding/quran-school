import {
  BarChart3,
  BookOpenCheck,
  ClipboardCheck,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Settings,
  Users,
  Wallet,
} from 'lucide-react';
import { ROUTES } from './routes';

export const NAV_ITEMS = [
  { label: 'الرئيسية', path: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'الطلاب', path: ROUTES.STUDENTS, icon: Users },
  { label: 'المعلمون', path: ROUTES.TEACHERS, icon: GraduationCap },
  { label: 'المجموعات', path: ROUTES.GROUPS, icon: Layers },
  { label: 'الحضور والغياب', path: ROUTES.ATTENDANCE, icon: ClipboardCheck },
  { label: 'متابعة الحفظ', path: ROUTES.QURAN_PROGRESS, icon: BookOpenCheck },
  { label: 'المدفوعات', path: ROUTES.PAYMENTS, icon: Wallet },
  { label: 'التقارير', path: ROUTES.REPORTS, icon: BarChart3 },
  { label: 'الإعدادات', path: ROUTES.SETTINGS, icon: Settings },
];

export const ROUTE_TITLES = {
  [ROUTES.DASHBOARD]: 'الرئيسية',
  [ROUTES.STUDENTS]: 'الطلاب',
  [ROUTES.TEACHERS]: 'المعلمون',
  [ROUTES.GROUPS]: 'المجموعات',
  [ROUTES.ATTENDANCE]: 'الحضور والغياب',
  [ROUTES.QURAN_PROGRESS]: 'متابعة الحفظ',
  [ROUTES.PAYMENTS]: 'المدفوعات',
  [ROUTES.REPORTS]: 'التقارير',
  [ROUTES.SETTINGS]: 'الإعدادات',
};
