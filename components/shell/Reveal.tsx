"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { motion as tokens } from "@/lib/tokens";
import { useMotionPaused } from "./MotionProvider";

const tags = {
  div: motion.div,
  li: motion.li,
  section: motion.section,
  article: motion.article,
  span: motion.span,
  p: motion.p,
  ul: motion.ul,
  ol: motion.ol,
  figure: motion.figure,
} as const;
export type RevealTag = keyof typeof tags;

const VIEWPORT = { once: true, margin: "0px 0px -8% 0px" } as const;

function itemVariants(paused: boolean, delay = 0): Variants {
  return {
    hidden: { opacity: 0, y: tokens.reveal.y },
    visible: {
      opacity: 1,
      y: 0,
      transition: paused ? { duration: 0 } : { duration: tokens.reveal.duration, ease: tokens.ease, delay },
    },
  };
}

export function Reveal({
  children,
  delay = 0,
  as = "div",
  className,
}: {
  children?: ReactNode;
  delay?: number;
  as?: RevealTag;
  className?: string;
}) {
  const paused = useMotionPaused();
  const Tag = tags[as];
  const mode = paused
    ? ({ initial: false, animate: "visible" } as const)
    : ({ initial: "hidden", whileInView: "visible", viewport: VIEWPORT } as const);
  return (
    <Tag className={className} variants={itemVariants(paused, delay)} {...mode}>
      {children}
    </Tag>
  );
}

export function RevealGroup({
  children,
  as = "div",
  className,
  delay = 0,
}: {
  children?: ReactNode;
  as?: RevealTag;
  className?: string;
  delay?: number;
}) {
  const paused = useMotionPaused();
  const Tag = tags[as];
  const variants: Variants = {
    hidden: {},
    visible: { transition: paused ? { duration: 0 } : { staggerChildren: tokens.reveal.stagger, delayChildren: delay } },
  };
  const mode = paused
    ? ({ initial: false, animate: "visible" } as const)
    : ({ initial: "hidden", whileInView: "visible", viewport: VIEWPORT } as const);
  return (
    <Tag className={className} variants={variants} {...mode}>
      {children}
    </Tag>
  );
}

export function RevealItem({
  children,
  as = "div",
  className,
}: {
  children?: ReactNode;
  as?: RevealTag;
  className?: string;
}) {
  const paused = useMotionPaused();
  const Tag = tags[as];
  return (
    <Tag className={className} variants={itemVariants(paused)}>
      {children}
    </Tag>
  );
}
