'use client';

import { AlertCircle, ArrowLeft, CheckCircle2, ChevronDown, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GROWTH_NODES } from '@/components/growth-network/config/growth-nodes';

interface FormValues {
  name: string;
  email: string;
  company: string;
  focusPillar: string;
  message: string;
}

type FieldKey = 'name' | 'email' | 'message';
type FieldErrors = Partial<Record<FieldKey, string>>;

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  company: '',
  focusPillar: 'سیستم جامع و یکپارچه رشد',
  message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(field: FieldKey, rawValue: string): string | undefined {
  const value = rawValue.trim();
  if (field === 'name') {
    if (!value) return 'لطفاً نام و نام خانوادگی خود را وارد کنید.';
    if (value.length < 2) return 'نام واردشده بسیار کوتاه است.';
  }
  if (field === 'email') {
    if (!value) return 'وارد کردن ایمیل کاری الزامی است.';
    if (!EMAIL_PATTERN.test(value)) return 'نشانی ایمیل معتبر نیست (مثال: name@company.com).';
  }
  if (field === 'message') {
    if (!value) return 'لطفاً شرح کوتاهی از نیاز یا چالش رشد بنویسید.';
    if (value.length < 15) return 'حداقل ۱۵ کاراکتر برای درک بهتر نیاز شما بنویسید.';
  }
  return undefined;
}

const VALID_PILLARS: ReadonlySet<string> = new Set([
  'سیستم جامع و یکپارچه رشد',
  ...GROWTH_NODES.map((node) => `${node.stageNumber} / ${node.faName}`),
]);

interface ContactSectionProps {
  initialTopic?: string;
  embedded?: boolean;
}

