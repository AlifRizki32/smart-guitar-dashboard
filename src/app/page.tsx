"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { useGuitarData } from "@/hooks/useGuitarData";

const BUFFER_SLOTS = 6;

type DetectorState = "idle" | "processing" | "success";

function getDetectorState(chord: string): DetectorState {
  if (chord === "Proses...") {
    return "processing";
  }

  if (chord === "-") {
    return "idle";
  }

  return "success";
}

function formatFrequency(freq: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: freq >= 100 ? 1 : 2,
  }).format(freq);
}

function StatusBadge({
  detectorState,
  source,
}: {
  detectorState: DetectorState;
  source: string;
}) {
  const statusLabel =
    detectorState === "processing"
      ? "Analyzing"
      : detectorState === "success"
        ? "Locked"
        : "Idle";

  return (
    <div className="flex items-center gap-2 rounded-full border border-amber-200/20 bg-black/20 px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-amber-100/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
      <span
        className={`h-2 w-2 rounded-full ${
          detectorState === "processing"
            ? "bg-amber-300 shadow-[0_0_16px_rgba(252,211,77,0.95)]"
            : detectorState === "success"
              ? "bg-emerald-300 shadow-[0_0_16px_rgba(110,231,183,0.8)]"
              : "bg-stone-500"
        }`}
      />
      {statusLabel} / {source}
    </div>
  );
}

function VinylChord({
  chord,
  detectorState,
}: {
  chord: string;
  detectorState: DetectorState;
}) {
  const spinDuration = detectorState === "processing" ? 1.35 : 5.45;
  const displayChord = detectorState === "idle" ? "CHORD" : chord;

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[23rem] items-center justify-center sm:max-w-[28rem] lg:max-w-[33rem]">
      <motion.div
        className="success-halo"
        animate={
          detectorState === "success"
            ? { opacity: [0, 0.5, 0], scale: [0.9, 1.08, 1.16] }
            : { opacity: 0, scale: 0.9 }
        }
        transition={{
          duration: 1.25,
          repeat: detectorState === "success" ? Infinity : 0,
          repeatDelay: 1.2,
          ease: "easeOut",
        }}
      />
      <motion.div
        aria-label={`Current chord ${chord}`}
        className="vinyl-record"
        animate={{ rotate: 360 }}
        transition={{
          duration: spinDuration,
          ease: "linear",
          repeat: Infinity,
        }}
      />
      <div className="vinyl-label">
        <span className="text-[0.62rem] font-bold uppercase tracking-[0.42em] text-stone-900/65">
          Smart Guitar
        </span>
        <motion.strong
          key={chord}
          className="max-w-[82%] text-center font-serif text-[clamp(2rem,5.5vw,4.1rem)] font-bold leading-none text-stone-950"
          initial={{ scale: 0.94, opacity: 0.65 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {displayChord}
        </motion.strong>
        <span className="text-[0.6rem] font-bold uppercase tracking-[0.38em] text-stone-900/60">
          {detectorState === "processing" ? "DSP" : "Realtime"}
        </span>
      </div>
    </div>
  );
}

function FretboardBuffer({ buffer }: { buffer: string[] }) {
  const slots = useMemo(
    () =>
      Array.from({ length: BUFFER_SLOTS }, (_, index) => ({
        note: buffer[index] ?? "",
        index,
      })),
    [buffer],
  );

  return (
    <section aria-label="Arpeggio buffer" className="fretboard-shell">
      <div className="flex items-center justify-between gap-3">
        {slots.map(({ note, index }) => (
          <motion.div
            key={`${index}-${note}`}
            className={`trapezoid-inlay ${note ? "is-active" : ""}`}
            initial={note ? { opacity: 0.62, y: 8 } : false}
            animate={note ? { opacity: 1, y: 0 } : { opacity: 0.48, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            <span>{note || "-"}</span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function PickupStat({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <article className="pickup-card">
      <span className="screw screw-tl" />
      <span className="screw screw-tr" />
      <span className="screw screw-bl" />
      <span className="screw screw-br" />
      <p className="relative z-10 text-[0.62rem] font-bold uppercase tracking-[0.32em] text-stone-950/60">
        {label}
      </p>
      <div className="relative z-10 mt-4 flex items-end justify-between gap-3">
        <strong className="font-sans text-[clamp(2.35rem,8vw,4.6rem)] font-black leading-none text-stone-950">
          {value}
        </strong>
        {unit ? (
          <span className="pb-2 text-sm font-bold uppercase tracking-[0.24em] text-stone-950/60">
            {unit}
          </span>
        ) : null}
      </div>
    </article>
  );
}

export default function Home() {
  const { data, source, error } = useGuitarData();
  const detectorState = getDetectorState(data.chord);

  return (
    <main className="sunburst-stage min-h-screen overflow-hidden px-4 py-5 text-amber-50 sm:px-8 lg:px-12">
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] w-full max-w-7xl flex-col gap-7">
        <header className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.38em] text-amber-200/65">
              ESP32 / Hybrid HPS
            </p>
            <h1 className="mt-1 font-serif text-[clamp(2rem,6vw,4.5rem)] font-bold leading-none text-amber-50">
              Smart Guitar Detector
            </h1>
          </div>
          <StatusBadge detectorState={detectorState} source={source} />
        </header>

        <section className="grid flex-1 items-center gap-7 pb-4 lg:grid-cols-[1.03fr_0.97fr] lg:gap-10">
          <VinylChord chord={data.chord} detectorState={detectorState} />

          <div className="flex flex-col gap-5">
            <FretboardBuffer buffer={data.buffer} />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <PickupStat
                label="Frequency"
                value={formatFrequency(data.freq)}
                unit="Hz"
              />
              <PickupStat label="Raw Note" value={data.rawNote || "-"} />
            </div>

            {error ? (
              <p className="rounded-md border border-amber-100/15 bg-black/20 px-4 py-3 text-sm text-amber-100/70">
                {error}
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
