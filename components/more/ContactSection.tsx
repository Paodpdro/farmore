"use client";

import { useState, type FormEvent } from "react";
import { Section, Eyebrow, Heading, Button, Reveal } from "@/components/shell";

const roles = ["I'm a farm", "I'm an F&B buyer", "I'm a processor"] as const;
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
    <Section id="contact" tone="forest" aria-labelledby="contact-heading">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <Reveal>
            <Eyebrow tone="onDark">Get involved</Eyebrow>
          </Reveal>
          <Reveal delay={0.05} className="mt-5">
            <Heading id="contact-heading" tone="onDark" size="xl" text="Bring Farmore to your farm." emphasis="your farm." />
          </Reveal>
          <Reveal delay={0.1} className="mt-6">
            <p className="font-display text-2xl text-on-ink">
              …or join as a <em className="italic font-normal text-accent-soft">buyer.</em>
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="rounded-lg border border-forest-line bg-forest-card p-6 md:p-8">
            {done ? null : (
              <form onSubmit={onSubmit} noValidate className="space-y-6">
                <fieldset>
                  <legend className="mb-3 text-base font-medium text-on-ink">I am…</legend>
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
                        <span className="inline-flex h-11 items-center rounded-md border border-forest-line px-4 text-base text-on-ink transition-colors hover:border-primary-soft/60 peer-checked:border-primary-soft peer-checked:bg-primary-soft peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-soft">
                          {r}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="contact-email" className="mb-2 block text-base font-medium text-on-ink">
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
                <p id="contact-error" className="mt-4 text-base font-medium text-accent-soft">
                  {error}
                </p>
              ) : null}
              {done ? (
                <div>
                  <p className="font-display text-2xl text-on-ink">Thanks — we&rsquo;ll be in touch.</p>
                  <p className="mt-2 text-on-ink-muted">Noted: {done}.</p>
                </div>
              ) : null}
            </div>
            <p className="mt-6 text-sm text-on-ink-muted">Demo form — nothing is sent.</p>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
