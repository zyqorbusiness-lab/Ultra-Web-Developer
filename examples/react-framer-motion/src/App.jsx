import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/*
 * Three owner-taste patterns in framer-motion.
 * Animation notes per demo: what moves / how / trigger.
 */

/* ------------------------------------------------------------------ */
/* 1. Colourway morph                                                  */
/* What: hero panel colour + product card. How: spring on background,  */
/* layoutId pill indicator slides between buttons. Trigger: click.     */
/* ------------------------------------------------------------------ */

const COLOURWAYS = [
  { id: "lagoon", label: "Lagoon", bg: "#0e7c86", ink: "#ffffff" },
  { id: "ember", label: "Ember", bg: "#c8501e", ink: "#ffffff" },
  { id: "ink", label: "Ink", bg: "#1b2432", ink: "#ffffff" },
];

function ColourwayMorph() {
  const [active, setActive] = useState(COLOURWAYS[0]);
  const reduce = useReducedMotion();

  return (
    <section className="demo">
      <h2>Colourway morph</h2>
      <motion.div
        className="morph-panel"
        animate={{ backgroundColor: active.bg, color: active.ink }}
        transition={
          reduce
            ? { duration: 0 }
            : { type: "spring", stiffness: 120, damping: 22 }
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={active.id}
            className="morph-word"
            initial={{ opacity: 0, y: reduce ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -14 }}
            transition={{ duration: reduce ? 0 : 0.28 }}
          >
            {active.label}
          </motion.p>
        </AnimatePresence>
        <div className="pill-row" role="tablist" aria-label="Colourway">
          {COLOURWAYS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={c.id === active.id}
              className="pill"
              onClick={() => setActive(c)}
            >
              {c.id === active.id && (
                <motion.span
                  layoutId="pill-active"
                  className="pill-bg"
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                />
              )}
              <span className="pill-label">{c.label}</span>
            </button>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Travelling product                                               */
/* What: product card travels left→right and turns 180°. How: scroll   */
/* progress → transform, smoothed by a spring. Trigger: scroll.        */
/* ------------------------------------------------------------------ */

function TravellingProduct() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const progress = reduce ? scrollYProgress : smooth;
  const x = useTransform(progress, [0, 1], ["4%", "72%"]);
  const rotate = useTransform(progress, [0, 1], [0, 180]);
  const scale = useTransform(progress, [0, 0.5, 1], [0.92, 1.05, 0.92]);

  return (
    <section className="demo">
      <h2>Travelling product</h2>
      <div className="travel-track" ref={ref}>
        <motion.div className="travel-card" style={{ x, rotate, scale }}>
          Product
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Orbit fan                                                        */
/* What: fan of cards spreads on drag/hover. How: one motion value     */
/* drives per-card rotation; gestures use press springs.               */
/* Trigger: drag, hover, tap.                                          */
/* ------------------------------------------------------------------ */

const FAN_CARDS = ["One", "Two", "Three", "Four", "Five"];

function FanCard({ label, index, spread }) {
  const mid = (FAN_CARDS.length - 1) / 2;
  const rotate = useTransform(spread, (v) => (index - mid) * 9 * v);
  const y = useTransform(spread, (v) => Math.abs(index - mid) * 10 * v);
  return (
    <motion.div
      className="fan-card"
      style={{ rotate, y, zIndex: index }}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      {label}
    </motion.div>
  );
}

function OrbitFan() {
  const spread = useMotionValue(0.35);
  const reduce = useReducedMotion();
  return (
    <section className="demo">
      <h2>Orbit fan</h2>
      <motion.div
        className="fan-row"
        drag={reduce ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.6}
        onDrag={(_, info) =>
          spread.set(Math.min(1.4, Math.max(0.2, 0.35 + info.offset.x / 160)))
        }
        onDragEnd={() => spread.set(0.35)}
        aria-label="Drag sideways to spread the fan"
      >
        {FAN_CARDS.map((label, i) => (
          <FanCard key={label} label={label} index={i} spread={spread} />
        ))}
      </motion.div>
      <p className="hint">Drag sideways to spread the fan.</p>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <header className="page-head">
        <h1>Beast — React + framer-motion</h1>
        <p>Three owner-taste patterns. One saturated colour per screen.</p>
      </header>
      <ColourwayMorph />
      <TravellingProduct />
      <OrbitFan />
    </main>
  );
}
