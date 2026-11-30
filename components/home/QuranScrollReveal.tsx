"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CheckCircle2, Sparkles, ChevronDown, Sun, BookOpen } from "lucide-react";
import { FloatingGoldParticles } from "@/components/motion/MotionPrimitives";

gsap.registerPlugin(ScrollTrigger);

const TOTAL_FRAMES = 144;

function getFrameUrl(index: number): string {
  const num = String(index + 1).padStart(6, "0");
  return `/frames/quran-reveal/frame_${num}.png`;
}

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

type FrameSource = ImageBitmap | HTMLImageElement;

export function QuranScrollReveal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stage1Ref = useRef<HTMLDivElement>(null);
  const stage2Ref = useRef<HTMLDivElement>(null);
  const stage3Ref = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  const framesRef = useRef<(FrameSource | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const loadedRef = useRef<boolean[]>(new Array(TOTAL_FRAMES).fill(false));
  const lastDrawnIdxRef = useRef<number>(-1);

  const targetProgressRef = useRef<number>(0);
  const renderedProgressRef = useRef<number>(0);

  const canvasMetricsRef = useRef({
    w: 0,
    h: 0,
    drawX: 0,
    drawY: 0,
    drawW: 0,
    drawH: 0,
    imgW: 1280,
    imgH: 720,
  });

  const [initialReady, setInitialReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setInitialReady(true);
      return;
    }

    let cancelled = false;
    const isMobile = window.innerWidth < 768;
    const stride = isMobile ? 2 : 1;

    const getHeaderHeight = (): number => {
      const header = document.querySelector("header");
      return header ? Math.round(header.getBoundingClientRect().height) : 82;
    };

    const updateCanvasMetrics = (imgW = 1280, imgH = 720) => {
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
        drawX = window.innerWidth < 768 ? (targetW - drawW) * 0.72 : (targetW - drawW) / 2;
      }

      canvasMetricsRef.current = {
        w: targetW,
        h: targetH,
        drawX,
        drawY,
        drawW,
        drawH,
        imgW,
        imgH,
      };
      lastDrawnIdxRef.current = -1;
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

      if (drawIdx === lastDrawnIdxRef.current) return;

      const source = framesRef.current[drawIdx];
      if (!source) return;

      const m = canvasMetricsRef.current;
      if (m.w === 0 || m.h === 0) {
        updateCanvasMetrics();
      }

      const { w, h, drawX, drawY, drawW, drawH } = canvasMetricsRef.current;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(source, drawX, drawY, drawW, drawH);
      lastDrawnIdxRef.current = drawIdx;
    };

    const loadSingleFrame = (index: number): Promise<void> => {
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
            let source: FrameSource = img;
            if (typeof createImageBitmap === "function") {
              source = await createImageBitmap(img);
            }
            if (cancelled) {
              if ("close" in source && typeof source.close === "function") {
                source.close();
              }
              return;
            }
            framesRef.current[index] = source;
            loadedRef.current[index] = true;
            if (index === 0) {
              updateCanvasMetrics(img.naturalWidth || 1280, img.naturalHeight || 720);
              setInitialReady(true);
              drawFrame(0);
            }
          } catch {
            framesRef.current[index] = img;
            loadedRef.current[index] = true;
            if (index === 0) {
              updateCanvasMetrics(img.naturalWidth || 1280, img.naturalHeight || 720);
              setInitialReady(true);
              drawFrame(0);
            }
          }
          resolve();
        };
        img.onerror = () => resolve();
      });
    };

    const preloadSequence = async () => {
      await loadSingleFrame(0);

      const keyframes: number[] = [];
      for (let i = 0; i < TOTAL_FRAMES; i += 8) {
        if (i !== 0) keyframes.push(i);
      }
      keyframes.push(TOTAL_FRAMES - 1);
      await Promise.all(keyframes.map(loadSingleFrame));

      const remaining: number[] = [];
      for (let i = 0; i < TOTAL_FRAMES; i += stride) {
        if (!loadedRef.current[i]) remaining.push(i);
      }

      const BATCH_SIZE = 8;
      for (let i = 0; i < remaining.length; i += BATCH_SIZE) {
        if (cancelled) break;
        const batch = remaining.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(loadSingleFrame));
      }
    };

    updateCanvasMetrics();
    preloadSequence();

    const applyStageStyle = (
      el: HTMLDivElement | null,
      opacity: number,
      translateY: number
    ) => {
      if (!el) return;
      el.style.opacity = String(opacity);
      el.style.transform = `translate3d(0, ${translateY}px, 0)`;
      el.style.pointerEvents = opacity > 0.25 ? "auto" : "none";
    };

    const updateVisualsForProgress = (p: number) => {
      const rawIndex = Math.round(p * (TOTAL_FRAMES - 1));
      const clampedIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, rawIndex));
      const targetIndex =
        stride > 1
          ? Math.min(TOTAL_FRAMES - 1, Math.round(clampedIndex / stride) * stride)
          : clampedIndex;

      drawFrame(targetIndex);

      // Stage 1: Initial Hero (0.00 -> 0.30, fades out 0.22 -> 0.34)
      const s1Out = smoothStep(0.22, 0.34, p);
      applyStageStyle(stage1Ref.current, 1 - s1Out, -s1Out * 22);

      // Stage 2: Mid Illumination Story (fades in 0.30 -> 0.40, fades out 0.60 -> 0.70)
      const s2In = smoothStep(0.30, 0.40, p);
      const s2Out = smoothStep(0.60, 0.70, p);
      const s2Opacity = Math.max(0, s2In - s2Out);
      const s2Y = (1 - s2In) * 22 - s2Out * 22;
      applyStageStyle(stage2Ref.current, s2Opacity, s2Y);

      // Stage 3: Final Illuminated Quran CTA (fades in 0.66 -> 0.78, stays through 1.0)
      const s3In = smoothStep(0.66, 0.78, p);
      applyStageStyle(stage3Ref.current, s3In, (1 - s3In) * 22);

      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = String(Math.max(0, 1 - p / 0.1));
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
    };

    // Continuous 60fps+ ticker that smoothly lerps renderedProgress toward targetProgress
    const renderTick = () => {
      const target = targetProgressRef.current;
      const current = renderedProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) > 0.0004) {
        const next = current + diff * 0.24;
        renderedProgressRef.current = next;
        updateVisualsForProgress(next);
      } else if (current !== target) {
        renderedProgressRef.current = target;
        updateVisualsForProgress(target);
      }
    };

    gsap.ticker.add(renderTick);

    const ctx = gsap.context(() => {
      const scrollEnd = isMobile
        ? "+=135%"
        : window.innerWidth < 1024
        ? "+=170%"
        : "+=210%";

      const state = { progress: 0 };

      gsap.to(state, {
        progress: 1,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: () => `top ${getHeaderHeight()}px`,
          end: scrollEnd,
          pin: pinRef.current,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            targetProgressRef.current = self.progress;
          },
        },
      });
    }, containerRef);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    const handleResize = () => {
      updateCanvasMetrics();
      drawFrame(lastDrawnIdxRef.current >= 0 ? lastDrawnIdxRef.current : 0);
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelled = true;
      window.clearTimeout(refreshTimer);
      window.removeEventListener("resize", handleResize);
      gsap.ticker.remove(renderTick);
      ctx.revert();
      framesRef.current.forEach((src) => {
        if (src && "close" in src && typeof src.close === "function") {
          src.close();
        }
      });
      framesRef.current = new Array(TOTAL_FRAMES).fill(null);
      loadedRef.current = new Array(TOTAL_FRAMES).fill(false);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <section className="relative bg-[#123D32] text-[#FAF8F0] min-h-[540px] sm:min-h-[600px] flex items-center border-b-2 border-[#C6A15B]/40 overflow-hidden">
        <img
          src="/frames/quran-reveal/frame_000144.png"
          alt="Illuminated Holy Quran on a wooden Rehal in a peaceful mosque"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0A261E]/95 via-[#123D32]/75 to-transparent"
          aria-hidden="true"
        />
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
          <StageOneContent />
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      className="relative bg-[#0B261F] text-[#FAF8F0] border-b-2 border-[#C6A15B]/40"
    >
      <div
        ref={pinRef}
        className="relative w-full h-[calc(100vh-82px)] min-h-[480px] max-h-[820px] overflow-hidden bg-[#0B261F]"
      >
        {/* Canvas for 144-frame Scroll-Controlled Quran Reveal */}
        <canvas
          ref={canvasRef}
          aria-label="Scroll-controlled illumination of the Holy Quran"
          className="absolute inset-0 w-full h-full block"
        />

        {/* Emerald-to-Transparent Gradient for Left-Side Text Contrast */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#081F19]/90 via-[#0B261F]/50 to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Subtle Floating Golden Dust Particles */}
        <FloatingGoldParticles />

        {/* Loading Indicator (only until Frame 1 is ready) */}
        {!initialReady && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0B261F] text-[#FAF8F0] gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-[#C6A15B]/30 border-t-[#C6A15B] animate-spin" />
            <p className="text-xs uppercase tracking-[0.22em] text-[#C6A15B]">
              Preparing Quran Reveal...
            </p>
          </div>
        )}

        {/* Animated Scroll Storytelling Stages */}
        <div className="relative z-20 max-w-7xl w-full h-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
          <div className="relative w-full max-w-xl lg:max-w-[48%] min-h-[340px] sm:min-h-[380px] flex items-center">
            {/* STAGE 1: Initial Hero */}
            <div
              ref={stage1Ref}
              className="w-full will-change-transform"
              style={{ opacity: 1 }}
            >
              <StageOneContent />
            </div>

            {/* STAGE 2: Golden Rays / 1-on-1 Personal Guidance */}
            <div
              ref={stage2Ref}
              className="absolute inset-x-0 w-full will-change-transform space-y-4"
              style={{ opacity: 0, pointerEvents: "none" }}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#123D32]/90 border border-[#C6A15B]/60 text-xs font-medium text-[#C6A15B]">
                <Sun className="w-3.5 h-3.5" />
                <span>Illuminating Hearts Worldwide</span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[46px] font-bold leading-[1.12] text-[#FAF8F0]">
                Guided 1-on-1 by Qualified Male &amp; Female Teachers
              </h2>
              <p className="text-sm sm:text-base text-[#FAF8F0]/90 leading-relaxed">
                From Noorani Qaida and Tajweed to Hifz-ul-Quran—structured, patient
                lessons tailored to your pace in your local time zone across India, UK,
                USA, UAE, Saudi Arabia, Canada &amp; Australia.
              </p>
            </div>

            {/* STAGE 3: Full Illumination / Final CTA */}
            <div
              ref={stage3Ref}
              className="absolute inset-x-0 w-full will-change-transform space-y-4"
              style={{ opacity: 0, pointerEvents: "none" }}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#123D32]/90 border border-[#C6A15B]/60 text-xs font-medium text-[#C6A15B]">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Secure Your Dunya &amp; Akhirah.</span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-[46px] font-bold leading-[1.12] text-[#FAF8F0]">
                Begin Your Beautiful Quran Journey Today
              </h2>
              <p className="text-sm sm:text-base text-[#FAF8F0]/90 leading-relaxed">
                Experience our teaching quality firsthand with a complimentary 1-on-1
                trial assessment—with parent safeguarding and zero obligation.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/free-trial"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold bg-[#C6A15B] text-[#123D32] hover:bg-[#DFC388] shadow-lg transition-all whitespace-nowrap"
                >
                  BOOK YOUR FREE TRIAL CLASS
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold border border-[#C6A15B]/70 bg-[#123D32]/70 text-[#FAF8F0] hover:bg-[#185B45]/85 transition-all whitespace-nowrap"
                >
                  VIEW TUITION PLANS
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Cue */}
        <div
          ref={scrollHintRef}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-0.5 text-[10px] uppercase tracking-[0.2em] text-[#C6A15B] pointer-events-none"
        >
          <span>Scroll to Illuminate</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </div>

        {/* Antique Gold Scroll Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#123D32]/60 z-20">
          <div
            ref={progressBarRef}
            className="h-full bg-gradient-to-r from-[#C6A15B] via-[#E7CE93] to-[#C6A15B] origin-left"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </section>
  );
}

function StageOneContent() {
  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#123D32]/85 border border-[#C6A15B]/60 text-[11px] sm:text-xs font-medium text-[#FAF8F0] backdrop-blur-sm">
        <Sparkles className="w-3.5 h-3.5 text-[#C6A15B]" />
        <span>Secure Your Dunya &amp; Akhirah.</span>
      </div>

      <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-[46px] font-bold leading-[1.1] tracking-tight text-[#FAF8F0] drop-shadow-sm">
        Learn Quran Online From Anywhere in the World
      </h1>

      <p className="text-base sm:text-xl font-serif-display text-[#C6A15B] font-semibold tracking-wide">
        &ldquo;Your Time. Your Pace. Your Quran Journey.&rdquo;
      </p>

      <p className="text-xs sm:text-sm text-[#FAF8F0]/90 leading-relaxed max-w-lg">
        Connect with qualified Quran teachers and learn the Holy Quran from the comfort
        of your home. Choose your preferred teacher, select flexible class timings and
        begin your beautiful journey of Quran learning.
      </p>

      <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
        <Link
          href="/free-trial"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold bg-[#C6A15B] text-[#123D32] hover:bg-[#DFC388] shadow-lg transition-all whitespace-nowrap"
        >
          BOOK YOUR FREE TRIAL CLASS
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          href="/courses"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold border border-[#C6A15B]/70 bg-[#123D32]/65 backdrop-blur-sm text-[#FAF8F0] hover:bg-[#185B45]/80 transition-all whitespace-nowrap"
        >
          EXPLORE OUR COURSES
        </Link>
      </div>

      <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] sm:text-xs text-[#FAF8F0]/85">
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A15B]" />
          1-on-1 Live Classes
        </span>
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A15B]" />
          Male &amp; Female Teachers
        </span>
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A15B]" />
          Child Safeguarding First
        </span>
      </div>
    </div>
  );
}
