"use client";

import { useState, type FormEvent } from "react";
import { Section, Eyebrow, Heading, Button, Reveal } from "@/components/shell";

const roles = ["I'm a farm", "I'm a kitchen", "I'm a food bank"] as const;
type Role = (typeof roles)[number];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection() {
  const [role, setRole] = useState<Role>(roles[0]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<Role | null>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setDone(role);
  }

  return (
    <Section id="contact" tone="sage" aria-labelledby="contact-heading">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <Reveal>
            <Eyebrow>Get involved</Eyebrow>
          </Reveal>
          <Reveal delay={0.05} className="mt-5">
            <Heading id="contact-heading" size="xl" text="Bring Farmore to your farm." emphasis="your farm." />
          </Reveal>
          <Reveal delay={0.1} className="mt-6">
            <p className="font-display text-2xl text-ink">
              …or join as a <em className="italic font-normal text-primary-deep">kitchen.</em>
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="rounded-lg border border-line bg-white/70 p-6 md:p-8">
            {done ? null : (
              <form onSubmit={onSubmit} noValidate className="space-y-6">
                <fieldset>
                  <legend className="mb-3 text-sm font-medium text-ink">I am…</legend>
                  <div className="flex flex-wrap gap-2">
                    {roles.map((r) => (
                      <label key={r} className="cursor-pointer">
                        <input
                          type="radio"
                          name="role"
                          value={r}
                          checked={role === r}
                          onChange={() => setRole(r)}
                          className="peer sr-only"
                        />
                        <span className="inline-flex h-11 items-center rounded-full border border-ink/40 px-4 text-sm text-ink transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary">
                          {r}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-ink">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "contact-error" : undefined}
                    className="h-12 w-full rounded-md border border-ink/40 bg-white px-4 text-ink placeholder:text-ink-muted"
                    placeholder="you@example.com"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  Get in touch
                </Button>
              </form>
            )}
            <div role="status" aria-live="polite">
              {error ? (
                <p id="contact-error" className="mt-4 text-sm font-medium text-alert">
                  {error}
                </p>
              ) : null}
              {done ? (
                <div>
                  <p className="font-display text-2xl text-ink">Thanks — we&rsquo;ll be in touch.</p>
                  <p className="mt-2 text-ink-muted">Noted: {done}.</p>
                </div>
              ) : null}
            </div>
            <p className="mt-6 text-sm text-ink-muted">Demo form — nothing is sent.</p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
