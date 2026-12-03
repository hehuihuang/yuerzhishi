"use client";

import { useRef, useState } from "react";
import { uiStringsFor } from "@/lib/ui-strings";

type Status = "idle" | "sending" | "ok" | "error";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The contact form: one message, one reply address, one status line. */
export function ContactForm({ language }: { language: string }) {
  const t = uiStringsFor(language);
  const [status, setStatus] = useState<Status>("idle");
  const [note, setNote] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!email) {
      setStatus("error");
      setNote(t.contactRequired);
      emailRef.current?.focus();
      return;
    }
    if (!EMAIL.test(email)) {
      setStatus("error");
      setNote(t.contactEmailInvalid);
      emailRef.current?.focus();
      return;
    }
    if (!message) {
      setStatus("error");
      setNote(t.contactRequired);
      messageRef.current?.focus();
      return;
    }
    setStatus("sending");
    setNote(t.contactSending);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setStatus("ok");
      setNote(t.contactOk);
      form.reset();
    } catch {
      setStatus("error");
      setNote(t.contactError);
    }
  }

  return (
    <form className="contact-form" data-shipsite-contact onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="contact-email">{t.contactEmail}</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t.contactEmailPlaceholder}
          ref={emailRef}
          required
        />
      </div>
      <div className="field">
        <label htmlFor="contact-message">{t.contactMessage}</label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          placeholder={t.contactMessagePlaceholder}
          ref={messageRef}
          required
        />
      </div>
      <button className="btn btn-primary" type="submit" aria-busy={status === "sending"}>
        {status === "sending" ? t.contactSending : t.contactSubmit}
      </button>
      <p className="status-line" data-shipsite-status role="status" aria-live="polite">
        {note}
      </p>
    </form>
  );
}
