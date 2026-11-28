import { motion, useInView, useMotionValue, animate } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const stats = [
  { value: 2_000_000, suffix: "M+", divisor: 1_000_000, label: "Videos Processed" },
  { value: 500_000, suffix: "K+", divisor: 1_000, label: "Students" },
  { value: 98, suffix: "%", divisor: 1, label: "Learning Satisfaction" },
  { value: 1_000_000, suffix: "M+", divisor: 1_000_000, label: "Flashcards Generated" },
];

function Counter({ target, divisor, suffix }: { target: number; divisor: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [display, setDisplay] = useState("0");
  const mv = useMotionValue(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(mv, target, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        const n = v / divisor;
        setDisplay(divisor === 1 ? `${Math.round(n)}` : n.toFixed(n >= 10 ? 0 : 1));
      },
    });
    return () => controls.stop();
  }, [inView, target, divisor, mv]);

  return <span ref={ref}>{display}{suffix}</span>;
}

export function Stats() {
  return (
    <section className="relative mx-auto max-w-7xl px-6 py-16">
      <div className="glass-strong grid grid-cols-2 gap-6 rounded-3xl p-8 shadow-soft sm:grid-cols-4 sm:p-10">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
            className="text-center"
          >
            <div className="text-4xl font-extrabold tracking-tight text-gradient sm:text-5xl">
              <Counter target={s.value} divisor={s.divisor} suffix={s.suffix} />
            </div>
            <div className="mt-2 text-sm text-muted-foreground">{s.label}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
