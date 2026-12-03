'use client';

import React, { useState, useRef } from 'react';
import { SectionHeading } from '../ui/SectionHeading';
import { Send, CheckCircle } from 'lucide-react';
import { IosSpinner } from '../ui/IosSpinner';

export const ContactSection = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRef.current) return;

    setLoading(true);
    setError('');

    const formData = new FormData(formRef.current);
    const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";

    try {
      const response = await fetch(`${apiBase}/api/public/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("user_name"),
          email: formData.get("user_email"),
          message: formData.get("message"),
        }),
      });

      if (!response.ok) {
        throw new Error(`Contact request failed with status ${response.status}.`);
      }

      setSubmitted(true);
    } catch (error) {
      console.error("Unable to submit contact message.", error);
      setError('Failed to send message. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-20 w-full max-w-6xl mx-auto px-6 border-t border-slate-800/50">
      <SectionHeading
        title="Get In Touch"
        subtitle="Have a project requirement, collaboration idea, or question? Send a message."
      />

      <div className="max-w-xl mx-auto p-8 rounded-xl border border-slate-800 bg-slate-900/40">
        {submitted ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-100">Message Sent!</h3>
            <p className="text-sm text-slate-400 mt-2">
              Thank you for reaching out. I will respond to your message as soon as possible.
            </p>
          </div>
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Name</label>
              <input
                type="text"
                name="user_name"
                required
                placeholder="John Doe"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Email</label>
              <input
                type="email"
                name="user_email"
                required
                placeholder="john@example.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Message</label>
              <textarea
                rows={4}
                name="message"
                required
                placeholder="Tell me about your project details..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-500 resize-none"
              />
            </div>

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-cyan-500 text-slate-950 font-bold rounded-lg text-sm flex items-center justify-center gap-2 hover:bg-cyan-400 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <IosSpinner label="Sending message" className="size-4 text-slate-950" /> Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Send Message
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};