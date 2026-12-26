"use client";
/* eslint-disable @next/next/no-img-element -- photos are already resized before upload */

import { useRef, useState, useTransition } from "react";
import { addPhoto, makeMainPhoto, removePhoto, type Result } from "../../actions";
import { buttonClass, offline } from "../../save-form";

// Phone photos are huge, so make them smaller before sending
async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff"; // behind see-through PNGs
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("no photo"))), "image/jpeg", 0.82),
  );
}

export function Photos({ id, photos }: { id: string; photos: string[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<Result>({});
  const [progress, setProgress] = useState("");
  const [pending, start] = useTransition();

  const run = (change: () => Promise<Result>) => {
    setMessage({});
    start(async () => {
      try {
        setMessage(await change());
      } catch {
        setMessage({ error: offline });
      }
      setProgress("");
    });
  };

  const upload = (files: File[]) =>
    run(async () => {
      for (const [index, file] of files.entries()) {
        setProgress(`Adding photo ${index + 1} of ${files.length}…`);
        const form = new FormData();
        try {
          form.set("photo", await shrink(file), "photo.jpg");
        } catch {
          return { error: `We couldn't open ${file.name}. Try a JPG or PNG.` };
        }
        const result = await addPhoto(id, form);
        if (result.error) return result;
      }
      return {};
    });

  const linkClass = "min-h-11 cursor-pointer underline underline-offset-4 disabled:opacity-60";

  return (
    <>
      {photos.length === 0 ? (
        <p className="text-muted">No photos yet. The first one you add is the main photo.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {photos.map((url, index) => (
            <li key={url}>
              <img
                src={url}
                alt={`Photo ${index + 1}`}
                loading="lazy"
                className="aspect-[16/10] w-full rounded-lg bg-line object-cover"
              />
              <div className="flex flex-wrap items-center justify-between gap-x-3">
                {index === 0 ? (
                  <p className="flex min-h-11 items-center">Main photo</p>
                ) : (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => makeMainPhoto(id, url))}
                    className={linkClass}
                  >
                    Make main<span className="sr-only"> photo {index + 1}</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => run(() => removePhoto(id, url))}
                  className={linkClass}
                >
                  Remove<span className="sr-only"> photo {index + 1}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        aria-label="Choose photos"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = ""; // so the same photo can be chosen again
          if (files.length > 0) upload(files);
        }}
      />
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="button"
          disabled={pending}
          onClick={() => inputRef.current!.click()}
          className={buttonClass}
        >
          Add photos
        </button>
        <p role="status" className={message.error ? "text-red-700" : "text-muted"}>
          {message.error ?? progress}
        </p>
      </div>
    </>
  );
}