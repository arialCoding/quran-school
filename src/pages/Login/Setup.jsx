import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  MapPin,
  Phone,
  RefreshCw,
  School,
  User,
  UserCog,
} from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import AuthLayout from '../../components/layout/AuthLayout';
import { ROUTES } from '../../constants/routes';
import { useAuthStore } from '../../stores';
import { useSetupStore } from '../../stores/setupStore';

// Same rules as the backend (auth.schemas.ts / setup.schemas.ts).
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;
const PHONE_PATTERN = /^\+?[0-9\s-]{6,20}$/;

const STEPS = [
  { id: 'school', title: 'بيانات المدرسة', icon: School },
  { id: 'account', title: 'حساب المشرف', icon: UserCog },
];

const EMPTY_SCHOOL = { name: '', directorName: '', phone: '', address: '' };
const EMPTY_ACCOUNT = { username: '', password: '', confirmPassword: '' };

function validateSchool(school) {
  const errors = {};
  const name = school.name.trim();
  const phone = school.phone.trim();

  if (!name) errors.name = 'يرجى إدخال اسم المدرسة.';
  else if (name.length < 2) errors.name = 'يجب أن لا يقل اسم المدرسة عن حرفين.';
  else if (name.length > 120) errors.name = 'اسم المدرسة طويل جداً (120 حرفاً كحد أقصى).';

  if (school.directorName.trim().length > 80) {
    errors.directorName = 'اسم المدير طويل جداً (80 حرفاً كحد أقصى).';
  }
  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone = 'رقم الهاتف غير صالح. استعمل الأرقام فقط (مثال: 0555123456).';
  }
  if (school.address.trim().length > 200) {
    errors.address = 'العنوان طويل جداً (200 حرف كحد أقصى).';
  }

  return errors;
}

function validateAccount(account) {
  const errors = {};
  const username = account.username.trim();
  const { password, confirmPassword } = account;

  if (!username) errors.username = 'يرجى إدخال اسم المستخدم.';
  else if (username.length < 3 || username.length > 32) {
    errors.username = 'يجب أن يتكون اسم المستخدم من 3 إلى 32 حرفاً.';
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username =
      'اسم المستخدم يقبل الحروف اللاتينية والأرقام والرموز ( . _ - ) فقط.';
  }

  if (!password) errors.password = 'يرجى إدخال كلمة المرور.';
  else if (password.length < 8) {
    errors.password = 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.';
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'يجب أن تحتوي كلمة المرور على حرف لاتيني ورقم على الأقل.';
  }

  if (!confirmPassword) errors.confirmPassword = 'يرجى تأكيد كلمة المرور.';
  else if (confirmPassword !== password) {
    errors.confirmPassword = 'كلمتا المرور غير متطابقتين.';
  }

  return errors;
}

function setupErrorMessage(error) {
  switch (error?.code) {
    case 'SETUP_ALREADY_COMPLETED':
      return 'تم إعداد التطبيق مسبقاً. يرجى تسجيل الدخول بحساب المشرف.';
    case 'USERNAME_TAKEN':
      return 'اسم المستخدم مستعمل مسبقاً، يرجى اختيار اسم آخر.';
    case 'VALIDATION_ERROR':
      return 'بعض البيانات غير صالحة، يرجى مراجعتها والمحاولة مرة أخرى.';
    case 'TOO_MANY_REQUESTS':
      return 'محاولات كثيرة، يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.';
    case 'NETWORK_ERROR':
      return 'تعذر الاتصال بالخادم. تأكد من تشغيل الخادم ثم أعد المحاولة.';
    default:
      return 'تعذر إكمال الإعداد. يرجى المحاولة مرة أخرى.';
  }
}

