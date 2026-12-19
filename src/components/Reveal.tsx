import React from "react";
import { motion, type MotionProps } from "framer-motion";

interface RevealProps extends MotionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  /** Kept for API compatibility. Blur is no longer animated (filter repaints caused scroll jank). */
  blur?: string;
  style?: React.CSSProperties;
}

// Fluid deceleration curve (snappy start, silky landing)
const smoothEase = [0.16, 1, 0.3, 1] as const;

/**
 * Fades + lifts content in when it scrolls into view.
 * Only opacity and transform are animated, so the browser can run it on the GPU
 * compositor without repainting. That keeps scrolling at 60fps on phones.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = "",
  delay = 0,
  duration = 0.5,
  y = 16,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  blur: _blur,
  style,
  ...props
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -40px 0px" }}
      transition={{ duration, ease: smoothEase, delay }}
      className={className}
      style={style}
      {...props}
    >
      {children}
    </motion.div>
  );
};
