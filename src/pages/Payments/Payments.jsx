// Payments page – displays list of payments and allows creating a new one

import { useEffect, useState, useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';

import PageBanner from '../../components/layout/PageBanner';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import {
  SelectField,
  TextAreaField,
  TextField,
} from '../../components/common/FormField';
import Pagination from '../../components/common/Pagination';
import ErrorNotice from '../../components/common/ErrorNotice';

import { usePaymentStore, useStudentStore } from '../../stores';
import {
  formatDate,
  formatMoney,
  formatNumber,
  studentName,
  toISODate,
  toMinorUnits,
} from '../../utils/apiFormat';

function createPaymentForm() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  return {
    studentId: '',
    amount: '',
    paymentDate: toISODate(today),
    periodStart: toISODate(new Date(year, month, 1)),
    periodEnd: toISODate(new Date(year, month + 1, 0)),
    notes: '',
  };
}

function paymentStudentName(payment, students) {
  const student =
    payment.student ??
    students.find((item) => String(item.id) === String(payment.studentId));

  return student
    ? studentName(student)
    : `طالب #${payment.studentId ?? ''}`;
}

export default function PaymentsPage() {
  // Payments store
  const {
    payments,
    pagination,
    loading,
    saving,
    error,
    fetchPayments,
    createPayment,
  } = usePaymentStore(useShallow((state) => ({
    payments: state.payments,
    pagination: state.pagination,
    loading: state.loading,
    saving: state.saving,
    error: state.error,
    fetchPayments: state.fetchPayments,
    createPayment: state.createPayment,
  })));

  // Students for the "add payment" form
  const { students, fetchStudents, loading: studentsLoading } = useStudentStore(useShallow((state) => ({
    students: state.students,
    fetchStudents: state.fetchStudents,
    loading: state.loading,
  })));

  // Load data on mount and when page changes
  const loadPayments = useCallback(() => {
    fetchPayments({ page: pagination.page, limit: pagination.limit });
  }, [fetchPayments, pagination.page, pagination.limit]);

  useEffect(() => {
    loadPayments();
    // also load students for the selector (once)
    fetchStudents({ limit: 1000 });
  }, [loadPayments, fetchStudents]);

  // Pagination handler
  const handlePageChange = (nextPage) => {
    // update pagination in store via fetchPayments directly
    fetchPayments({ page: nextPage, limit: pagination.limit });
  };

  // Add‑payment modal state
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(createPaymentForm);
  const [formError, setFormError] = useState('');

  const openModal = () => {
    setForm(createPaymentForm());
    setFormError('');
    setShowModal(true);
  };
  const closeModal = () => setShowModal(false);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    const amountInput = form.amount.trim();
    const amount = Number(amountInput);
    if (
      !form.studentId ||
      !/^\d+(?:\.\d{1,2})?$/.test(amountInput) ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      toMinorUnits(amount) <= 0
    ) {
      setFormError('يرجى اختيار طالب وإدخال مبلغ صحيح أكبر من صفر.');
      return;
    }

    if (!form.paymentDate || !form.periodStart || !form.periodEnd) {
      setFormError('يرجى تحديد تاريخ الدفع وبداية ونهاية الفترة.');
      return;
    }

    if (form.periodStart > form.periodEnd) {
      setFormError('بداية الفترة يجب أن تكون قبل نهايتها.');
      return;
    }

    try {
      await createPayment({
        studentId: Number(form.studentId),
        amountMinor: toMinorUnits(amount),
        currency: 'DZD',
        paymentDate: form.paymentDate,
        periodStart: form.periodStart,
        periodEnd: form.periodEnd,
        notes: form.notes.trim() || null,
      });
      closeModal();
      loadPayments();
    } catch (err) {
      setFormError(err.message || 'تعذر تسجيل الدفعة.');
    }
  };

  return (
    <section className="space-y-5">
      <PageBanner
        title="الدفعات"
        subtitle={`${formatNumber(pagination.total)} دفعة • الصفحة ${pagination.page}/${pagination.totalPages}`}
        action={
          <Button variant="primary" onClick={openModal}>
            إضافة دفعة
          </Button>
        }
      />
      <ErrorNotice error={error} onRetry={loadPayments} />
      <Card>
        <table className="min-w-full table-auto">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">معرّف</th>
              <th className="px-4 py-2 text-left">الطالب</th>
              <th className="px-4 py-2 text-left">المبلغ</th>
              <th className="px-4 py-2 text-left">تاريخ الدفع</th>
              <th className="px-4 py-2 text-left">الفترة</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-2 text-center">
                  جارٍ تحميل الدفعات…
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-2 text-center">
                  لا توجد دفعات مسجلة.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="px-4 py-2">{p.id}</td>
                  <td className="px-4 py-2">{paymentStudentName(p, students)}</td>
                  <td className="px-4 py-2">{formatMoney(p.amountMinor, p.currency || 'DZD')}</td>
                  <td className="px-4 py-2">{formatDate(p.paymentDate)}</td>
                  <td className="px-4 py-2">
                    {formatDate(p.periodStart)} – {formatDate(p.periodEnd)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onChange={handlePageChange}
          disabled={loading}
        />
      </Card>

      {/* Add payment modal */}
      <Modal isOpen={showModal} onClose={closeModal} title="إضافة دفعة" maxWidth="max-w-lg">
        <form onSubmit={handleCreate} className="space-y-4" noValidate>
          <ErrorNotice error={formError} />
          <SelectField
            label="الطالب"
            name="studentId"
            value={form.studentId}
            onChange={handleFormChange}
            required
          >
            <option value="">اختر طالباً</option>
            {studentsLoading
              ? <option disabled>جارٍ تحميل الطلاب…</option>
              : students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName}
                </option>
              ))}
          </SelectField>
          <TextField
            label="المبلغ (د.ج)"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            value={form.amount}
            onChange={handleFormChange}
            required
          />
          <TextField
            label="تاريخ الدفع"
            name="paymentDate"
            type="date"
            value={form.paymentDate}
            onChange={handleFormChange}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="بداية الفترة"
              name="periodStart"
              type="date"
              value={form.periodStart}
              onChange={handleFormChange}
              required
            />
            <TextField
              label="نهاية الفترة"
              name="periodEnd"
              type="date"
              value={form.periodEnd}
              onChange={handleFormChange}
              required
            />
          </div>
          <TextAreaField
            label="ملاحظات"
            name="notes"
            value={form.notes}
            onChange={handleFormChange}
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" type="button" onClick={closeModal}>إلغاء</Button>
            <Button
              variant="primary"
              type="submit"
              disabled={loading || saving}
              loading={saving}
            >
              حفظ
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
