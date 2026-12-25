"use client";

import { useState } from "react";

// Phones open their share menu. Browsers without one copy the link instead.
export function ShareButton({ title, url }: { title: string; url: string }) {
  const [label, setLabel] = useState("Share this car");

  const share = async () => {
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {}); // the visitor closed the menu
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setLabel("Link copied");
    } catch {
      setLabel("Copy the link from the address bar");
    }
    setTimeout(() => setLabel("Share this car"), 2500);
  };

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex min-h-13 cursor-pointer items-center justify-center rounded-lg border border-line px-6"
    >
      <span aria-live="polite">{label}</span>
    </button>
  );
}