export default function ContactSection({
  initialTopic,
  embedded = true,
}: ContactSectionProps = {}) {
  const validInitialTopic =
    initialTopic && VALID_PILLARS.has(initialTopic) ? initialTopic : undefined;

  const [values, setValues] = useState<FormValues>(() => ({
    ...INITIAL_VALUES,
    focusPillar: validInitialTopic ?? INITIAL_VALUES.focusPillar,
  }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [preselectedNotice, setPreselectedNotice] = useState<string | null>(
    validInitialTopic ?? null,
  );
  const [submitted, setSubmitted] = useState(false);

  // Listen for stage consultation events dispatched by the 3D Journey or Services cards
  useEffect(() => {
    const handleSelectConsultation = (event: Event) => {
      const custom = event as CustomEvent<{ focusPillar?: string }>;
      const pillar = custom.detail?.focusPillar;
      if (!pillar) return;

      setSubmitted(false);
      setValues((prev) => ({ ...prev, focusPillar: pillar }));
      setPreselectedNotice(pillar);
    };

    window.addEventListener('noorateam:select-consultation', handleSelectConsultation);
    return () =>
      window.removeEventListener('noorateam:select-consultation', handleSelectConsultation);
  }, []);

  const handleFieldChange = (field: keyof FormValues, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (field === 'name' || field === 'email' || field === 'message') {
      if (touched[field] || errors[field]) {
        const nextErr = validateField(field, nextValue);
        setErrors((prev) => ({ ...prev, [field]: nextErr }));
      }
    }
  };

  const handleFieldBlur = (field: FieldKey) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErr = validateField(field, values[field]);
    setErrors((prev) => ({ ...prev, [field]: nextErr }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FieldErrors = {
      name: validateField('name', values.name),
      email: validateField('email', values.email),
      message: validateField('message', values.message),
    };

    setTouched({ name: true, email: true, message: true });
    setErrors(nextErrors);

    const hasError = Boolean(nextErrors.name || nextErrors.email || nextErrors.message);
    if (hasError) {
      const firstInvalidId = nextErrors.name
        ? 'contact-name'
        : nextErrors.email
          ? 'contact-email'
          : 'contact-message';
      document.getElementById(firstInvalidId)?.focus();
      return;
    }

    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      aria-labelledby={embedded ? 'contact-heading' : undefined}
      aria-label={!embedded ? 'فرم درخواست جلسه مشاوره' : undefined}
      className={`relative overflow-hidden bg-[#070B18] ${
        embedded ? 'py-20 sm:py-28' : 'py-14 sm:py-20'
      }`}
    >
      {embedded && (
        <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />
      )}

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          {/* Right Context Column (Hairline-separated, no nested boxed subcards) */}
          <div className="lg:col-span-5">
            {embedded ? (
              <>
                <p className="flex items-center gap-2 text-xs font-medium text-[#CBD5E1]">
                  <span>همکاری با نوراتیم</span>
                  <span className="text-white/25" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#94A3B8]">جلسه ارزیابی استراتژیک</span>
                </p>

                <h2
                  id="contact-heading"
                  className="mt-3 font-display text-2xl font-semibold leading-snug tracking-tight text-[#F8FAFC] sm:text-4xl [text-wrap:balance]"
                >
                  مرحلهٔ بعدی مسیر رشد خود را مهندسی کنید.
                </h2>

                <p className="mt-4 text-sm leading-7 text-[#B8C4D8] sm:text-[15px]">
                  نقطهٔ فعلی سازمان خود را با ما در میان بگذارید؛ چه در مرحلهٔ پایه‌گذاری ساختار
                  باشید، چه به دنبال افزایش نرخ تبدیل یا یکپارچه‌سازی داده‌ها و مقیاس‌پذیری.
                </p>
              </>
            ) : (
              <div>
                <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">
                  راه‌های ارتباطی و اطلاعات جلسه
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#B8C4D8]">
                  تمامی درخواست‌ها مستقیماً توسط تیم استراتژی مطالعه می‌شود و پاسخ اولیه همراه با
                  پیشنهاد زمان جلسه ظرف یک روز کاری ارسال می‌گردد.
                </p>
              </div>
            )}

            <dl className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
              {!embedded && (
                <div className="py-4">
                  <dt className="text-xs font-semibold text-[#F8FAFC]">نشانی ایمیل مستقیم</dt>
                  <dd className="mt-1 font-mono text-xs leading-6 text-[#CBD5E1]" dir="ltr">
                    hello@noorateam.ir
                  </dd>
                </div>
              )}

              <div className="py-4">
                <dt className="text-xs font-semibold text-[#F8FAFC]">حوزه‌های تخصصی</dt>
                <dd className="mt-1 text-xs leading-6 text-[#B8C4D8]">
                  توسعه کسب‌وکار · جایگاه‌یابی برند · سیستم‌های رشد دیجیتال
                </dd>
              </div>

              <div className="py-4">
                <dt className="text-xs font-semibold text-[#F8FAFC]">مدل همکاری</dt>
                <dd className="mt-1 text-xs leading-6 text-[#B8C4D8]">
                  ارزیابی ساختار · طراحی معماری یکپارچه · بهینه‌سازی مستمر
                </dd>
              </div>

              <div className="py-4">
                <dt className="text-xs font-semibold text-[#F8FAFC]">فرآیند پاسخ‌گویی</dt>
                <dd className="mt-1 text-xs leading-6 text-[#B8C4D8]">
                  بررسی مستقیم توسط تیم استراتژی و هماهنگی جلسه ظرف یک روز کاری
                </dd>
              </div>
            </dl>
          </div>

          {/* Left Consultation Form Container */}
          <div className="lg:col-span-7">
            <div className="soft-dark-panel p-6 sm:p-8">
              {submitted ? (
                <div className="py-6" role="status" aria-live="polite">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-[#F8FAFC]">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>

                  <h3 className="mt-5 font-display text-xl font-semibold text-[#F8FAFC]">
                    درخواست جلسه مشاوره ثبت شد.
                  </h3>

                  <p className="mt-2.5 max-w-lg text-sm leading-7 text-[#B8C4D8]">
                    سپاس از شما، <span className="font-medium text-[#F8FAFC]">{values.name}</span>.
                    درخواست شما برای{' '}
                    <span className="font-medium text-[#F8FAFC]">{values.focusPillar}</span> دریافت
                    شد و تیم استراتژی از طریق{' '}
                    <span dir="ltr" className="font-mono text-xs text-[#F8FAFC]">
                      {values.email}
                    </span>{' '}
                    ظرف یک روز کاری با شما تماس می‌گیرد.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setValues(INITIAL_VALUES);
                      setErrors({});
                      setTouched({});
                      setPreselectedNotice(null);
                      setSubmitted(false);
                    }}
                    className="btn-secondary-noora mt-6 inline-flex min-h-10 items-center px-5 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] cursor-pointer"
                  >
                    ارسال درخواست جدید
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Contextual stage pre-selection notice */}
                  {preselectedNotice && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.14] bg-white/[0.04] px-3.5 py-2.5 text-xs text-[#CBD5E1]">
                      <span>
                        ایستگاه انتخاب‌شده:{' '}
                        <strong className="font-semibold text-[#F8FAFC]">
                          {preselectedNotice}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setPreselectedNotice(null)}
                        aria-label="بستن اعلان مرحله انتخاب‌شده"
                        className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:text-[#F8FAFC] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#CBD5E1]"
                      >
                        نام و نام خانوادگی <span className="text-[#94A3B8]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        value={values.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        onBlur={() => handleFieldBlur('name')}
                        placeholder="مثال: سارا محمدی"
                        className="soft-dark-input mt-2 block w-full px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60"
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.name}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#CBD5E1]"
                      >
                        ایمیل کاری <span className="text-[#94A3B8]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        dir="ltr"
                        required
                        autoComplete="email"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        value={values.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        onBlur={() => handleFieldBlur('email')}
                        placeholder="name@company.com"
                        className="soft-dark-input mt-2 block w-full px-3.5 py-2.5 text-left text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60"
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300"
                        >
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-company"
                        className="block text-xs font-medium text-[#CBD5E1]"
                      >
                        نام سازمان یا برند
                      </label>
                      <input
                        id="contact-company"
                        name="company"
                        type="text"
                        autoComplete="organization"
                        value={values.company}
                        onChange={(e) => handleFieldChange('company', e.target.value)}
                        placeholder="نام شرکت یا محصول (اختیاری)"
                        className="soft-dark-input mt-2 block w-full px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-pillar"
                        className="block text-xs font-medium text-[#CBD5E1]"
                      >
                        ایستگاه اولویت فعلی
                      </label>
                      <div className="relative mt-2">
                        <select
                          id="contact-pillar"
                          name="focusPillar"
                          value={values.focusPillar}
                          onChange={(e) => handleFieldChange('focusPillar', e.target.value)}
                          className="soft-dark-input block w-full appearance-none py-2.5 pl-10 pr-3.5 text-sm text-[#F8FAFC]"
                        >
                          <option value="سیستم جامع و یکپارچه رشد">
                            سیستم جامع و یکپارچه رشد
                          </option>
                          {GROWTH_NODES.map((node) => (
                            <option
                              key={node.id}
                              value={`${node.stageNumber} / ${node.faName}`}
                            >
                              {node.stageNumber} / {node.faName}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#CBD5E1]"
                    >
                      شرح کوتاه پروژه یا چالش رشد <span className="text-[#94A3B8]">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      onBlur={() => handleFieldBlur('message')}
                      placeholder="اولویت‌های فعلی، گلوگاه‌های رشد یا بازهٔ زمانی مدنظر خود را بنویسید."
                      className="soft-dark-input mt-2 block w-full px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/60"
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                    <span className="text-xs text-[#94A3B8]">
                      گفت‌وگوی محرمانه · بررسی مستقیم توسط تیم استراتژی
                    </span>
                    <button
                      type="submit"
                      className="btn-primary-noora inline-flex min-h-11 items-center gap-2 px-6 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA] whitespace-nowrap cursor-pointer"
                    >
                      <span>رزرو جلسهٔ مشاوره</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
