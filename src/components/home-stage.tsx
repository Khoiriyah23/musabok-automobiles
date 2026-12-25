"use client";
/* eslint-disable @next/next/no-img-element -- the hero needs a different crop per screen size */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { whatsapp } from "@/lib/contact";
import styles from "./home.module.css";

// Sample photo from Unsplash: replace with the client's showroom
const PHOTO = "https://images.unsplash.com/photo-1765520853246-7c455af9f73f";
const LARGE = `${PHOTO}?w=2400&q=80&auto=format`;

const DROP = 5; // how far the hero sinks, in % of its height
// How softly the scene follows the scroll, in ms. Higher = softer. Fingers need a closer follow
const FOLLOW = { mouse: 70, touch: 35 };
// When each set of lights fades, from start to end: 0 = top of page, 1 = panel arrived
const FADE = { room: [0.04, 0.2], rest: [0.14, 0.3], mid: [0.26, 0.42] };

const clamp = (n: number) => Math.min(1, Math.max(0, n));

function SmallerPhotos() {
  return (
    <>
      <source
        media="(max-width: 760px)"
        srcSet={`${PHOTO}?w=900&h=1600&fit=crop&q=70&auto=format`}
      />
      <source media="(pointer: coarse)" srcSet={`${PHOTO}?w=1600&q=75&auto=format`} />
    </>
  );
}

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

  // Leaving: the lights fade, and the panel straightens as it rises over the hero.
  // Hero and panel are both pinned, so only this effect moves them, up or down.
  useEffect(() => {
    const hero = heroRef.current!;
    const panel = panelRef.current!;
    const arrive = arriveRef.current!;
    const lamps = { room: roomRef.current!, rest: restRef.current!, mid: midRef.current! };
    const plain = matchMedia("(prefers-reduced-motion: reduce)"); // normal scrolling, no effect
    const follow = matchMedia("(pointer: coarse)").matches ? FOLLOW.touch : FOLLOW.mouse;
    const shown: Record<string, string> = {}; // the light levels already on screen
    let run = 1; // how far to scroll until the panel has arrived
    let height = 0; // how far the panel climbs
    let lean = 0; // --tilt, --shift and --shrink from the CSS
    let shift = 0;
    let shrink = 0;
    let now = 0; // where the scene is: 0 = top of page, 1 = panel arrived
    let frame = 0;
    let last = 0;

    const draw = () => {
      const k = 1 - now;
      const y = height * k * (1.7 - 0.7 * k); // leaves at scroll speed, then slows down
      const e = 1 - k ** 1.7;
      const tilt = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
      if (shrink) hero.style.transform = `translateY(${DROP * e}%) scale(${1 - shrink * e})`;
      panel.style.transform = k
        ? `translate(${shift * tilt}px, ${y}px) rotate(${lean * tilt}deg)`
        : "none";
      for (const name of ["room", "rest", "mid"] as const) {
        const [from, to] = FADE[name];
        const lit = 1 - clamp((now - from) / (to - from));
        const level = String(name === "room" ? 0.07 + 0.93 * lit : lit);
        if (shown[name] === level) continue; // nothing new to draw
        shown[name] = level;
        lamps[name].style.setProperty("--lit", level);
      }
      if (hero.inert !== now > 0.95) hero.inert = now > 0.95;
      hero.toggleAttribute("data-over-hero", y >= 36);
    };

    const step = (time: number) => {
      const target = clamp(scrollY / run);
      const passed = last ? Math.min(50, time - last) : 16;
      last = time;
      now += (target - now) * (1 - Math.exp(-passed / follow));
      const done = Math.abs(target - now) < 0.0005;
      if (done) now = target;
      draw();
      frame = done ? 0 : requestAnimationFrame(step);
    };

    const onScroll = () => {
      if (!panel.isConnected) return; // already left the page
      if (plain.matches) {
        const y = arrive.offsetTop - scrollY;
        hero.inert = y < 40;
        hero.toggleAttribute("data-over-hero", y >= 36);
      } else if (!frame) {
        last = 0;
        frame = requestAnimationFrame(step);
      }
    };

    // First load, window resized or tablet rotated: measure, then go straight to the right place
    const measure = () => {
      if (!panel.isConnected) return;
      cancelAnimationFrame(frame);
      frame = 0;
      for (const el of [hero, panel, ...Object.values(lamps)]) el.removeAttribute("style");
      for (const name in shown) delete shown[name];
      if (plain.matches) {
        onScroll();
        return;
      }
      run = arrive.offsetTop;
      height = hero.offsetHeight - 28;
      const css = getComputedStyle(panel);
      lean = parseFloat(css.getPropertyValue("--tilt"));
      shift = parseFloat(css.getPropertyValue("--shift"));
      shrink = parseFloat(css.getPropertyValue("--shrink"));
      now = clamp(scrollY / run);
      draw();
    };

    const size = new ResizeObserver(measure);
    size.observe(hero);
    addEventListener("scroll", onScroll, { passive: true });
    plain.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      removeEventListener("scroll", onScroll);
      plain.removeEventListener("change", measure);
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
            <SmallerPhotos />
            <img
              ref={roomRef}
              className={styles.room}
              src={LARGE}
              alt="Five cars lined up in a dark hall with their headlights on"
              fetchPriority="high"
              onAnimationEnd={() => setLights("on")}
            />
          </picture>
          <picture>
            <SmallerPhotos />
            <img ref={midRef} className={styles.mid} src={LARGE} alt="" />
          </picture>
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
            href={whatsapp("Hello, I am on your website and I have a question about your cars.")}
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