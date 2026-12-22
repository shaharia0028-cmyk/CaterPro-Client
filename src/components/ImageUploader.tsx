"use client";

import { useState } from "react";
import { toast } from "sonner";
import Img from "./site/Img";

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
const MAX_MB = 5;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

async function uploadToCloudinary(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error("Use a JPG, PNG or WebP image");
  if (file.size > MAX_MB * 1024 * 1024) throw new Error(`Each image must be under ${MAX_MB} MB`);
  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", PRESET!);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) throw new Error(data?.error?.message ?? "Upload failed");
  return data.secure_url as string;
}

export default function ImageUploader({
  value,
  onChange,
  max = 6,
  label = "Images",
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  max?: number;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState("");
  const configured = Boolean(CLOUD && PRESET);
  const full = value.length >= max;

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const room = max - value.length;
    const picked = Array.from(files).slice(0, room);
    setBusy(true);
    const added: string[] = [];
    for (const f of picked) {
      try {
        added.push(await uploadToCloudinary(f));
      } catch (e) {
        toast.error(`${f.name}: ${(e as Error).message}`);
      }
    }
    if (added.length) onChange([...value, ...added]);
    setBusy(false);
  }

  function addLink() {
    try {
      const u = new URL(link.trim());
      if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error();
      onChange([...value, u.toString()]);
      setLink("");
    } catch {
      toast.error("Enter a valid image link starting with https://");
    }
  }

  return (
    <div>
      <p className="mb-1 text-sm font-medium">{label} <span className="font-normal text-ink/60">({value.length}/{max})</span></p>

      {value.length > 0 && (
        <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {value.map((url, i) => (
            <li key={url + i} className="relative overflow-hidden rounded border border-parchment bg-white">
              <Img src={url} alt="" className="aspect-[4/3] w-full object-cover" />
              {i === 0 && max > 1 && (
                <span className="absolute left-1 top-1 rounded bg-saffron px-1.5 py-0.5 text-[10px] font-semibold text-ink">Main</span>
              )}
              <div className="flex justify-between gap-1 p-1 text-xs">
                {i > 0 ? (
                  <button type="button" className="underline" onClick={() => onChange([url, ...value.filter((_, j) => j !== i)])}>Make main</button>
                ) : <span />}
                <button type="button" className="text-pomegranate underline" onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {configured ? (
        <input
          type="file"
          accept={TYPES.join(",")}
          multiple={max > 1}
          disabled={busy || full}
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
          className="block w-full text-sm file:mr-3 file:rounded file:border-0 file:bg-pomegranate file:px-3 file:py-2 file:text-paper disabled:opacity-50"
          aria-label={`Upload ${label.toLowerCase()}`}
        />
      ) : (
        <p className="rounded bg-saffron/15 p-2 text-xs">
          Image upload is not set up yet (Cloudinary keys missing). You can paste an image link below.
        </p>
      )}
      {busy && <p className="mt-1 text-xs text-ink/60" aria-live="polite">Uploading...</p>}

      <div className="mt-2 flex gap-2">
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="or paste an image link (https://...)"
          className="field text-sm"
          disabled={full}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addLink();
            }
          }}
        />
        <button type="button" className="btn-outline shrink-0" onClick={addLink} disabled={full || !link.trim()}>Add</button>
      </div>
    </div>
  );
}
