'use client';

import { ArrowLeft, CheckCircle2 } from 'lucide-react';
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
      className="border-t border-[#1E293B]/80 bg-[#070B18] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#22D3EE]">
              همکاری با نوراتیم
            </p>
            <h2
              id="contact-heading"
              className="mt-3 font-display text-3xl font-semibold leading-snug tracking-tight text-[#F8FAFC] sm:text-4xl [text-wrap:balance]"
            >
              مرحلهٔ بعدی مسیر رشد خود را مهندسی کنید.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#A8B3C7] sm:text-base">
              نقطهٔ فعلی سازمان خود را با ما در میان بگذارید؛ چه در مرحلهٔ پایه‌گذاری ساختار باشید،
              چه به دنبال افزایش نرخ تبدیل یا یکپارچه‌سازی داده‌ها و مقیاس‌پذیری.
            </p>

            <dl className="mt-8 space-y-4 border-t border-[#1E293B] pt-6 text-sm">
              <div>
                <dt className="text-xs font-medium text-[#64748B]">حوزه‌های تخصصی</dt>
                <dd className="mt-1 text-[#A8B3C7]">
                  توسعه کسب‌وکار · جایگاه‌یابی برند · سیستم‌های رشد دیجیتال
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[#64748B]">مدل همکاری</dt>
                <dd className="mt-1 text-[#A8B3C7]">
                  ارزیابی ساختار · طراحی معماری یکپارچه · بهینه‌سازی مستمر
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#1E293B] bg-[#0B1024] p-6 sm:p-8">
              {submitted ? (
                <div className="py-8" role="status" aria-live="polite">
                  <CheckCircle2 className="h-8 w-8 text-[#22D3EE]" aria-hidden="true" />
                  <h3 className="mt-4 font-display text-xl font-semibold text-[#F8FAFC]">
                    درخواست شما ثبت شد.
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-7 text-[#A8B3C7]">
                    سپاس از شما، {values.name}. تیم استراتژی نوراتیم درخواست شما با محوریت{' '}
                    <span className="text-[#F8FAFC]">{values.focusPillar}</span> را بررسی کرده و
                    از طریق{' '}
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
                    className="mt-6 inline-flex min-h-10 items-center rounded-lg border border-[#1E293B] bg-[#070B18] px-4 py-2 text-xs font-medium text-[#A8B3C7] transition-colors hover:border-[#3B82F6]/50 hover:text-[#F8FAFC] cursor-pointer"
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
                        className="block text-xs font-medium text-[#A8B3C7]"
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
                        className="mt-2 block w-full rounded-lg border border-[#1E293B] bg-[#070B18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#A8B3C7]"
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
                        className="mt-2 block w-full rounded-lg border border-[#1E293B] bg-[#070B18] px-3.5 py-2.5 text-left text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-company"
                        className="block text-xs font-medium text-[#A8B3C7]"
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
                        className="mt-2 block w-full rounded-lg border border-[#1E293B] bg-[#070B18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-pillar"
                        className="block text-xs font-medium text-[#A8B3C7]"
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
                        className="mt-2 block w-full rounded-lg border border-[#1E293B] bg-[#070B18] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#3B82F6] focus:outline-none"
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
                      className="block text-xs font-medium text-[#A8B3C7]"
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
                      className="mt-2 block w-full rounded-lg border border-[#1E293B] bg-[#070B18] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#F87171]">
                      {error}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-[#64748B]">
                      گفت‌وگوی محرمانه · بررسی مستقیم توسط تیم استراتژی
                    </span>
                    <button
                      type="submit"
                      className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#8B5CF6] px-5 py-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-[#7C3AED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22D3EE] whitespace-nowrap cursor-pointer"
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
