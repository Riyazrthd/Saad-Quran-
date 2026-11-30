"use client";

import React, { useEffect, useRef, useState } from "react";
import { FloatingGoldParticles } from "@/components/motion/MotionPrimitives";

const TOTAL_FRAMES = 144;
const FPS = 24;

function getFrameUrl(index: number): string {
  const num = String(index + 1).padStart(6, "0");
  return `/frames/courses-hero/frame_${num}.png`;
}

type FrameSource = ImageBitmap | HTMLImageElement;

export function CoursesHeroAnimation({
  children,
}: {
  children: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(FrameSource | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const loadedRef = useRef<boolean[]>(new Array(TOTAL_FRAMES).fill(false));
  const lastDrawnRef = useRef<number>(-1);
  const metricsRef = useRef({ w: 0, h: 0, drawX: 0, drawY: 0, drawW: 0, drawH: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let cancelled = false;
    let rafId = 0;
    const isMobile = window.innerWidth < 768;
    const stride = isMobile ? 2 : 1;

    const updateMetrics = (imgW = 1280, imgH = 720) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const imgAspect = imgW / imgH;
      const canvasAspect = targetW / targetH;
      let drawW = targetW;
      let drawH = targetH;
      let drawX = 0;
      let drawY = 0;

      if (canvasAspect > imgAspect) {
        drawW = targetW;
        drawH = targetW / imgAspect;
        drawY = (targetH - drawH) / 2;
      } else {
        drawH = targetH;
        drawW = targetH * imgAspect;
        drawX = (targetW - drawW) / 2;
      }

      metricsRef.current = { w: targetW, h: targetH, drawX, drawY, drawW, drawH };
      lastDrawnRef.current = -1;
    };

    const drawFrame = (requestedIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, requestedIndex));
      let drawIdx = clamped;
      if (!loadedRef.current[drawIdx]) {
        for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
          if (clamped - offset >= 0 && loadedRef.current[clamped - offset]) {
            drawIdx = clamped - offset;
            break;
          }
          if (clamped + offset < TOTAL_FRAMES && loadedRef.current[clamped + offset]) {
            drawIdx = clamped + offset;
            break;
          }
        }
      }

      if (drawIdx === lastDrawnRef.current) return;
      const src = framesRef.current[drawIdx];
      if (!src) return;

      if (metricsRef.current.w === 0) updateMetrics();
      const { w, h, drawX, drawY, drawW, drawH } = metricsRef.current;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(src, drawX, drawY, drawW, drawH);
      lastDrawnRef.current = drawIdx;
    };

    const loadFrame = (index: number): Promise<void> => {
      return new Promise((resolve) => {
        if (cancelled || loadedRef.current[index]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = "async";
        img.src = getFrameUrl(index);
        img.onload = async () => {
          if (cancelled) return;
          try {
            const src: FrameSource =
              typeof createImageBitmap === "function"
                ? await createImageBitmap(img)
                : img;
            if (cancelled) {
              if ("close" in src && typeof src.close === "function") src.close();
              return;
            }
            framesRef.current[index] = src;
            loadedRef.current[index] = true;
            if (index === 0) {
              updateMetrics(img.naturalWidth || 1280, img.naturalHeight || 720);
              drawFrame(0);
            }
          } catch {
            framesRef.current[index] = img;
            loadedRef.current[index] = true;
            if (index === 0) drawFrame(0);
          }
          resolve();
        };
        img.onerror = () => resolve();
      });
    };

    const preload = async () => {
      await loadFrame(0);
      const batchSize = 8;
      for (let i = 1; i < TOTAL_FRAMES; i += batchSize * stride) {
        if (cancelled) break;
        const batch: number[] = [];
        for (let j = 0; j < batchSize; j++) {
          const idx = i + j * stride;
          if (idx < TOTAL_FRAMES) batch.push(idx);
        }
        await Promise.all(batch.map(loadFrame));
      }
    };

    updateMetrics();
    preload();

    // Smooth ping-pong ambient loop at 24fps (forward 0->143, then reverse 143->0)
    const startTime = performance.now();
    const cycleFrames = (TOTAL_FRAMES - 1) * 2;
    const frameDurationMs = 1000 / FPS;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsedSteps = Math.floor((now - startTime) / frameDurationMs);
      const pos = elapsedSteps % cycleFrames;
      const rawIndex = pos < TOTAL_FRAMES ? pos : cycleFrames - pos;
      const targetIndex =
        stride > 1
          ? Math.min(TOTAL_FRAMES - 1, Math.round(rawIndex / stride) * stride)
          : rawIndex;
      drawFrame(targetIndex);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const onResize = () => {
      updateMetrics();
      drawFrame(lastDrawnRef.current >= 0 ? lastDrawnRef.current : 0);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      framesRef.current.forEach((src) => {
        if (src && "close" in src && typeof src.close === "function") src.close();
      });
      framesRef.current = new Array(TOTAL_FRAMES).fill(null);
      loadedRef.current = new Array(TOTAL_FRAMES).fill(false);
    };
  }, [reducedMotion]);

  return (
    <section className="relative bg-[#082F26] text-[#FAF8F0] py-14 sm:py-16 border-b-2 border-[#C6A15B]/40 overflow-hidden">
      {reducedMotion ? (
        <img
          src="/frames/courses-hero/frame_000144.png"
          alt="Quran & Islamic Courses"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full block"
        />
      )}

      {/* Deep Emerald Overlay for crisp centered white/gold typography */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#082F26]/75 via-[#082F26]/60 to-[#082F26]/85 pointer-events-none"
        aria-hidden="true"
      />
      <FloatingGoldParticles />

      <div className="relative z-20">{children}</div>
    </section>
  );
}
