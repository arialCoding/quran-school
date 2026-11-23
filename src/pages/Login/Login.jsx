import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import AuthLayout from '../../components/layout/AuthLayout';
import { ROUTES } from '../../constants/routes';
import { authenticateSupervisor, DEMO_CREDENTIALS } from '../../services/api';

function validateFields(identifier, password) {
  const errors = {};
  const trimmedIdentifier = identifier.trim();

  if (!trimmedIdentifier) {
    errors.identifier = 'يرجى إدخال البريد الإلكتروني أو اسم المستخدم.';
  } else if (
    trimmedIdentifier.includes('@') &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedIdentifier)
  ) {
    errors.identifier = 'صيغة البريد الإلكتروني غير صالحة.';
  } else if (trimmedIdentifier.length < 3) {
    errors.identifier = 'يجب أن لا يقل اسم المستخدم عن 3 أحرف.';
  }

  if (!password) {
    errors.password = 'يرجى إدخال كلمة المرور.';
  } else if (password.length < 6) {
    errors.password = 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.';
  }

  return errors;
}

export default function Login({ onLoginSuccess }) {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleIdentifierChange = (value) => {
    setIdentifier(value);
    if (fieldErrors.identifier) {
      setFieldErrors((prev) => ({ ...prev, identifier: '' }));
    }
    if (authError) setAuthError('');
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: '' }));
    }
    if (authError) setAuthError('');
  };

  const handleFillDemo = () => {
    setIdentifier(DEMO_CREDENTIALS.identifier);
    setPassword(DEMO_CREDENTIALS.password);
    setFieldErrors({});
    setAuthError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const errors = validateFields(identifier, password);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setAuthError('');
    setIsSubmitting(true);

    try {
      const session = await authenticateSupervisor({
        identifier,
        password,
        rememberMe,
      });
      onLoginSuccess?.(session);
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch (error) {
      setAuthError(
        error?.message || 'تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = (event) => {
    event.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  return (
    <AuthLayout>
      <Card
        padding={false}
        className="overflow-hidden rounded-[24px] border-[#E6E1D5] shadow-[0_12px_36px_-14px_rgba(14,61,38,0.12)]"
      >
        {/* Subtle emerald-to-gold hairline top accent */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-l from-gold via-brand to-[#0E3D2B]"
        />

        <div className="p-6 sm:p-8">
          {/* Card header with supervisor portrait */}
          <div className="mb-6 flex items-center gap-3.5">
            <Avatar variant="supervisor" size="lg" className="!h-12 !w-12" />
            <div>
              <h1 className="text-xl font-extrabold text-ink sm:text-[22px]">
                مرحباً بعودتك، أيها المشرف
              </h1>
              <p className="mt-1 text-xs text-muted sm:text-sm">
                سجّل دخولك للوصول إلى لوحة التحكم وإدارة شؤون المدرسة.
              </p>
            </div>
          </div>

          {/* Unsuccessful login error alert */}
          {authError ? (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-3 text-xs font-medium text-danger"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{authError}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Email / Username */}
            <div>
              <label
                htmlFor="identifier"
                className="mb-1.5 block text-xs font-semibold text-ink"
              >
                البريد الإلكتروني أو اسم المستخدم
              </label>
              <div className="group relative">
                <Mail
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-brand"
                  aria-hidden="true"
                />
                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  dir="ltr"
                  value={identifier}
                  onChange={(e) => handleIdentifierChange(e.target.value)}
                  placeholder="admin@quran-school.dz"
                  aria-invalid={Boolean(fieldErrors.identifier)}
                  aria-describedby={
                    fieldErrors.identifier ? 'identifier-error' : undefined
                  }
                  disabled={isSubmitting}
                  className={`h-11 w-full rounded-xl border bg-[#F5F4EE] pr-10 pl-3.5 text-right text-sm text-ink placeholder:text-muted/70 transition-all focus:bg-white focus:outline-none focus:ring-4 disabled:opacity-60 ${
                    fieldErrors.identifier
                      ? 'border-danger focus:border-danger focus:ring-danger/15'
                      : 'border-[#E5E0D4] focus:border-brand focus:ring-brand/10'
                  }`}
                />
              </div>
              {fieldErrors.identifier ? (
                <p
                  id="identifier-error"
                  className="mt-1.5 text-xs font-medium text-danger"
                >
                  {fieldErrors.identifier}
                </p>
              ) : null}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold text-ink"
              >
                كلمة المرور
              </label>
              <div className="group relative">
                <Lock
                  className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-brand"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  placeholder="••••••••"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'password-error' : undefined
                  }
                  disabled={isSubmitting}
                  className={`h-11 w-full rounded-xl border bg-[#F5F4EE] pr-10 pl-11 text-right text-sm text-ink placeholder:text-muted/70 transition-all focus:bg-white focus:outline-none focus:ring-4 disabled:opacity-60 ${
                    fieldErrors.password
                      ? 'border-danger focus:border-danger focus:ring-danger/15'
                      : 'border-[#E5E0D4] focus:border-brand focus:ring-brand/10'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'
                  }
                  disabled={isSubmitting}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition-colors hover:bg-black/5 hover:text-ink disabled:opacity-50"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password ? (
                <p
                  id="password-error"
                  className="mt-1.5 text-xs font-medium text-danger"
                >
                  {fieldErrors.password}
                </p>
              ) : null}
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label className="inline-flex cursor-pointer select-none items-center gap-2 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isSubmitting}
                  className="h-4 w-4 rounded border-line text-brand accent-brand focus:ring-brand/30"
                />
                <span>تذكرني</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setResetEmail(identifier.includes('@') ? identifier : '');
                  setResetSent(false);
                  setForgotOpen(true);
                }}
                className="text-xs font-semibold text-brand transition-colors hover:text-brand-light hover:underline"
              >
                نسيت كلمة المرور؟
              </button>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
              className="mt-2 bg-gradient-to-l from-[#14502F] to-[#1A683E]"
            >
              {isSubmitting ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </Button>
          </form>

          <div className="mt-5 border-t border-line/70 pt-4 text-center">
            <Link
              to={ROUTES.WELCOME}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-brand"
            >
              <span>العودة إلى الصفحة الرئيسية</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Card>

      {/* Discreet demo credentials line outside the card */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-muted">
        <span>للتجربة السريعة:</span>
        <span dir="ltr" className="font-mono text-[11px] text-ink">
          {DEMO_CREDENTIALS.identifier} / {DEMO_CREDENTIALS.password}
        </span>
        <button
          type="button"
          onClick={handleFillDemo}
          disabled={isSubmitting}
          className="font-semibold text-brand hover:underline disabled:opacity-50"
        >
          تعبئة تلقائية
        </button>
      </div>

      {/* Forgot password UI-only modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="استعادة كلمة المرور"
        maxWidth="max-w-md"
      >
        {resetSent ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h4 className="text-base font-bold text-ink">
                تم إرسال تعليمات الاستعادة
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                إذا كان البريد الإلكتروني مسجلاً في النظام، ستصلك رسالة لإعادة
                تعيين كلمة المرور خلال دقائق.
              </p>
            </div>
            <Button
              variant="primary"
              fullWidth
              onClick={() => setForgotOpen(false)}
            >
              حسناً
            </Button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <p className="text-xs leading-relaxed text-muted">
              أدخل البريد الإلكتروني المرتبط بحساب المشرف وسنرسل لك رابطاً
              مؤقتاً لإعادة تعيين كلمة المرور.
            </p>
            <div>
              <label
                htmlFor="reset-email"
                className="mb-1.5 block text-xs font-semibold text-ink"
              >
                البريد الإلكتروني
              </label>
              <input
                id="reset-email"
                type="email"
                required
                dir="ltr"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="admin@quran-school.dz"
                className="h-11 w-full rounded-xl border border-[#E5E0D4] bg-[#F5F4EE] px-3.5 text-right text-sm text-ink focus:border-brand focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand/10"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setForgotOpen(false)}
              >
                إلغاء
              </Button>
              <Button type="submit" variant="primary" size="sm">
                إرسال الرابط
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </AuthLayout>
  );
}
