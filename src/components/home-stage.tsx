"use client";
/* eslint-disable @next/next/no-img-element -- the hero needs a different crop per screen size */

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./home.module.css";

// Sample photo from Unsplash: replace with the client's showroom
const PHOTO = "https://images.unsplash.com/photo-1765520853246-7c455af9f73f";
const LARGE = `${PHOTO}?w=2400&q=80&auto=format`;

const TILT = 6; // how far the panel leans as it enters, in degrees
const SHIFT = 40; // how far in from the left it starts, in px
const SHRINK = 0.2; // how much smaller the hero gets
const DROP = 5; // how far the hero sinks, in % of its height
const CORNER = 32; // hero corner radius, in px
// When each set of lights goes off: 0 = top of page, 1 = panel arrived
const LIGHTS_OFF = { room: 0.08, rest: 0.2, mid: 0.32 };

const clamp = (n: number) => Math.min(1, Math.max(0, n));

export function HomeStage({ children }: { children: ReactNode }) {
  const heroRef = useRef<HTMLElement>(null);
  const arriveRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const roomRef = useRef<HTMLImageElement>(null);
  const restRef = useRef<HTMLImageElement>(null);
  const midRef = useRef<HTMLImageElement>(null);
  const [lights, setLights] = useState<"off" | "opening" | "on">("off");

  // Opening: wait for the photo, then switch the lights on
  useEffect(() => {
    let current = true;
    const start = () => {
      if (current) setLights((now) => (now === "off" ? "opening" : now));
    };
    roomRef.current!.decode().then(start, start);
    return () => {
      current = false;
    };
  }, []);

  // Leaving: the lights go off, and the panel straightens as it rises over the hero
  useEffect(() => {
    const hero = heroRef.current!;
    const panel = panelRef.current!;
    const arrive = arriveRef.current!;
    const lamps = { room: roomRef.current!, rest: restRef.current!, mid: midRef.current! };
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const light = matchMedia("(max-width: 760px), (pointer: coarse)"); // same rule as the CSS

    const update = () => {
      if (!panel.isConnected) return; // already left the page
      const y = panel.offsetTop - scrollY;
      if (light.matches) {
        hero.inert = y < 40;
        hero.toggleAttribute("data-over-hero", y >= 36);
        return;
      }
      const p = clamp(1 - y / panel.offsetTop);
      const e = calm.matches ? 0 : 1 - (1 - p) ** 1.7;
      hero.style.transform = e ? `translateY(${DROP * e}%) scale(${1 - SHRINK * e})` : "none";
      hero.style.borderRadius = `${Math.min(1, e * 3) * CORNER}px`;
      for (const name of ["room", "rest", "mid"] as const) {
        const off = !calm.matches && p > LIGHTS_OFF[name];
        lamps[name].style.setProperty("--lit", off ? (name === "room" ? "0.07" : "0") : "1");
      }

      const k = clamp(y / panel.offsetTop);
      const tilt = calm.matches ? 0 : k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
      const extra = parseFloat(getComputedStyle(arrive).marginTop) + 28;
      const lift = k * extra; // the panel climbs slower than the scroll
      panel.style.translate = lift ? `0 ${-lift}px` : "none";
      panel.style.transform =
        tilt > 0.001 ? `translateX(${SHIFT * tilt}px) rotate(${TILT * tilt}deg)` : "none";
      hero.inert = p > 0.95;
      hero.toggleAttribute("data-over-hero", y - lift >= 36);
    };

    // Window resized or tablet rotated: clear what the desktop effect set
    const reset = () => {
      for (const el of [hero, panel, ...Object.values(lamps)]) el.removeAttribute("style");
      update();
    };

    update();
    const size = new ResizeObserver(update);
    size.observe(hero);
    addEventListener("scroll", update, { passive: true });
    light.addEventListener("change", reset);
    calm.addEventListener("change", reset);
    return () => {
      size.disconnect();
      removeEventListener("scroll", update);
      light.removeEventListener("change", reset);
      calm.removeEventListener("change", reset);
    };
  }, []);

  return (
    <main className={styles.stage} data-home>
      <section ref={heroRef} className={styles.hero} data-lights={lights} data-over-hero="">
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <filter id="bright-only" colorInterpolationFilters="sRGB">
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  1.2 1.2 1.2 0 -1.3" />
          </filter>
        </svg>
        <div className={styles.shot}>
          <picture>
            <source
              media="(max-width: 760px)"
              srcSet={`${PHOTO}?w=900&h=1600&fit=crop&q=70&auto=format`}
            />
            <source media="(pointer: coarse)" srcSet={`${PHOTO}?w=1600&q=75&auto=format`} />
            <img
              ref={roomRef}
              className={styles.room}
              src={LARGE}
              alt="Five cars lined up in a dark hall with their headlights on"
              fetchPriority="high"
              onAnimationEnd={() => setLights("on")}
            />
          </picture>
          <img ref={midRef} className={styles.mid} src={LARGE} alt="" loading="lazy" />
          <img ref={restRef} className={styles.rest} src={LARGE} alt="" loading="lazy" />
        </div>
        <h1 className="sr-only">Musabok Automobiles: Tokunbo cars for sale in Ibadan</h1>
        <div className={styles.actions}>
          <a
            href="#latest"
            className="flex min-h-13 flex-1 items-center justify-center rounded-lg bg-white text-ink"
          >
            Buy a car
          </a>
          <a
            href="https://wa.me/19173658073"
            className="flex min-h-13 flex-1 items-center justify-center rounded-lg border border-white/70 bg-night/45"
          >
            WhatsApp us
          </a>
        </div>
      </section>

      {/* Links aim here: unlike the panel, it never moves */}
      <div ref={arriveRef} id="latest" className={styles.arrive} />
      <section ref={panelRef} className={styles.panel} aria-labelledby="latest-title">
        <div className={styles.tab}>
          <svg viewBox="0 0 204 46" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 46V10Q0 0 10 0H150Q160 0 165 8L183 37Q188 46 198 46Z" />
          </svg>
          <a href="#latest">Latest cars</a>
        </div>
        {children}
      </section>
    </main>
  );
}