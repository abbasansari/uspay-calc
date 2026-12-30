"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Bug, Check, Copy, Lightbulb, Mail, MessageCircle, Phone, Send } from "lucide-react";
import Card from "@/components/ui/Card";

const EMAIL = "abbasaliabid777@gmail.com";
const PHONE = "+923334137679";
const PHONE_DISPLAY = "+92 333 4137679";
const WHATSAPP = "https://wa.me/923334137679";

const TOPICS = [
  "Report a Bug",
  "Tax Rate Update",
  "Request a Feature",
  "Partnership / Advertising",
  "Privacy Question",
  "General Inquiry",
] as const;
type Topic = (typeof TOPICS)[number];

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

interface FormState {
  name: string;
  email: string;
  topic: Topic;
  message: string;
}

const INITIAL: FormState = { name: "", email: "", topic: "General Inquiry", message: "" };

export default function ContactClient() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const set = (k: keyof FormState, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for non-secure contexts
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(key);
    setTimeout(() => setCopied(null), 1600);
  };

  const pickTopic = (topic: Topic) => {
    setForm((f) => ({ ...f, topic }));
    document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const validate = (): boolean => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = "Please enter your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email address";
    if (form.message.trim().length < 10) e.message = "Please write at least 10 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    const subject = encodeURIComponent(`[${form.topic}] USPayCalc — ${form.name}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nTopic: ${form.topic}\n\n${form.message}\n\n—\nSent via USPayCalc contact form`,
    );
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
    setForm(INITIAL);
  };

  const inputCls =
    "w-full rounded-lg border border-line bg-white px-3.5 py-3 text-base text-navy-900 shadow-sm transition-all duration-200 focus:border-indigo focus:outline-none focus:ring-2 focus:ring-indigo/30 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/30";

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6">
      <motion.div {...fadeUp} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }} className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-navy-900 sm:text-4xl">Contact us</h1>
        <p className="mt-4 text-base leading-relaxed text-navy-500">
          Found a wrong number? Have an idea for a new calculator? We read everything — pick a
          channel below or send the form and it lands straight in our inbox.
        </p>
      </motion.div>

      {/* Support cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <motion.button
          {...fadeUp}
          transition={{ duration: 0.35, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
          onClick={() => pickTopic("Report a Bug")}
          className="group rounded-2xl border border-hairline bg-card p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-600/50 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo dark:hover:shadow-none"
        >
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-100">
            <Bug className="h-5 w-5 text-amber-600" aria-hidden />
          </span>
          <h2 className="text-[15px] font-semibold text-navy-900">Report a Bug</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-navy-500">
            Calculation looks off, a chart is broken, or a link doesn't work — tell us what you
            entered and what you expected.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo">
            Start a bug report <ArrowSend />
          </span>
        </motion.button>

        <motion.button
          {...fadeUp}
          transition={{ duration: 0.35, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
          onClick={() => pickTopic("Request a Feature")}
          className="group rounded-2xl border border-hairline bg-card p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo dark:hover:shadow-none"
        >
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-50">
            <Lightbulb className="h-5 w-5 text-accent" aria-hidden />
          </span>
          <h2 className="text-[15px] font-semibold text-navy-900">Request a Feature</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-navy-500">
            New tax calculators, additional states, filing statuses, or export options — suggest
            what would make this more useful for you.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo">
            Suggest a feature <ArrowSend />
          </span>
        </motion.button>

        <motion.button
          {...fadeUp}
          transition={{ duration: 0.35, delay: 0.15, ease: [0.23, 1, 0.32, 1] }}
          onClick={() => pickTopic("General Inquiry")}
          className="group rounded-2xl border border-hairline bg-card p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo/50 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo dark:hover:shadow-none"
        >
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50">
            <Mail className="h-5 w-5 text-indigo" aria-hidden />
          </span>
          <h2 className="text-[15px] font-semibold text-navy-900">Other inquiries</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-navy-500">
            Tax-rate updates, partnership or advertising questions, and privacy concerns — pick
            the matching topic in the form.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo">
            Send a message <ArrowSend />
          </span>
        </motion.button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        {/* Direct contact */}
        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.12, ease: [0.23, 1, 0.32, 1] }} className="space-y-4">
          <Card title="Reach us directly">
            <ul className="space-y-3">
              <li className="flex items-center justify-between gap-3 rounded-xl border border-hairline px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Mail className="h-[18px] w-[18px] shrink-0 text-navy-400" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-navy-400">Email</p>
                    <a href={`mailto:${EMAIL}`} className="block truncate text-sm font-medium text-indigo hover:underline">
                      {EMAIL}
                    </a>
                  </div>
                </div>
                <CopyButton copied={copied === "email"} onClick={() => copy("email", EMAIL)} label="Copy email" />
              </li>
              <li className="flex items-center justify-between gap-3 rounded-xl border border-hairline px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Phone className="h-[18px] w-[18px] shrink-0 text-navy-400" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-navy-400">Phone / WhatsApp</p>
                    <a href={`tel:${PHONE}`} className="block truncate text-sm font-medium text-indigo hover:underline">
                      {PHONE_DISPLAY}
                    </a>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <CopyButton copied={copied === "phone"} onClick={() => copy("phone", PHONE)} label="Copy phone" />
                  <a
                    href={WHATSAPP}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat on WhatsApp"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline text-navy-500 transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden />
                  </a>
                </div>
              </li>
            </ul>
          </Card>
          <p className="px-1 text-xs leading-relaxed text-navy-400">
            We typically reply within 1–2 business days. For calculation questions, including your
            inputs and expected vs. actual results helps us debug fastest. For privacy questions,
            see our{" "}
            <Link href="/privacy" className="font-medium text-indigo underline-offset-2 hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </motion.div>

        {/* Form */}
        <motion.div {...fadeUp} transition={{ duration: 0.35, delay: 0.16, ease: [0.23, 1, 0.32, 1] }} id="contact-form" className="scroll-mt-24">
          <Card title="Send us a message" subtitle="Opens a pre-filled draft in your email client — no backend needed">
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-10 text-center"
                >
                  <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-50">
                    <Check className="h-7 w-7 text-accent" aria-hidden />
                  </span>
                  <h3 className="text-lg font-semibold text-navy-900">Draft opened</h3>
                  <p className="mt-1.5 max-w-xs text-sm text-navy-500">
                    Your email client should have a pre-filled message to{" "}
                    <span className="font-medium text-navy-700">{EMAIL}</span>. Hit send and we'll
                    get back to you soon.
                  </p>
                  <button
                    onClick={() => setSent(false)}
                    className="mt-5 rounded-full border border-hairline px-4 py-2 text-sm font-medium text-navy-700 transition-colors hover:bg-navy-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo dark:hover:bg-navy-100"
                  >
                    Send another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={submit}
                  noValidate
                  className="space-y-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="cf-name" className="mb-1.5 block text-sm font-medium text-navy-700">Name</label>
                      <input id="cf-name" type="text" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls} placeholder="Jane Doe" aria-invalid={!!errors.name} />
                      {errors.name && <p className="mt-1 text-xs text-coral">{errors.name}</p>}
                    </div>
                    <div>
                      <label htmlFor="cf-email" className="mb-1.5 block text-sm font-medium text-navy-700">Email</label>
                      <input id="cf-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls} placeholder="jane@example.com" aria-invalid={!!errors.email} />
                      {errors.email && <p className="mt-1 text-xs text-coral">{errors.email}</p>}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="cf-topic" className="mb-1.5 block text-sm font-medium text-navy-700">Topic</label>
                    <select id="cf-topic" value={form.topic} onChange={(e) => set("topic", e.target.value as Topic)} className={inputCls}>
                      {TOPICS.map((t) => (
                        <option key={t} value={t} className="bg-white text-navy-900 dark:bg-slate-900 dark:text-slate-100">{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cf-message" className="mb-1.5 block text-sm font-medium text-navy-700">Message</label>
                    <textarea
                      id="cf-message"
                      rows={5}
                      value={form.message}
                      onChange={(e) => set("message", e.target.value)}
                      className={`${inputCls} resize-y`}
                      placeholder="Describe the issue or idea — include calculator inputs if reporting a bug…"
                      aria-invalid={!!errors.message}
                    />
                    {errors.message && <p className="mt-1 text-xs text-coral">{errors.message}</p>}
                  </div>
                  <button
                    type="submit"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo text-sm font-semibold text-white transition-all duration-200 hover:bg-indigo-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2"
                  >
                    <Send className="h-4 w-4" aria-hidden />
                    Open email draft
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

function CopyButton({ copied, onClick, label }: { copied: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline text-navy-500 transition-all duration-200 hover:border-indigo/50 hover:text-indigo active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
    >
      {copied ? <Check className="h-4 w-4 text-accent" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
    </button>
  );
}

function ArrowSend() {
  return <Send className="h-3.5 w-3.5" aria-hidden />;
}
