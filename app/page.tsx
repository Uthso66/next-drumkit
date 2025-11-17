"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mapping based on your public/ folder:
 * sounds:  crash.mp3, kick-bass.mp3, snare.mp3, tom-1.mp3, tom-2.mp3, tom-3.mp3, tom-4.mp3
 * images:  crash.png, kick.png, snare.png, tom1.png, tom2.png, tom3.png, tom4.png
 *
 * Key map:
 * W -> crash
 * A -> kick
 * S -> snare
 * D -> tom-1
 * J -> tom-2
 * K -> tom-3
 * L -> tom-4
 */

const KEY_CONFIG: {
  key: string;
  sound: string;
  img: string;
  label: string;
}[] = [
  { key: "W", sound: "/sounds/crash.mp3", img: "/images/crash.png", label: "Crash" },
  { key: "A", sound: "/sounds/kick-bass.mp3", img: "/images/kick.png", label: "Kick" },
  { key: "S", sound: "/sounds/snare.mp3", img: "/images/snare.png", label: "Snare" },
  { key: "D", sound: "/sounds/tom-1.mp3", img: "/images/tom1.png", label: "Tom 1" },
  { key: "J", sound: "/sounds/tom-2.mp3", img: "/images/tom2.png", label: "Tom 2" },
  { key: "K", sound: "/sounds/tom-3.mp3", img: "/images/tom3.png", label: "Tom 3" },
  { key: "L", sound: "/sounds/tom-4.mp3", img: "/images/tom4.png", label: "Tom 4" },
];

export default function DrumKitPage() {
  // store Audio objects in a ref so they persist across renders
  const audioMap = useRef<Map<string, HTMLAudioElement>>(new Map());
  // used to trigger a short CSS "hit" animation per key
  const [activeKeys, setActiveKeys] = useState<Record<string, boolean>>({});

  // Preload audio once on mount
  useEffect(() => {
    const map = new Map<string, HTMLAudioElement>();
    for (const cfg of KEY_CONFIG) {
      try {
        const a = new Audio(cfg.sound);
        a.preload = "auto";
        // small volume normalization (optional)
        // a.volume = 0.95;
        map.set(cfg.key, a);
      } catch (err) {
        // if any problem creating audio, still continue
        // console.warn(`Failed to create audio for ${cfg.key}`, err);
      }
    }
    audioMap.current = map;

    // cleanup: pause and nullify audio objects when unmounting
    return () => {
      for (const a of map.values()) {
        try {
          a.pause();
          // @ts-ignore - try releasing src
          a.src = "";
        } catch {}
      }
      map.clear();
    };
  }, []);

  // Play sound for a key (safe and resets currentTime)
  const playKey = async (key: string) => {
    const audio = audioMap.current.get(key);
    if (!audio) return;

    try {
      audio.currentTime = 0;
      // many browsers require a user gesture for audio playback;
      // calling play() from a click or keydown event should work.
      await audio.play();
    } catch (err) {
      // If browser blocked it, attempting a resume-like approach is possible later.
      console.warn("Audio play error:", err);
    }
  };

  // Visual feedback helper
  const bumpKey = (key: string) => {
    setActiveKeys((s) => ({ ...s, [key]: true }));
    window.setTimeout(() => {
      setActiveKeys((s) => ({ ...s, [key]: false }));
    }, 130); // short hit animation
  };

  // Primary handler for user trigger (click or key)
  const trigger = (key: string) => {
    const upper = key.toUpperCase();
    if (!KEY_CONFIG.find((k) => k.key === upper)) return;
    playKey(upper);
    bumpKey(upper);
  };

  // Attach keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toUpperCase();
      if (KEY_CONFIG.some((c) => c.key === k)) {
        // prevent page scroll on space etc if needed
        e.preventDefault();
        trigger(k);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // no deps because we want a single stable listener
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-slate-900 p-6">
      <h1 className="text-3xl md:text-4xl font-extrabold mb-8">🥁 Drum Kit — Next.js + TypeScript</h1>

      <p className="text-sm text-slate-600 mb-6">Click a pad or press keys <span className="font-mono">W A S D J K L</span></p>

      <div className="grid grid-cols-4 gap-6">
        {KEY_CONFIG.map((cfg) => {
          const isActive = !!activeKeys[cfg.key];
          return (
            <button
              key={cfg.key}
              onClick={() => trigger(cfg.key)}
              onTouchStart={() => trigger(cfg.key)}
              aria-label={`${cfg.label} (${cfg.key})`}
              className={`flex flex-col items-center justify-center space-y-2
                w-28 h-28 md:w-32 md:h-32 rounded-xl border border-slate-200 bg-white
                shadow-lg transform transition-all duration-100
                ${isActive ? "scale-95 ring-2 ring-indigo-300/60 shadow-inner" : "hover:scale-105"}
                focus:outline-none focus:ring-4 focus:ring-indigo-200`}
            >
              <img
                src={cfg.img}
                alt={cfg.label}
                className="w-14 h-14 md:w-16 md:h-16 object-contain select-none pointer-events-none"
                draggable={false}
              />
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-semibold">{cfg.key}</span>
                <span className="text-xs text-slate-500">{cfg.label}</span>
              </div>
            </button>
          );
        })}
      </div>

    </div>
  );
}
