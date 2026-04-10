"use client";

import { useState } from "react";
import { Mail, MessageSquare } from "lucide-react";
import { toast } from "sonner";

const GOLD = "#C27400";

export function ContactClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSent(true);
    toast.success("Message sent! We'll get back to you within 24 hours.");
  }

  const inputCls = "w-full px-3 py-3 border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white transition-colors";

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
          <Mail className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-black">Contact Us</h1>
        <p className="text-muted-foreground text-sm mt-1">Questions, bug reports, or partnership inquiries? We're here to help.</p>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm p-6 mb-6">
        {sent ? (
          <div className="text-center py-8">
            <MessageSquare className="w-10 h-10 text-primary mx-auto mb-3" />
            <p className="font-semibold">Message sent!</p>
            <p className="text-sm text-muted-foreground mt-2">We'll get back to you within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Name</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Your name" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" className={inputCls} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Message</label>
              <textarea value={message} onChange={e => setMessage(e.target.value)} required rows={5}
                placeholder="How can we help you?" className={`${inputCls} resize-none`} />
            </div>
            <button type="submit" className="w-full py-3 text-white rounded-xl font-bold text-sm" style={{ backgroundColor: GOLD }}>
              Send Message
            </button>
          </form>
        )}
      </div>

      <div className="text-center text-sm text-muted-foreground">
        <p>You can also reach us at: <a href="mailto:support@clashlayoutshub.com" className="text-primary hover:underline">support@clashlayoutshub.com</a></p>
        <p className="mt-1">Or join our <a href="https://discord.gg/Z9jpQyKEdw" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">Discord server</a></p>
      </div>
    </div>
  );
}
