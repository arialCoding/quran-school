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

const ALL_ROLES = ['ADMIN', 'TEACHER'];
const ADMIN_ONLY = ['ADMIN'];

export const NAV_ITEMS = [
  {
    label: 'الرئيسية',
    path: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    roles: ALL_ROLES,
  },
  {
    label: 'الطلاب',
    path: ROUTES.STUDENTS,
    icon: Users,
    roles: ALL_ROLES,
  },
  {
    label: 'المعلمون',
    path: ROUTES.TEACHERS,
    icon: GraduationCap,
    roles: ADMIN_ONLY,
  },
  {
    label: 'المجموعات',
    path: ROUTES.GROUPS,
    icon: Layers,
    roles: ALL_ROLES,
  },
  {
    label: 'الحضور والغياب',
    path: ROUTES.ATTENDANCE,
    icon: ClipboardCheck,
    roles: ALL_ROLES,
  },
  {
    label: 'متابعة الحفظ',
    path: ROUTES.QURAN_PROGRESS,
    icon: BookOpenCheck,
    roles: ALL_ROLES,
  },
  {
    label: 'المدفوعات',
    path: ROUTES.PAYMENTS,
    icon: Wallet,
    roles: ADMIN_ONLY,
  },
  {
    label: 'التقارير',
    path: ROUTES.REPORTS,
    icon: BarChart3,
    roles: ALL_ROLES,
  },
  {
    label: 'الإعدادات',
    path: ROUTES.SETTINGS,
    icon: Settings,
    roles: ADMIN_ONLY,
  },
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