function SetupInput({
  id,
  label,
  icon: Icon,
  error,
  required = false,
  hint,
  dir,
  trailing,
  ...props
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ink">
        {label}
        {required ? <span className="mr-1 text-danger">*</span> : null}
      </label>
      <div className="group relative">
        <Icon
          className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted transition-colors group-focus-within:text-brand"
          aria-hidden="true"
        />
        <input
          id={id}
          name={id}
          dir={dir}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`h-11 w-full rounded-xl border bg-[#F5F4EE] pr-10 ${
            trailing ? 'pl-11' : 'pl-3.5'
          } text-right text-sm text-ink placeholder:text-muted/70 transition-all focus:bg-white focus:outline-none focus:ring-4 disabled:opacity-60 ${
            error
              ? 'border-danger focus:border-danger focus:ring-danger/15'
              : 'border-[#E5E0D4] focus:border-brand focus:ring-brand/10'
          }`}
          {...props}
        />
        {trailing}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function StepIndicator({ current }) {
  return (
    <ol className="mb-6 flex items-center gap-2" aria-label="مراحل الإعداد">
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        const Icon = done ? Check : step.icon;

        return (
          <li key={step.id} className="flex flex-1 items-center gap-2">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                done
                  ? 'bg-brand text-white'
                  : active
                    ? 'bg-brand-soft text-brand ring-2 ring-brand/30'
                    : 'bg-[#F0EEE6] text-muted'
              }`}
              aria-current={active ? 'step' : undefined}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <span
              className={`text-xs font-semibold ${
                active || done ? 'text-ink' : 'text-muted'
              }`}
            >
              {step.title}
            </span>
            {index < STEPS.length - 1 ? (
              <span
                aria-hidden="true"
                className={`mx-1 h-px flex-1 ${done ? 'bg-brand' : 'bg-line'}`}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export default function Setup() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const needsSetup = useSetupStore((state) => state.needsSetup);
  const checking = useSetupStore((state) => state.checking);
  const statusError = useSetupStore((state) => state.error);
  const checkSetupStatus = useSetupStore((state) => state.checkSetupStatus);
  const completeSetup = useSetupStore((state) => state.completeSetup);

  const [step, setStep] = useState(0);
  const [school, setSchool] = useState(EMPTY_SCHOOL);
  const [account, setAccount] = useState(EMPTY_ACCOUNT);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  // idle → creating (POST /setup) → signing-in (POST /auth/login)
  const [phase, setPhase] = useState('idle');

  useEffect(() => {
    checkSetupStatus();
  }, [checkSetupStatus]);

  const busy = phase !== 'idle';

  const updateSchool = (field, value) => {
    setSchool((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (formError) setFormError('');
  };

  const updateAccount = (field, value) => {
    setAccount((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (formError) setFormError('');
  };

  const handleNext = (event) => {
    event.preventDefault();
    const errors = validateSchool(school);
    setFieldErrors(errors);
    if (Object.keys(errors).length === 0) setStep(1);
  };

  const handleBack = () => {
    setFieldErrors({});
    setFormError('');
    setStep(0);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const errors = validateAccount(account);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setFormError('');
    setPhase('creating');
    const username = account.username.trim();

    try {
      await completeSetup({
        admin: { username, password: account.password },
        school: {
          name: school.name.trim(),
          directorName: school.directorName.trim(),
          phone: school.phone.trim(),
          address: school.address.trim(),
        },
      });
    } catch (error) {
      setPhase('idle');
      setFormError(setupErrorMessage(error));
      if (error?.code === 'USERNAME_TAKEN') {
        setFieldErrors({ username: 'اسم المستخدم مستعمل مسبقاً.' });
      }
      return;
    }

    // Account created: sign the supervisor in directly.
    setPhase('signing-in');
    try {
      await login({ username, password: account.password, rememberMe: true });
      navigate(ROUTES.DASHBOARD, { replace: true });
    } catch {
      navigate(ROUTES.LOGIN, { replace: true });
    }
  };

  // Setup already done (or completed by someone else): go to the login page.
  if (needsSetup === false && !busy) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  const waitingForStatus = needsSetup === null;

  return (
    <AuthLayout>
      <Card
        padding={false}
        className="overflow-hidden rounded-[24px] border-[#E6E1D5] shadow-[0_12px_36px_-14px_rgba(14,61,38,0.12)]"
      >
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-l from-gold via-brand to-[#0E3D2B]"
        />

        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand">
              <School className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-ink sm:text-[22px]">
                إعداد المدرسة لأول مرة
              </h1>
              <p className="mt-1 text-xs text-muted sm:text-sm">
                أدخل بيانات مدرستك وأنشئ حساب المشرف. تتم هذه الخطوة مرة واحدة فقط.
              </p>
            </div>
          </div>

          {waitingForStatus ? (
            checking || !statusError ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-sm text-muted">
                <Loader2 className="h-6 w-6 animate-spin text-brand" aria-hidden="true" />
                <span>جاري التحقق من حالة التطبيق...</span>
              </div>
            ) : (
              <div className="space-y-4 py-4">
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-3 text-xs font-medium text-danger"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{setupErrorMessage(statusError)}</span>
                </div>
                <Button
                  variant="outline"
                  size="md"
                  fullWidth
                  onClick={checkSetupStatus}
                  icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
                >
                  إعادة المحاولة
                </Button>
              </div>
            )
          ) : (
            <>
              <StepIndicator current={step} />

              {formError ? (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-3 text-xs font-medium text-danger"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              ) : null}

              {step === 0 ? (
                <form onSubmit={handleNext} noValidate className="space-y-4">
                  <SetupInput
                    id="schoolName"
                    label="اسم المدرسة"
                    icon={School}
                    required
                    value={school.name}
                    onChange={(e) => updateSchool('name', e.target.value)}
                    placeholder="مدرسة النور لتحفيظ القرآن الكريم"
                    error={fieldErrors.name}
                    autoFocus
                  />
                  <SetupInput
                    id="directorName"
                    label="اسم المدير"
                    icon={User}
                    value={school.directorName}
                    onChange={(e) => updateSchool('directorName', e.target.value)}
                    placeholder="الشيخ أحمد بن علي"
                    error={fieldErrors.directorName}
                  />
                  <SetupInput
                    id="schoolPhone"
                    label="رقم الهاتف"
                    icon={Phone}
                    type="tel"
                    dir="ltr"
                    value={school.phone}
                    onChange={(e) => updateSchool('phone', e.target.value)}
                    placeholder="0555 12 34 56"
                    error={fieldErrors.phone}
                  />
                  <SetupInput
                    id="schoolAddress"
                    label="العنوان"
                    icon={MapPin}
                    value={school.address}
                    onChange={(e) => updateSchool('address', e.target.value)}
                    placeholder="الحي، البلدية، الولاية"
                    error={fieldErrors.address}
                  />

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    className="mt-2 bg-gradient-to-l from-[#14502F] to-[#1A683E]"
                  >
                    <span className="inline-flex items-center gap-2">
                      التالي: حساب المشرف
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <SetupInput
                    id="setupUsername"
                    label="اسم المستخدم"
                    icon={User}
                    required
                    dir="ltr"
                    autoComplete="username"
                    value={account.username}
                    onChange={(e) => updateAccount('username', e.target.value)}
                    placeholder="supervisor"
                    hint="حروف لاتينية وأرقام، ستستعمله لتسجيل الدخول في كل مرة."
                    error={fieldErrors.username}
                    disabled={busy}
                    autoFocus
                  />
                  <SetupInput
                    id="setupPassword"
                    label="كلمة المرور"
                    icon={Lock}
                    required
                    dir="ltr"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={account.password}
                    onChange={(e) => updateAccount('password', e.target.value)}
                    placeholder="••••••••"
                    hint="8 أحرف على الأقل، تحتوي على حرف لاتيني ورقم."
                    error={fieldErrors.password}
                    disabled={busy}
                    trailing={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                        disabled={busy}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition-colors hover:bg-black/5 hover:text-ink disabled:opacity-50"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    }
                  />
                  <SetupInput
                    id="setupConfirmPassword"
                    label="تأكيد كلمة المرور"
                    icon={Lock}
                    required
                    dir="ltr"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={account.confirmPassword}
                    onChange={(e) => updateAccount('confirmPassword', e.target.value)}
                    placeholder="••••••••"
                    error={fieldErrors.confirmPassword}
                    disabled={busy}
                  />

                  <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={handleBack}
                      disabled={busy}
                      className="sm:w-auto"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        رجوع
                      </span>
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      fullWidth
                      loading={busy}
                      className="bg-gradient-to-l from-[#14502F] to-[#1A683E]"
                    >
                      {phase === 'signing-in'
                        ? 'جاري تسجيل الدخول...'
                        : phase === 'creating'
                          ? 'جاري إنشاء الحساب...'
                          : 'إنشاء الحساب وبدء الاستخدام'}
                    </Button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </Card>
    </AuthLayout>
  );
}
