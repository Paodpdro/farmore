"use client";

import { useId, useState, type FormEvent } from "react";
import Image from "next/image";
import { Section, Kicker, Heading, Button, Reveal } from "@/components/shell";
import { Timeline } from "./Timeline";
import { CONTACT_EMAIL, nextSteps, roles, wantToTalkTo } from "./contact";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection() {
  const uid = useId();
  const [role, setRole] = useState(roles[0].value);
  const [org, setOrg] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Enter an email address like name@example.com");
      return;
    }
    setError("");
    if (CONTACT_EMAIL) {
      const roleLabel = roles.find((r) => r.value === role)?.label ?? role;
      const body = `Who: ${roleLabel}\nName or organisation: ${org}\nReply to: ${email}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Farmore pilot")}&body=${encodeURIComponent(body)}`;
    }
    setDone(true);
  }

  return (
    <Section id="contact" tone="dark" aria-labelledby="contact-heading">
      <div className="relative">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div>
            <Reveal>
              <Image src="/brand/farmore-wordmark-mono-white.svg" alt="Farmore" width={200} height={85} className="h-auto w-[200px]" />
            </Reveal>
            <Reveal delay={0.05} className="mt-10">
              <Kicker>What&rsquo;s next</Kicker>
              <Heading id="contact-heading" size="h1" text="Join the Al Khor pilot" className="mt-3 max-w-[20ch]" />
            </Reveal>

            <Reveal delay={0.1} className="mt-8">
              <Timeline items={nextSteps} label="What is next" />
            </Reveal>

            <Reveal delay={0.15} className="mt-10">
              <h3 className="text-lg font-semibold leading-6 text-ink">Who we want to talk to</h3>
              <ul className="mt-3 grid list-none gap-2 p-0 text-[15px] leading-6 text-ink-secondary">
                {wantToTalkTo.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="rounded-xl border border-line bg-surface-100 p-6 md:p-8">
              {done ? (
                <div role="status" aria-live="polite">
                  <p className="text-xl font-medium leading-7 text-ink">Thanks, we have your details</p>
                  <p className="mt-2 text-[15px] leading-6 text-ink-secondary">
                    {CONTACT_EMAIL ? "Your email app should open with a draft to send." : "This page does not send messages yet, so nothing has left your browser."}
                  </p>
                  <Button className="mt-5" onClick={() => setDone(false)}>
                    Edit details
                  </Button>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate className="grid gap-5">
                  <div className="fm-field max-w-none">
                    <label htmlFor={`${uid}-role`}>I am a</label>
                    <select id={`${uid}-role`} className="fm-input" value={role} onChange={(e) => setRole(e.target.value)}>
                      {roles.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="fm-field max-w-none">
                    <label htmlFor={`${uid}-org`}>Name or organisation</label>
                    <input id={`${uid}-org`} className="fm-input" autoComplete="organization" value={org} onChange={(e) => setOrg(e.target.value)} />
                  </div>
                  <div className="fm-field max-w-none">
                    <label htmlFor={`${uid}-email`}>Email</label>
                    <input
                      id={`${uid}-email`}
                      type="email"
                      className="fm-input"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? `${uid}-err` : undefined}
                    />
                    {error ? (
                      <p id={`${uid}-err`} role="alert" className="text-sm text-danger">
                        {error}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
                      Talk to us
                    </Button>
                  </div>
                  {CONTACT_EMAIL ? null : <p className="fm-caption">Demo form: nothing is sent yet</p>}
                </form>
              )}
            </div>
          </Reveal>
        </div>

        <Image
          src="/brand/farmore-field-stripes.svg"
          alt=""
          width={400}
          height={160}
          aria-hidden="true"
          className="pointer-events-none mt-16 h-auto w-full max-w-[400px] md:ml-auto"
        />
      </div>
    </Section>
  );
}
