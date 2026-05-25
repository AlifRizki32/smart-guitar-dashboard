"use client";

import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { getFirebaseDatabase } from "@/lib/firebase";

export type GuitarData = {
  chord: string;
  freq: number;
  rawNote: string;
  buffer: string[];
};

type GuitarDataSource = "Firebase" | "Demo";

const EMPTY_DATA: GuitarData = {
  chord: "-",
  freq: 0,
  rawNote: "-",
  buffer: [],
};

const MOCK_FRAMES: GuitarData[] = [
  EMPTY_DATA,
  {
    chord: "Proses...",
    freq: 82.41,
    rawNote: "E2",
    buffer: ["E"],
  },
  {
    chord: "Proses...",
    freq: 110,
    rawNote: "A2",
    buffer: ["E", "A"],
  },
  {
    chord: "Proses...",
    freq: 146.83,
    rawNote: "D3",
    buffer: ["E", "A", "D"],
  },
  {
    chord: "C Major",
    freq: 261.63,
    rawNote: "E4",
    buffer: ["C", "E", "G", "C", "E", "G"],
  },
  {
    chord: "G7",
    freq: 392,
    rawNote: "G4",
    buffer: ["G", "B", "D", "F", "G", "B"],
  },
  {
    chord: "A Minor",
    freq: 220,
    rawNote: "A3",
    buffer: ["A", "C", "E", "A", "C", "E"],
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function normalizeFrequency(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function normalizeBuffer(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((note): note is string => typeof note === "string")
    .map((note) => note.trim())
    .filter(Boolean)
    .slice(0, 6);
}

function normalizeGuitarData(value: unknown): GuitarData {
  if (!isRecord(value)) {
    return EMPTY_DATA;
  }

  return {
    chord:
      typeof value.chord === "string" && value.chord.trim()
        ? value.chord.trim()
        : "-",
    freq: normalizeFrequency(value.freq),
    rawNote:
      typeof value.rawNote === "string" && value.rawNote.trim()
        ? value.rawNote.trim()
        : "-",
    buffer: normalizeBuffer(value.buffer),
  };
}

function useMockGuitarData() {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setFrameIndex((current) => (current + 1) % MOCK_FRAMES.length);
    }, 1850);

    return () => window.clearInterval(interval);
  }, []);

  return MOCK_FRAMES[frameIndex];
}

export function useGuitarData() {
  const mockData = useMockGuitarData();
  const [data, setData] = useState<GuitarData>(EMPTY_DATA);
  const [source, setSource] = useState<GuitarDataSource>("Demo");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const database = getFirebaseDatabase();

    if (!database) {
      setSource("Demo");
      setError(null);
      return;
    }

    const guitarDataRef = ref(database, "/guitar_data");

    const unsubscribe = onValue(
      guitarDataRef,
      (snapshot) => {
        setData(normalizeGuitarData(snapshot.val()));
        setSource("Firebase");
        setError(null);
      },
      () => {
        setSource("Demo");
        setError("Firebase stream unavailable. Showing demo telemetry.");
      },
    );

    return unsubscribe;
  }, []);

  return {
    data: source === "Demo" ? mockData : data,
    source,
    error,
  };
}
