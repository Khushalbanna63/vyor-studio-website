import React from "react";
import { motion, type Variants } from "framer-motion";

interface BlurTextProps {
  text: string;
  className?: string;
  justify?: "center" | "start" | "end";
  delayOffset?: number;
  /** Render as the page's main heading for SEO and screen readers */
  as?: "div" | "h1" | "h2";
}

const smoothEase = [0.16, 1, 0.3, 1] as const;

export const BlurText: React.FC<BlurTextProps> = ({
  text,
  className = "",
  justify = "center",
  delayOffset = 0.05,
  as = "div",
}) => {
  const MotionTag = as === "h1" ? motion.h1 : as === "h2" ? motion.h2 : motion.div;
  const words = text.split(" ");

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.035,
        delayChildren: delayOffset,
      },
    },
  };

  const wordVariants: Variants = {
    // Opacity + transform only (GPU composited). Animating filter: blur() per word
    // forced a repaint every frame and made the hero stutter on phones.
    hidden: {
      opacity: 0,
      y: 18,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.55,
        ease: smoothEase,
      },
    },
  };

  const justifyClass =
    justify === "start"
      ? "justify-start"
      : justify === "end"
      ? "justify-end"
      : "justify-center";

  return (
    <MotionTag
      aria-label={as === "div" ? undefined : text}
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      className={`flex flex-wrap ${justifyClass} ${className}`}
      style={{ rowGap: "0.08em" }}
    >
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <motion.span variants={wordVariants} className="inline-block" style={{ marginRight: "0.26em" }}>
            {word}
          </motion.span>
          {/* Real space so Google and copy-paste read "Your brand", not "Yourbrand" (flex ignores it for layout) */}
          {idx < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </MotionTag>
  );
};
