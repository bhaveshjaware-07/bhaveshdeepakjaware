import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { ContactCardItem, portfolioData } from '@/data/portfolio';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  useFailSafeInView,
  VIEWPORT_ONCE,
} from '@/lib/motion';
import { MagneticWrapper } from './MotionPrimitives';
import { SectionHeading } from './SectionHeading';

interface ContactFooterProps {
  onOpenResume: () => void;
  onCopyEmail: () => void;
}

function ContactCard({ card, idx }: { card: ContactCardItem; idx: number }) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const { isVisible, markVisible } = useFailSafeInView(cardRef);

  const content = (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9186CE]">
          {card.label}
        </span>
        {card.href ? (
          <ArrowUpRight className="h-4 w-4 text-[#6E6A7D] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
        ) : (
          <MapPin className="h-4 w-4 text-[#6E6A7D]" />
        )}
      </div>
      <span className="mt-4 block break-words text-sm sm:text-base font-medium text-white">
        {card.value}
      </span>
    </div>
  );

  return (
    <motion.div
      ref={cardRef}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={isVisible ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      onViewportEnter={markVisible}
      transition={{
        duration: MOTION_DURATION.fast,
        delay: idx * MOTION_STAGGER,
        ease: MOTION_EASE,
      }}
    >
      {card.href ? (
        <a
          href={card.href}
          {...(card.isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className="group block h-full rounded-xl border border-white/12 bg-[#14121C] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9186CE]/65"
        >
          {content}
        </a>
      ) : (
        <div className="h-full rounded-xl border border-white/12 bg-[#14121C] p-6">
          {content}
        </div>
      )}
    </motion.div>
  );
}

export default function ContactFooter({ onOpenResume, onCopyEmail }: ContactFooterProps) {
  const prefersReducedMotion = useReducedMotion();
  const introRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const { isVisible: introVisible, markVisible: markIntroVisible } =
    useFailSafeInView(introRef);
  const { isVisible: formVisible, markVisible: markFormVisible } =
    useFailSafeInView(formRef);

  const formspreeId = (import.meta.env.VITE_FORMSPREE_ID || '').trim();
  const hasFormspree = Boolean(formspreeId);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [successMode, setSuccessMode] = useState<'formspree' | 'mailto'>('mailto');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [copiedEmailBtn, setCopiedEmailBtn] = useState(false);

  const handleCopyClick = () => {
    onCopyEmail();
    setCopiedEmailBtn(true);
    window.setTimeout(() => setCopiedEmailBtn(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitState === 'loading') return;
    setError(null);

    if (honeypot.trim().length > 0) {
      setSuccessMode(hasFormspree ? 'formspree' : 'mailto');
      setSubmitState('success');
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      setError('Please enter your name.');
      setSubmitState('error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      setSubmitState('error');
      return;
    }

    if (cleanMessage.length < 5) {
      setError('Please write a brief message.');
      setSubmitState('error');
      return;
    }

    if (hasFormspree) {
      setSubmitState('loading');
      try {
        const res = await fetch(`https://formspree.io/f/${formspreeId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: cleanName,
            email: cleanEmail,
            message: cleanMessage,
            _gotcha: honeypot,
          }),
        });

        if (!res.ok) {
          throw new Error(`Formspree responded with ${res.status}`);
        }

        setSuccessMode('formspree');
        setSubmitState('success');
        setName('');
        setEmail('');
        setMessage('');
      } catch {
        setError(
          `Could not send via Formspree right now. Please try "Email Directly" (${portfolioData.contact.emailAddress}).`
        );
        setSubmitState('error');
      }
      return;
    }

    const subject = encodeURIComponent(`Portfolio Inquiry from ${cleanName}`);
    const body = encodeURIComponent(
      `Name: ${cleanName}\nEmail: ${cleanEmail}\n\nMessage:\n${cleanMessage}`
    );

    setSubmitState('loading');
    window.setTimeout(() => {
      window.location.href = `mailto:${portfolioData.contact.emailAddress}?subject=${subject}&body=${body}`;
      setSuccessMode('mailto');
      setSubmitState('success');
    }, prefersReducedMotion ? 0 : 320);
  };

  return (
    <footer
      id="contact"
      className="relative border-t border-white/12 bg-[#0B0A10] pt-24 sm:pt-32 pb-12 px-5 sm:px-8 lg:px-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(145, 134, 206, 0.14) 0%, transparent 65%)',
        }}
      />

      <div className="relative mx-auto max-w-[1440px]">
        <SectionHeading
          outlined={portfolioData.contact.headingOutlined}
          solid={portfolioData.contact.headingSolid}
          size="huge"
        />

        {/* 4 Contact Cards */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {portfolioData.contact.cards.map((card, idx) => (
            <ContactCard key={card.id} card={card} idx={idx} />
          ))}
        </div>

        {/* Form + Resume Row */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <motion.div
            ref={introRef}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={introVisible ? { opacity: 1, y: 0 } : undefined}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            onViewportEnter={markIntroVisible}
            transition={{ duration: MOTION_DURATION.medium, ease: MOTION_EASE }}
            className="lg:col-span-5 space-y-6"
          >
            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              Send a message directly
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[#A6A2B5]">
              {hasFormspree
                ? 'Have an AI/ML, Data Science, or Software Development opportunity, internship, or collaboration in mind? Send a message directly below.'
                : 'Have an AI/ML, Data Science, or Software Development opportunity, internship, or collaboration in mind? Fill out the form to open a pre-addressed email directly in your mail client.'}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <MagneticWrapper>
                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0B0A10] hover:bg-[#9186CE] hover:text-white transition-colors duration-200 whitespace-nowrap cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  View Resume
                </button>
              </MagneticWrapper>

              <MagneticWrapper>
                <a
                  href={portfolioData.contact.resumeUrl}
                  download="Bhavesh_Jaware_Resume.pdf"
                  className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors duration-200 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Resume
                </a>
              </MagneticWrapper>

              <MagneticWrapper>
                <button
                  type="button"
                  onClick={handleCopyClick}
                  className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors duration-200 whitespace-nowrap cursor-pointer"
                >
                  {copiedEmailBtn ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy email
                    </>
                  )}
                </button>
              </MagneticWrapper>

              <MagneticWrapper>
                <a
                  href={`mailto:${portfolioData.contact.emailAddress}`}
                  className="inline-flex items-center gap-2 rounded-sm border border-white/25 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:border-[#9186CE] hover:text-[#9186CE] transition-colors duration-200 whitespace-nowrap"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email Directly
                </a>
              </MagneticWrapper>
            </div>
          </motion.div>

          <motion.form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={formVisible ? { opacity: 1, y: 0 } : undefined}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            onViewportEnter={markFormVisible}
            transition={{ duration: MOTION_DURATION.medium, delay: 0.08, ease: MOTION_EASE }}
            className="lg:col-span-7 rounded-xl border border-white/12 bg-[#14121C] p-6 sm:p-8 space-y-5"
          >
            {/* Hidden Honeypot Field */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="website-field">Leave this field empty</label>
              <input
                id="website-field"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A6A2B5]"
                >
                  Name
                </label>
                <div className="relative mt-2">
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    disabled={submitState === 'loading'}
                    value={name}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField((prev) => (prev === 'name' ? null : prev))}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (submitState !== 'idle') setSubmitState('idle');
                    }}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-white/12 bg-[#0B0A10] px-4 py-3 text-sm text-white placeholder:text-[#6E6A7D] focus:border-[#9186CE]/60 focus:outline-none disabled:opacity-60"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={false}
                    animate={{ scaleX: focusedField === 'name' ? 1 : 0 }}
                    transition={{ duration: 0.25, ease: MOTION_EASE }}
                    style={{ transformOrigin: '0% 50%' }}
                    className="pointer-events-none absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#9186CE]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A6A2B5]"
                >
                  Email
                </label>
                <div className="relative mt-2">
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    disabled={submitState === 'loading'}
                    value={email}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField((prev) => (prev === 'email' ? null : prev))}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (submitState !== 'idle') setSubmitState('idle');
                    }}
                    placeholder="you@company.com"
                    className="w-full rounded-lg border border-white/12 bg-[#0B0A10] px-4 py-3 text-sm text-white placeholder:text-[#6E6A7D] focus:border-[#9186CE]/60 focus:outline-none disabled:opacity-60"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={false}
                    animate={{ scaleX: focusedField === 'email' ? 1 : 0 }}
                    transition={{ duration: 0.25, ease: MOTION_EASE }}
                    style={{ transformOrigin: '0% 50%' }}
                    className="pointer-events-none absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#9186CE]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A6A2B5]"
              >
                Message
              </label>
              <div className="relative mt-2">
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  disabled={submitState === 'loading'}
                  value={message}
                  onFocus={() => setFocusedField('message')}
                  onBlur={() => setFocusedField((prev) => (prev === 'message' ? null : prev))}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (submitState !== 'idle') setSubmitState('idle');
                  }}
                  placeholder="Tell me about the role or project..."
                  className="w-full resize-y rounded-lg border border-white/12 bg-[#0B0A10] px-4 py-3 text-sm text-white placeholder:text-[#6E6A7D] focus:border-[#9186CE]/60 focus:outline-none disabled:opacity-60"
                />
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{ scaleX: focusedField === 'message' ? 1 : 0 }}
                  transition={{ duration: 0.25, ease: MOTION_EASE }}
                  style={{ transformOrigin: '0% 50%' }}
                  className="pointer-events-none absolute inset-x-2 bottom-[6px] h-[2px] rounded-full bg-[#9186CE]"
                />
              </div>
            </div>

            {error && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            {submitState === 'success' && !error && (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
                role="status"
                className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {successMode === 'formspree'
                    ? 'Message sent successfully. Thank you for reaching out!'
                    : `Email client opened with your message pre-filled. You can also reach me at ${portfolioData.contact.emailAddress}.`}
                </span>
              </motion.div>
            )}

            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={submitState === 'loading'}
                className={`inline-flex items-center gap-2 rounded-sm px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors duration-200 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed ${
                  submitState === 'success'
                    ? 'bg-emerald-400 text-[#0B0A10]'
                    : 'bg-white text-[#0B0A10] hover:bg-[#9186CE] hover:text-white'
                }`}
              >
                {submitState === 'loading' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {hasFormspree ? 'Sending...' : 'Opening Draft...'}
                  </>
                ) : submitState === 'success' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    {successMode === 'formspree' ? 'Message Sent' : 'Draft Opened'}
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    {hasFormspree ? 'Send Message' : 'Open Email Draft'}
                  </>
                )}
              </button>
            </div>
          </motion.form>
        </div>

        {/* Footer Bottom with Subtle Looping Shine on BJ. and Last Updated */}
        <div className="mt-20 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/12 pt-8">
          <div className="flex items-center gap-4">
            <span className="relative inline-block overflow-hidden font-display text-lg font-extrabold tracking-tight text-white">
              <span className="relative z-10">{portfolioData.brand.logo}</span>
              {!prefersReducedMotion && (
                <span
                  aria-hidden="true"
                  className="logo-shine-sweep pointer-events-none absolute inset-y-0 left-0 z-20 w-8 bg-gradient-to-r from-transparent via-[#9186CE]/65 to-transparent"
                />
              )}
            </span>
            <span className="text-xs text-[#A6A2B5]">
              Last updated: {portfolioData.brand.lastUpdated}
            </span>
          </div>

          <p className="text-xs uppercase tracking-[0.2em] text-[#A6A2B5]">
            {portfolioData.brand.logo} © {portfolioData.brand.copyrightYear} {portfolioData.brand.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
