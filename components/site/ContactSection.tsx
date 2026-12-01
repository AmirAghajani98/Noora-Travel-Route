'use client';

import { ArrowLeft, Briefcase, CheckCircle2, Workflow } from 'lucide-react';
import { useState } from 'react';
import { GROWTH_NODES } from '@/components/growth-network/config/growth-nodes';

interface FormValues {
  name: string;
  email: string;
  company: string;
  focusPillar: string;
  message: string;
}

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  company: '',
  focusPillar: 'سیستم جامع و یکپارچه رشد',
  message: '',
};

export default function ContactSection() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = values.name.trim();
    const trimmedEmail = values.email.trim();
    const trimmedMessage = values.message.trim();

    if (!trimmedName) {
      setError('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('لطفاً یک نشانی ایمیل معتبر وارد کنید.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setError('لطفاً شرح کوتاهی از اهداف رشد و نیاز فعلی کسب‌وکار خود بنویسید.');
      return;
    }

    setError(null);
    setSubmitted(true);
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden bg-[#070B18] py-22 sm:py-30"
    >
      {/* Luminous soft gradient top separator */}
      <div className="soft-section-divider absolute inset-x-0 top-0" aria-hidden="true" />

      {/* Subtle ambient glow matching the summit cyan & violet journey palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[440px]"
        style={{
          background:
            'radial-gradient(ellipse 62% 55% at 50% 0%, rgba(34, 211, 238, 0.065) 0%, rgba(139, 92, 246, 0.045) 48%, rgba(7, 11, 24, 0) 100%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="soft-dark-pill inline-flex items-center border-[#22D3EE]/35 px-3.5 py-1.5 text-xs font-medium text-[#67E8F9]">
              همکاری با نوراتیم
            </p>
            <h2
              id="contact-heading"
              className="mt-4 font-display text-3xl font-semibold leading-snug tracking-tight text-[#F8FAFC] sm:text-4xl [text-wrap:balance]"
            >
              مرحلهٔ بعدی مسیر رشد خود را مهندسی کنید.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#A8B3C7] sm:text-base">
              نقطهٔ فعلی سازمان خود را با ما در میان بگذارید؛ چه در مرحلهٔ پایه‌گذاری ساختار باشید،
              چه به دنبال افزایش نرخ تبدیل یا یکپارچه‌سازی داده‌ها و مقیاس‌پذیری.
            </p>

            <dl className="mt-8 space-y-3.5 text-sm">
              <div className="soft-dark-subcard flex items-start gap-3.5 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/14 text-[#C4B5FD]">
                  <Briefcase className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-semibold text-[#F8FAFC]">حوزه‌های تخصصی</dt>
                  <dd className="mt-1 text-xs leading-6 text-[#A8B3C7]">
                    توسعه کسب‌وکار · جایگاه‌یابی برند · سیستم‌های رشد دیجیتال
                  </dd>
                </div>
              </div>

              <div className="soft-dark-subcard flex items-start gap-3.5 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/14 text-[#67E8F9]">
                  <Workflow className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-xs font-semibold text-[#F8FAFC]">مدل همکاری</dt>
                  <dd className="mt-1 text-xs leading-6 text-[#A8B3C7]">
                    ارزیابی ساختار · طراحی معماری یکپارچه · بهینه‌سازی مستمر
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <div className="soft-dark-panel p-6 sm:p-9">
              {submitted ? (
                <div className="py-8" role="status" aria-live="polite">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#22D3EE]/40 bg-[#22D3EE]/14 text-[#22D3EE] shadow-[0_0_24px_-6px_rgba(34,211,238,0.45)]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-semibold text-[#F8FAFC]">
                    درخواست شما ثبت شد.
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-7 text-[#A8B3C7]">
                    سپاس از شما، {values.name}. تیم استراتژی نوراتیم درخواست شما با محوریت{' '}
                    <span className="font-medium text-[#F8FAFC]">{values.focusPillar}</span> را
                    بررسی کرده و از طریق{' '}
                    <span dir="ltr" className="font-mono text-xs text-[#F8FAFC]">
                      {values.email}
                    </span>{' '}
                    با شما تماس می‌گیرد.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setValues(INITIAL_VALUES);
                      setSubmitted(false);
                    }}
                    className="soft-dark-pill mt-6 inline-flex min-h-10 items-center px-5 py-2 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC] cursor-pointer"
                  >
                    ارسال درخواست جدید
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#CBD5E1]"
                      >
                        نام و نام خانوادگی
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        value={values.name}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, name: e.target.value }))
                        }
                        placeholder="نام شما"
                        className="soft-dark-input mt-2 block w-full px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#CBD5E1]"
                      >
                        ایمیل کاری
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        dir="ltr"
                        required
                        autoComplete="email"
                        value={values.email}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, email: e.target.value }))
                        }
                        placeholder="name@company.com"
                        className="soft-dark-input mt-2 block w-full px-4 py-3 text-left text-sm text-[#F8FAFC] placeholder:text-[#64748B]"
                      />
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
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, company: e.target.value }))
                        }
                        placeholder="نام شرکت یا محصول"
                        className="soft-dark-input mt-2 block w-full px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-pillar"
                        className="block text-xs font-medium text-[#CBD5E1]"
                      >
                        ایستگاه اولویت فعلی
                      </label>
                      <select
                        id="contact-pillar"
                        name="focusPillar"
                        value={values.focusPillar}
                        onChange={(e) =>
                          setValues((prev) => ({ ...prev, focusPillar: e.target.value }))
                        }
                        className="soft-dark-input mt-2 block w-full px-4 py-3 text-sm text-[#F8FAFC]"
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
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#CBD5E1]"
                    >
                      شرح کوتاه پروژه یا چالش رشد
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      value={values.message}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, message: e.target.value }))
                      }
                      placeholder="اولویت‌های فعلی، گلوگاه‌های رشد یا بازهٔ زمانی مدنظر خود را بنویسید."
                      className="soft-dark-input mt-2 block w-full px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#64748B]"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-2xl border border-rose-400/35 bg-rose-500/12 px-4 py-2.5 text-xs font-medium text-rose-300 shadow-[0_0_18px_-8px_rgba(244,63,94,0.45)]"
                    >
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-[#64748B]">
                      گفت‌وگوی محرمانه · بررسی مستقیم توسط تیم استراتژی
                    </span>
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#A78BFA]/50 bg-gradient-to-l from-[#7C3AED] to-[#4F46E5] px-6 py-2.5 text-sm font-medium text-[#F8FAFC] shadow-[0_12px_28px_-10px_rgba(124,58,237,0.7),0_0_22px_-6px_rgba(139,92,246,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all hover:border-[#C4B5FD]/70 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap cursor-pointer"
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
