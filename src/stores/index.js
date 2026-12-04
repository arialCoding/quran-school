import {
  useAuthStore,
  selectIsAdmin,
  selectIsTeacher,
  selectTeacherId,
} from './authStore';
import { useStudentStore } from './studentStore';
import { useTeacherStore } from './teacherStore';
import { useGroupStore } from './groupStore';
import { useEnrollmentStore } from './enrollmentStore';
import { useMemorizationStore } from './memorizationStore';
import { useAttendanceStore } from './attendanceStore';
import { usePaymentStore } from './paymentStore';
import { useReportStore } from './reportStore';
import { useSetupStore } from './setupStore';
import { useSchoolStore } from './schoolStore';

export {
  useAuthStore,
  selectIsAdmin,
  selectIsTeacher,
  selectTeacherId,
  useStudentStore,
  useTeacherStore,
  useGroupStore,
  useEnrollmentStore,
  useMemorizationStore,
  useAttendanceStore,
  usePaymentStore,
  useReportStore,
  useSetupStore,
  useSchoolStore,
};

/**
 * Clears all feature data and the local session.
 * Call this after logout if you want to guarantee no stale data remains.
 */
export function resetAllStores() {
  useAuthStore.getState().reset();
  useStudentStore.getState().reset();
  useTeacherStore.getState().reset();
  useGroupStore.getState().reset();
  useEnrollmentStore.getState().reset();
  useMemorizationStore.getState().reset();
  useAttendanceStore.getState().reset();
  usePaymentStore.getState().reset();
  useReportStore.getState().reset();
  useSchoolStore.getState().reset();
}
