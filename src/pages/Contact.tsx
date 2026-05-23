import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, Loader2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { PageShell } from '../components/PageShell';
import { useSubmitContact } from '../hooks/useContact';
import { useToast } from '../hooks/useToast';

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const submitContact = useSubmitContact();
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    try {
      const res = await submitContact.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim() || undefined,
        message: message.trim(),
      });
      showToast(res.message || 'Message sent successfully!', 'success');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not send message. Please try again.';
      showToast(msg, 'error');
    }
  };

  return (
    <PageShell>
      <PageHeader
        eyebrow="Get in Touch"
        title="Contact Us"
        subtitle="Questions about orders, sizing, or wholesale? We are here to help."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
          {[
            { icon: Mail, label: 'Email', value: 'support@superiortrends.com' },
            { icon: Phone, label: 'Phone', value: '+91 98765 43210' },
            { icon: MapPin, label: 'Studio', value: 'Mumbai, Maharashtra, India' },
            { icon: Clock, label: 'Hours', value: 'Mon–Sat, 10am – 7pm IST' },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="flex gap-4 bg-white border border-brand-border/25 rounded-2xl p-4 items-start"
            >
              <div className="w-10 h-10 shrink-0 rounded-xl bg-[#8b1a2a]/10 text-[#8b1a2a] flex items-center justify-center">
                <Icon size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#d4af37]">{label}</p>
                <p className="text-sm text-brand-charcoal mt-0.5 break-words">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white border border-brand-border/25 rounded-2xl p-5 sm:p-6 md:p-8 space-y-5"
        >
          <h2 className="font-display text-base sm:text-lg font-extrabold uppercase tracking-tight text-brand-charcoal">
            Send a Message
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                placeholder="you@email.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
              placeholder="Order, sizing, wholesale…"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Message</label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a] resize-y min-h-[120px]"
              placeholder="How can we help?"
            />
          </div>

          <button
            type="submit"
            disabled={submitContact.isPending}
            className="inline-flex items-center gap-2 bg-[#8b1a2a] text-white px-7 py-3 text-[10px] font-bold uppercase tracking-widest rounded-full hover:bg-[#6b1420] transition-colors disabled:opacity-60"
          >
            {submitContact.isPending ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Sending…
              </>
            ) : (
              <>
                <Send size={14} />
                Send Message
              </>
            )}
          </button>
        </form>
      </div>
    </PageShell>
  );
};
