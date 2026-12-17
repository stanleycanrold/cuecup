"use client";

import { useEffect, useRef, useState } from "react";
import type Hls from "hls.js";
import type { Product } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Icon, PlayMark } from "./icons";

export function ClipPlayer({ product, active = true }: { product: Product; active?: boolean }) {
  const clip = product.clip;
  if (!clip) return null;
  if (!clip.stream && clip.url.startsWith("https://")) {
    return <iframe className="clip-player" title={clip.caption || product.name}
      src={clip.url.replace("autoplay=false", "autoplay=true&muted=true&controls=false")}
      allow="autoplay; fullscreen; picture-in-picture" />;
  }
  const src = clip.stream || clip.url;
  return <Player key={src} src={src} product={product} active={active} />;
}

function Player({ src, product, active }: { src: string; product: Product; active: boolean }) {
  const { soundOn, toggleSound } = useStore();
  const video = useRef<HTMLVideoElement>(null);
  const progress = useRef<HTMLElement>(null);
  const [state, setState] = useState<"loading" | "waiting" | "paused" | "playing" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const paused = useRef(false);
  const visible = useRef(false);

  useEffect(() => {
    const el = video.current!;
    let disposed = false;
    let engine: Hls | undefined;
    let timer = 0;
    let retries = 0;
    const streaming = src.endsWith(".m3u8");
    function retry() {
      if (disposed || timer) return;
      if (!streaming || retries++ >= 30) {
        setState("failed");
        return;
      }
      setState("waiting");
      timer = window.setTimeout(() => {
        timer = 0;
        engine?.destroy();
        void load();
      }, 4000);
    }
    async function load() {
      if (!streaming || el.canPlayType("application/vnd.apple.mpegurl")) {
        el.src = src;
        el.load();
        return;
      }
      const { default: Hls } = await import("hls.js");
      if (disposed) return;
      if (!Hls.isSupported()) {
        setState("failed");
        return;
      }
      engine = new Hls({ maxBufferLength: 15 });
      engine.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) retry();
      });
      engine.loadSource(src);
      engine.attachMedia(el);
    }
    el.addEventListener("error", retry);
    void load().catch(retry);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      el.removeEventListener("error", retry);
      engine?.destroy();
      el.removeAttribute("src");
      el.load();
    };
  }, [src, attempt]);

  useEffect(() => {
    const el = video.current!;
    function sync() {
      if (!active || !visible.current || document.hidden || paused.current) {
        el.pause();
      } else if (el.readyState >= 2 && el.paused) {
        void el.play().catch(error => {
          if (error.name === "NotAllowedError") setState("paused");
        });
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    el.addEventListener("canplay", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      el.removeEventListener("canplay", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [active]);

  function toggle() {
    const el = video.current!;
    if (state === "failed") {
      paused.current = false;
      setState("loading");
      setAttempt(n => n + 1);
    } else if (el.paused) {
      paused.current = false;
      void el.play().catch(() => setState("paused"));
    } else {
      paused.current = true;
      el.pause();
      setState("paused");
    }
  }

  return <div className="cc-player">
    <video ref={video} className="clip-player" playsInline loop muted={!soundOn}
      poster={product.img} aria-label={product.clip?.caption || product.name}
      onPlaying={() => setState("playing")}
      onTimeUpdate={event => {
        const el = event.currentTarget;
        if (progress.current && el.duration) progress.current.style.width = (100 * el.currentTime / el.duration) + "%";
      }} />
    <button type="button" className="cc-play" onClick={toggle}
      aria-label={state === "playing" ? "Pause video" : state === "failed" ? "Retry video" : "Play video"}>
      {state === "paused" && <span><PlayMark /></span>}
      {state === "failed" && <span>Retry playback</span>}
      {state === "waiting" && <span role="status">Waiting for stream…</span>}
      {state === "loading" && <span role="status">Loading…</span>}
    </button>
    <div className="bars"><span><i ref={progress} style={{ width: 0 }} /></span></div>
    <button type="button" className="hvs" onClick={() => {
      const el = video.current!;
      el.muted = soundOn;
      toggleSound();
      if (el.paused && !paused.current) void el.play().catch(() => setState("paused"));
    }}>
      <Icon name={soundOn ? "on" : "off"} size={14} />
      {soundOn ? "Sound on" : "Sound off"}
    </button>
    <span className="hvw"><b>@{product.by}</b><small>{product.clip?.caption}</small></span>
  </div>;
}
