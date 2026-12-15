"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { kes, productById, type Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";

function productFromLink(raw: string) {
  const match = raw.trim().match(/\/product\/(\d+)/);
  if (!match) return null;
  return productById(Number(match[1])) ?? null;
}

function clock(seconds: number) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

function nameSlug(name: string | undefined) {
  const first = (name || "you").trim().split(/\s+/)[0] || "you";
  return first.toLowerCase().replace(/[^a-z0-9]/g, "") || "you";
}

function clipCode(product: Product, seconds: number) {
  const lower = product.name.toLowerCase();
  const word = lower.includes("headphone")
    ? "hp"
    : (lower.match(/[a-z]{3,}/g)?.[0]?.slice(0, 2) ?? "cl");
  return `${word}${Math.max(1, Math.round(seconds))}`;
}

export function PostView({ initialLink = "" }: { initialLink?: string }) {
  const { user } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState(initialLink);
  const [product, setProduct] = useState<Product | null>(null);
  const [caption, setCaption] = useState("");
  const [videoName, setVideoName] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [posted, setPosted] = useState(false);
  const [videoCopied, setVideoCopied] = useState(false);
  const [profileCopied, setProfileCopied] = useState(false);
  const ready = Boolean(product && videoName);

  const slug = nameSlug(user?.name);
  const videoLink = product ? `cuecup.co/v/${slug}-${clipCode(product, seconds)}` : "";
  const profileLink = `cuecup.co/${slug}`;

  function useLink() {
    const next = productFromLink(link);
    if (!next) {
      setProduct(null);
      setError("Paste a CueCup product link.");
      return;
    }
    setProduct(next);
    setError("");
  }

  function chooseVideo(file: File | undefined) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    const finish = (duration: number) => {
      URL.revokeObjectURL(url);
      if (!Number.isFinite(duration) || duration <= 0) {
        setError("Choose a video file.");
        return;
      }
      if (duration > 60) {
        setVideoName("");
        setSeconds(0);
        setError("Choose a video up to 60 seconds.");
        return;
      }
      setVideoName(file.name);
      setSeconds(duration);
      setError("");
    };
    video.onloadedmetadata = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        finish(video.duration);
        return;
      }
      const timer = window.setTimeout(() => finish(video.duration), 1200);
      video.ontimeupdate = () => {
        window.clearTimeout(timer);
        video.ontimeupdate = null;
        finish(video.duration);
      };
      try {
        video.currentTime = 1e10;
      } catch {
        window.clearTimeout(timer);
        finish(video.duration);
      }
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      setError("Choose a video file.");
    };
    video.src = url;
  }

  function copy(which: "video" | "profile", value: string) {
    if (which === "video") setVideoCopied(true);
    else setProfileCopied(true);
    navigator.clipboard.writeText(value).catch(() => {
      /* clipboard may be blocked */
    });
  }

  function reset() {
    setLink("");
    setProduct(null);
    setCaption("");
    setVideoName("");
    setSeconds(0);
    setError("");
    setPosted(false);
    setVideoCopied(false);
    setProfileCopied(false);
  }

  if (posted && product) {
    return (
      <div className="page postpg">
        <section className="postedcard">
          <h1>Posted!</h1>
          <p className="lead">It goes live after a quick check.</p>
          <label htmlFor="video-link">This video&apos;s link</label>
          <div className="copyrow">
            <input className="f" id="video-link" readOnly value={videoLink} />
            <button
              type="button"
              className={`copy lime${videoCopied ? " done" : ""}`}
              onClick={() => copy("video", videoLink)}
            >
              {videoCopied ? "✓ Copied" : "Copy link"}
            </button>
          </div>
          <label htmlFor="profile-link">Your profile link</label>
          <div className="copyrow">
            <input className="f" id="profile-link" readOnly value={profileLink} />
            <button
              type="button"
              className={`copy line${profileCopied ? " done" : ""}`}
              onClick={() => copy("profile", profileLink)}
            >
              {profileCopied ? "✓ Copied" : "Copy link"}
            </button>
          </div>
          <button type="button" className="btn ghost again" onClick={reset}>
            Post another video
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="page postpg">
      <h1>Post a video</h1>
      <div className="postlay">
        <section className="postbox">
          <h2>1 · Product link</h2>
          {product ? (
            <div className="linked">
              <img src={product.img} alt="" />
              <div>
                <b>{product.name}</b>
                <span className="earn">You earn {kes(Math.round(product.price * 0.12))} per sale</span>
              </div>
              <button type="button" className="textlink" onClick={() => setProduct(null)}>
                Change
              </button>
            </div>
          ) : (
            <>
              <div className="linkrow">
                <input
                  className="f"
                  aria-label="Product link"
                  placeholder="Paste the product's link"
                  value={link}
                  onChange={(event) => {
                    setLink(event.target.value);
                    setError("");
                  }}
                />
                <button type="button" className="use" onClick={useLink}>
                  Use link
                </button>
              </div>
              <p className="find">
                No link yet? <Link href="/search">Find a product</Link>
              </p>
            </>
          )}
        </section>
        <section className={`postbox video${videoName ? " live" : ""}`}>
          <h2>2 · Video</h2>
          {videoName ? (
            <div className="vidrow">
              <span className="dur">{clock(seconds)}</span>
              <span className="fname">{videoName}</span>
              <button type="button" className="textlink" onClick={() => fileRef.current?.click()}>
                Choose another
              </button>
            </div>
          ) : (
            <button type="button" className="drop" onClick={() => fileRef.current?.click()}>
              <b>Choose a video</b>
              <span>Up to 60 seconds</span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="video/*"
            hidden
            onChange={(event) => {
              chooseVideo(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <label htmlFor="caption">Caption (optional)</label>
          <input
            className="f"
            id="caption"
            placeholder="Say what you liked"
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
          />
          <button type="button" className={`upload${ready ? " ready" : ""}`} disabled={!ready} onClick={() => setPosted(true)}>
            Upload Video
          </button>
        </section>
      </div>
      {error ? (
        <p className="autherr" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
