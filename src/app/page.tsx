'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Scene from '@/components/Scene';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
      setTimeout(() => ScrollTrigger.refresh(), 50);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // ─── HERO ENTRANCE (SCROLL-DRIVEN) ─────────────────────────────────────────
    const heroSection = document.getElementById('hero-section');
    if (heroSection) {
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#hero-section',
          start: 'top top',
          end: '+=400%', // 4 screens to scroll through the animation
          pin: true,
          scrub: 1, // Smooth scrub
          invalidateOnRefresh: true,
        }
      });

      // STEP 1: Dark Base State
      gsap.set('#hero-phone-wrapper', { scale: 1, rotationY: -5 });
      
      const filterProxy = { br: 0, ct: 0.9 };
      const heroImg = document.getElementById('hero-main-image');
      if (heroImg) heroImg.style.filter = `brightness(0) contrast(0.9)`;

      // STEP 2 & 3: Moving Specular Light + Material Reveal (0% → 50%)
      heroTl.to('#hero-light-sweep', {
        backgroundPosition: '0% 0',
        duration: 0.5,
        ease: 'none'
      }, 0);

      heroTl.to(filterProxy, {
        br: 1,
        ct: 1.1,
        duration: 0.5,
        ease: 'none',
        onUpdate: () => {
          if (heroImg) {
            heroImg.style.filter = `brightness(${filterProxy.br}) contrast(${filterProxy.ct})`;
          }
        }
      }, 0);

      // STEP 4: Full Visibility + Depth (50% → 65%)
      heroTl.to('#hero-phone-wrapper', {
        scale: 1.08,
        rotationY: 0,
        duration: 0.15,
        ease: 'power2.out'
      }, 0.5);

      // STEP 5: Text Entry (65% → 80%)
      heroTl.fromTo('.hero-title',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
        0.65
      );
      heroTl.fromTo('.hero-subtitle',
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out' },
        0.70
      );

      // STEP 6: Micro Motion (80% → 90%)
      heroTl.to('#hero-phone-wrapper', {
        y: -5,
        scale: 1.10,
        duration: 0.1,
        ease: 'sine.inOut'
      }, 0.8);

      // STEP 7: Exit (90% → 100%)
      heroTl.to('#hero-phone-wrapper', {
        scale: 1.2,
        y: -40,
        duration: 0.1,
        ease: 'power2.in'
      }, 0.9);
      heroTl.to('.hero-title, .hero-subtitle', {
        opacity: 0,
        y: -20,
        duration: 0.1,
        ease: 'power2.in'
      }, 0.9);
    }

    // ─── SCROLL-SECTION TEXT REVEALS ──────────────────────────────────────────
    const sections = gsap.utils.toArray('.scroll-section') as HTMLElement[];
    sections.forEach((section) => {
      const texts = section.querySelectorAll('.reveal-text');
      gsap.fromTo(texts,
        { autoAlpha: 0, y: 80, filter: 'blur(10px)' },
        {
          autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.2, stagger: 0.1, ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 75%', end: 'top 25%', scrub: 1 }
        }
      );
      gsap.to(texts, {
        autoAlpha: 0, y: -80, filter: 'blur(10px)', duration: 1.2, ease: 'power3.in',
        scrollTrigger: { trigger: section, start: 'bottom 75%', end: 'bottom 25%', scrub: 1 }
      });
    });

    // ─── 360° ROTATION ────────────────────────────────────────────────────────
    const rotCanvas = document.getElementById('rotation-canvas') as HTMLCanvasElement;
    const rotSection = document.getElementById('rotation-section');
    if (rotCanvas && rotSection) {
      const rotCtx = rotCanvas.getContext('2d');
      const FRAME_COUNT = 240;
      const rotImages: HTMLImageElement[] = [];
      const rotSeq = { frame: 0 };
      let rotLoaded = 0;

      const renderRot = () => {
        if (!rotCtx || !rotImages[rotSeq.frame]) return;
        const img = rotImages[rotSeq.frame];
        if (rotCanvas.width !== img.naturalWidth) {
          rotCanvas.width = img.naturalWidth;
          rotCanvas.height = img.naturalHeight;
        }
        rotCtx.fillStyle = '#000000';
        rotCtx.fillRect(0, 0, rotCanvas.width, rotCanvas.height);
        // Slight zoom to remove watermark
        const zoom = 0.03;
        rotCtx.drawImage(img, 
          -img.naturalWidth * zoom, -img.naturalHeight * zoom, 
          img.naturalWidth * (1 + zoom * 2), img.naturalHeight * (1 + zoom * 2)
        );
      };

      ScrollTrigger.create({
        id: 'rotation-st',
        trigger: '#rotation-section',
        start: 'top top',
        end: '+=400%',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 1.5,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const frameIndex = Math.min(Math.floor(self.progress * FRAME_COUNT), FRAME_COUNT - 1);
          if (rotSeq.frame !== frameIndex) { rotSeq.frame = frameIndex; renderRot(); }
          const opacity = self.progress > 0.98 ? Math.max(0, 1 - (self.progress - 0.98) * 50) : 1;
          gsap.set([rotCanvas, '.rotation-label'], {
            opacity,
            filter: opacity < 1 ? `blur(${(1 - opacity) * 10}px)` : 'blur(0px)'
          });
        }
      });

      renderRot();

      for (let i = 0; i < FRAME_COUNT; i++) {
        const img = new Image();
        img.onload = () => {
          rotLoaded++;
          if (rotLoaded === 1) renderRot();
          if (rotLoaded === FRAME_COUNT) ScrollTrigger.refresh();
        };
        img.src = `/assets/360-sequence/ezgif-frame-${(i + 1).toString().padStart(3, '0')}.jpg`;
        rotImages.push(img);
      }
    }

    // ─── SPECIFICATIONS SECTION ───────────────────────────────────────────────
    const specsSection = document.getElementById('apple-specs-section');
    const vertCanvas = document.getElementById('vertical-canvas') as HTMLCanvasElement;
    if (specsSection && vertCanvas) {
      const vertCtx = vertCanvas.getContext('2d');
      const vertFrameCount = 240;
      const vertImages: HTMLImageElement[] = [];
      const vertSeq = { frame: 0 };
      let vertLoaded = 0;

      const renderVert = () => {
        const frameIndex = Math.floor(vertSeq.frame);
        if (!vertCtx || !vertImages[frameIndex]) return;
        const img = vertImages[frameIndex];
        if (vertCanvas.width !== img.naturalWidth) {
          vertCanvas.width = img.naturalWidth;
          vertCanvas.height = img.naturalHeight;
        }
        vertCtx.clearRect(0, 0, vertCanvas.width, vertCanvas.height);
        // Slight zoom to remove watermark
        const zoom = 0.03;
        vertCtx.drawImage(img, 
          -img.naturalWidth * zoom, -img.naturalHeight * zoom, 
          img.naturalWidth * (1 + zoom * 2), img.naturalHeight * (1 + zoom * 2)
        );
      };

      for (let i = 0; i < vertFrameCount; i++) {
        const img = new Image();
        img.onload = () => {
          vertLoaded++;
          if (vertLoaded === 1) renderVert();
          if (vertLoaded === vertFrameCount) ScrollTrigger.refresh();
        };
        img.src = `/assets/vertical-jpg/ezgif-frame-${(i + 1).toString().padStart(3, '0')}.jpg`;
        vertImages.push(img);
      }

      const specsTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#apple-specs-section',
          pin: true,
          pinSpacing: true,
          start: 'top top',
          end: '+=600%',      // long pin = long scroll = smooth rotation
          scrub: 1.5,
          invalidateOnRefresh: true,
        }
      });

      // ① Header fades in
      specsTl.fromTo('.specs-header',
        { autoAlpha: 0, y: 50, filter: 'blur(10px)' },
        { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.08, ease: 'power3.out' },
        0
      );

      // ② Canvas reveal + vertical spin
      specsTl
        .fromTo(vertCanvas,
          { opacity: 0, scale: 0.82, filter: 'blur(18px)' },
          { opacity: 1, scale: 1,    filter: 'blur(0px)',
            duration: 0.1, ease: 'power2.out' },
          0.02
        )
        // Full sequence synced to the entire scroll duration
        .to(vertSeq, {
          frame: vertFrameCount - 1,
          ease: 'none',
          onUpdate: renderVert,
          duration: 1,   // 1 = full normalized timeline = full scroll
        }, 0);

      // ③ Spec categories stagger in as user scrolls
      const specCats = document.querySelectorAll('.spec-category');
      const step = 0.65 / Math.max(specCats.length, 1);
      specCats.forEach((cat, i) => {
        specsTl.fromTo(cat,
          { autoAlpha: 0, x: -30, filter: 'blur(6px)' },
          { autoAlpha: 1, x: 0,   filter: 'blur(0px)', duration: step * 0.65, ease: 'power2.out' },
          0.1 + i * step
        );
        const line = cat.querySelector('.spec-line');
        if (line) {
          specsTl.fromTo(line,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: step * 0.5, ease: 'power2.inOut' },
            0.1 + i * step
          );
        }
      });

      // ④ Fade everything out at end
      const exitStart = 0.1 + specCats.length * step + 0.08;
      specsTl.to(['#apple-specs-section .specs-header', '#vertical-canvas', ...Array.from(specCats)], {
        autoAlpha: 0, y: -30, filter: 'blur(8px)',
        duration: 0.08, stagger: 0.01, ease: 'power2.in'
      }, exitStart);
    }

    // ─── CAMERA LENSES SECTION ────────────────────────────────────────────────
    const cameraSection = document.getElementById('camera-section');
    const canvas = document.getElementById('exploded-canvas') as HTMLCanvasElement;
    if (canvas && cameraSection) {
      const context = canvas.getContext('2d');
      const frameCount = 240;
      const currentFrame = (index: number) =>
        `/assets/iphone-sequence/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`;

      const images: HTMLImageElement[] = [];
      const imageSeq = { frame: 0 };
      let loadedCount = 0;

      const render = () => {
        if (!context || !images[imageSeq.frame]) return;
        const img = images[imageSeq.frame];
        if (canvas.width !== img.naturalWidth) {
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
        }
        context.fillStyle = '#000000';
        context.fillRect(0, 0, canvas.width, canvas.height);
        // Slight zoom to remove watermark
        const zoom = 0.03;
        context.drawImage(img, 
          -img.naturalWidth * zoom, -img.naturalHeight * zoom, 
          img.naturalWidth * (1 + zoom * 2), img.naturalHeight * (1 + zoom * 2)
        );
      };

      for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.onload = () => {
          loadedCount++;
          if (loadedCount === 1) render();
          if (loadedCount === frameCount) ScrollTrigger.refresh();
        };
        img.src = currentFrame(i);
        images.push(img);
      }

      const cameraTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#camera-section',
          pin: true, pinSpacing: true,
          start: 'top top', end: '+=200%', scrub: 1.5,
        }
      });

      cameraTl
        .fromTo(canvas,
          { opacity: 0, scale: 0.95, filter: 'blur(10px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.1, ease: 'power2.out' }, 0)
        .to(imageSeq, { frame: frameCount - 1, snap: 'frame', ease: 'none', onUpdate: render, duration: 0.8 }, 0.1);

      const cameraTexts = cameraSection.querySelectorAll('.camera-reveal-text');
      cameraTl
        .fromTo(cameraTexts,
          { autoAlpha: 0, y: 50, filter: 'blur(10px)' },
          { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.15, stagger: 0.05, ease: 'power2.out' }, 0.1)
        .to(cameraTexts, { autoAlpha: 0, y: -50, filter: 'blur(10px)', duration: 0.15, ease: 'power2.in' }, 0.85)
        .to(canvas, { autoAlpha: 0, filter: 'blur(20px)', scale: 1.1, duration: 0.1, ease: 'power2.in' }, 0.9);
    }

    // ─── THREE PHONES REVEAL ──────────────────────────────────────────────────
    const threePhonesSection = document.getElementById('three-phones-section');
    if (threePhonesSection) {
      const phonesTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#three-phones-section',
          pin: true, pinSpacing: true,
          start: 'top top', end: '+=250%', scrub: 1.5,
        }
      });

      phonesTl
        .to('.three-phones-title', { autoAlpha: 1, y: -20, duration: 0.5, stagger: 0.2, ease: 'power2.out' }, 0)
        .to('#phone-container-1', { z: 0, rotationY: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power2.out' }, 0.5)
        .to('#phone-container-2', { z: 0, rotationY: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power2.out' }, 1)
        .to('#phone-container-3', { z: 0, rotationY: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'power2.out' }, 1.5)
        .to(['.three-phones-title', '#phone-container-1', '#phone-container-2', '#phone-container-3'], {
          opacity: 0, filter: 'blur(10px)', y: -50, duration: 0.5, ease: 'power2.in'
        }, '+=0.5');
    }

    // ─── PROCESSOR CHIP SECTION ────────────────────────────────────────────────
    const chipSection = document.getElementById('chip-section');
    const chipCanvas = document.getElementById('chip-canvas') as HTMLCanvasElement;
    if (chipCanvas && chipSection) {
      const chipCtx = chipCanvas.getContext('2d');
      const chipFrameCount = 240;
      const chipImages: HTMLImageElement[] = [];
      const chipSeq = { frame: 0 };
      let chipLoaded = 0;

      const renderChip = () => {
        if (!chipCtx || !chipImages[chipSeq.frame]) return;
        const img = chipImages[chipSeq.frame];
        if (chipCanvas.width !== img.naturalWidth) {
          chipCanvas.width = img.naturalWidth;
          chipCanvas.height = img.naturalHeight;
        }
        chipCtx.fillStyle = '#000000';
        chipCtx.fillRect(0, 0, chipCanvas.width, chipCanvas.height);
        // Slight zoom to remove watermark
        const zoom = 0.03;
        chipCtx.drawImage(img, 
          -img.naturalWidth * zoom, -img.naturalHeight * zoom, 
          img.naturalWidth * (1 + zoom * 2), img.naturalHeight * (1 + zoom * 2)
        );
      };

      for (let i = 0; i < chipFrameCount; i++) {
        const img = new Image();
        img.onload = () => {
          chipLoaded++;
          if (chipLoaded === 1) renderChip();
          if (chipLoaded === chipFrameCount) ScrollTrigger.refresh();
        };
        img.src = `/assets/chip-jpg/ezgif-frame-${(i + 1).toString().padStart(3, '0')}.jpg`;
        chipImages.push(img);
      }

      const chipTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#chip-section',
          pin: true,
          pinSpacing: true,
          start: 'top top',
          end: '+=200%',
          scrub: 1.5,
          invalidateOnRefresh: true,
        }
      });

      chipTl
        .fromTo(chipCanvas,
          { opacity: 0, scale: 0.95, filter: 'blur(10px)' },
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.1, ease: 'power2.out' }, 0)
        .to(chipSeq, { frame: chipFrameCount - 1, snap: 'frame', ease: 'none', onUpdate: renderChip, duration: 0.8 }, 0.1);

      const chipTexts = chipSection.querySelectorAll('.chip-reveal-text');
      chipTl
        .fromTo(chipTexts,
          { autoAlpha: 0, y: 50, filter: 'blur(10px)' },
          { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.15, stagger: 0.05, ease: 'power2.out' }, 0.1)
        .to(chipTexts, { autoAlpha: 0, y: -50, filter: 'blur(10px)', duration: 0.15, ease: 'power2.in' }, 0.85)
        .to(chipCanvas, { autoAlpha: 0, filter: 'blur(20px)', scale: 1.1, duration: 0.1, ease: 'power2.in' }, 0.9);
    }

  }, []);

  // ─── SPEC DATA ────────────────────────────────────────────────────────────
  const specs = [
    {
      category: 'Display',
      label: '6.9" Super Retina XDR',
      value: '2868 × 1320',
      detail: 'ProMotion 120Hz always-on display. Peak brightness 2000 nits.',
      icon: '◼',
    },
    {
      category: 'Chip',
      label: 'A19 Pro Bionic',
      value: '3nm',
      detail: 'The fastest chip ever in a smartphone. Neural Engine with 38 TOPS.',
      icon: '⬡',
    },
    {
      category: 'Camera',
      label: '48MP Fusion Camera',
      value: '5× Optical Zoom',
      detail: 'Tetraprism telephoto. 48MP Ultra Wide. Studio-quality three-mic array.',
      icon: '◎',
    },
    {
      category: 'Battery',
      label: 'All-day battery',
      value: '35 hours',
      detail: 'Video streaming up to 35 hours. MagSafe & 15W Qi2 wireless charging.',
      icon: '▮',
    },
    {
      category: 'Build',
      label: 'Grade 5 Titanium',
      value: 'Ceramic Shield',
      detail: 'Strongest iPhone glass ever, front and back. IP68 rated to 6 metres.',
      icon: '◈',
    },
  ];

  return (
    <main ref={containerRef} className="relative w-full bg-[#000000] selection:bg-white selection:text-black overflow-x-hidden">
      {/* Premium Loader */}
      {loading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#000000]">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-2 border-white/20 border-t-white rounded-full animate-spin mb-4" />
            <p className="text-white font-medium tracking-widest text-sm uppercase opacity-50">Apple Intelligence</p>
          </div>
        </div>
      )}

      <div className="relative z-10 w-full">

        {/* ── SECTION 1: HERO (Cinematic Scroll-Driven) ──────────────────────── */}
        <section id="hero-section" className="relative w-full h-screen bg-[#000000] overflow-hidden z-10 flex flex-col items-center justify-center">
          <div className="w-full h-full flex flex-col items-center justify-center perspective-[1200px]">
            
            {/* Phone Container */}
            <div id="hero-phone-wrapper" className="relative w-screen h-full z-10 will-change-transform transform-gpu flex items-center justify-center">
              
              {/* Layered Lighting System Wrapper (NO MASK-IMAGE WIPES) */}
              <div 
                id="hero-reveal-container" 
                className="absolute inset-0 flex items-center justify-center overflow-hidden mix-blend-screen"
              >
                {/* 1. Base phone image */}
                <img
                  id="hero-main-image"
                  src="/assets/white.jpeg"
                  alt="iPhone 17 Pro White"
                  className="hero-image -rotate-90 object-contain"
                  style={{ height: '100vw', width: 'auto', maxWidth: 'none', filter: 'brightness(0) contrast(0.9)' }}
                />
                
                {/* 2. Moving light overlay */}
                <div 
                  id="hero-light-sweep"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundImage: 'linear-gradient(110deg, transparent 0%, transparent 45%, rgba(255,255,255,0.7) 48%, rgba(255,255,255,1) 50%, rgba(255,255,255,0.7) 52%, transparent 55%, transparent 100%)',
                    backgroundSize: '400% 100%',
                    backgroundPosition: '100% 0', // Starts fully hidden on the left
                    backgroundRepeat: 'no-repeat',
                    mixBlendMode: 'screen'
                  }}
                />
              </div>
            </div>
            {/* Text Layer */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none">
              <h1 className="hero-title text-black text-6xl md:text-[120px] font-bold tracking-tighter text-center opacity-0 transform translate-y-[20px]" style={{ color: '#000000' }}>
                iPhone 17 Pro
              </h1>
              <p className="hero-subtitle text-black mt-4 text-2xl md:text-4xl font-medium tracking-tight opacity-0 transform translate-y-[20px]" style={{ color: '#000000' }}>
                A revolution in pure clarity.
              </p>
            </div>
          </div>
        </section>

        {/* ── SECTION 2: 360° ROTATION ─────────────────────────────────────── */}
        <section id="rotation-section" className="relative w-full h-screen bg-[#000000] z-20 flex flex-col items-center justify-center">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[400px] h-[400px] rounded-full bg-white/5 blur-[100px]" />
          </div>
          <div className="rotation-label absolute top-[12%] text-center w-full pointer-events-none z-10">
            <p className="text-[#a1a1a6] text-sm font-semibold tracking-[0.3em] uppercase mb-3">Design</p>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tighter text-white">Every angle. Perfected.</h2>
          </div>
          <div className="relative w-full max-w-[700px] mx-auto flex items-center justify-center">
            <canvas
              id="rotation-canvas"
              className="w-full h-auto object-contain will-change-transform"
              style={{ transform: 'translateZ(0)', mixBlendMode: 'screen' }}
            />
          </div>
        </section>

        {/* ── SECTION 3: SPECIFICATIONS — LARGE PHONE + VERTICAL 360° SPIN ── */}
        <section
          id="apple-specs-section"
          className="relative w-full h-screen bg-[#000000] z-20 overflow-hidden"
        >
          {/* Warm ambient glow behind the phone */}
          <div className="absolute right-0 top-0 w-[55%] h-full pointer-events-none">
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[700px] blur-[140px] opacity-[0.12] rounded-full"
              style={{ background: 'radial-gradient(ellipse, #d97920 0%, transparent 65%)' }}
            />
          </div>

          {/* Full-height two-column layout */}
          <div className="relative z-10 w-full h-full flex flex-row">

            {/* ── LEFT PANEL: Header + Spec categories ── */}
            <div className="w-[45%] h-full flex flex-col justify-center pl-10 md:pl-16 lg:pl-20 pr-4">

              {/* Header */}
              <div className="specs-header mb-4 md:mb-6">
                <p className="text-[#636366] text-[10px] md:text-xs font-bold tracking-[0.4em] uppercase mb-2">
                  Technical Specifications
                </p>
                <h2
                  className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter leading-[0.95]"
                  style={{
                    background: 'linear-gradient(145deg, #ffffff 20%, #555 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  The specs<br />that define Pro.
                </h2>
              </div>

              {/* Spec category rows */}
              <div className="flex flex-col">
                {specs.map((spec, i) => (
                  <div key={i} className="spec-category">
                    {/* Draw-on divider line */}
                    <div
                      className="spec-line w-full h-px mb-4 md:mb-5"
                      style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.05) 100%)' }}
                    />
                    <div className="grid grid-cols-1 lg:grid-cols-[85px_auto_1fr] items-center gap-3 lg:gap-6 pb-4 md:pb-5">
                      {/* Category tag */}
                      <span className="text-[10px] md:text-xs font-bold tracking-[0.35em] uppercase text-[#c2c2c6]">
                        {spec.category}
                      </span>
                      {/* Value — large, dominant */}
                      <span
                        className="text-2xl lg:text-3xl font-bold tracking-tight pr-4"
                        style={{
                          background: 'linear-gradient(135deg, #ffffff 30%, #999 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          backgroundClip: 'text',
                        }}
                      >
                        {spec.value}
                      </span>
                      {/* Detail on the right */}
                      <p className="text-xs md:text-sm text-[#e5e5ea] leading-relaxed font-medium lg:text-right">
                        {spec.detail}
                      </p>
                    </div>
                  </div>
                ))}
                {/* Bottom border */}
                <div
                  className="w-full h-px"
                  style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 100%)' }}
                />
              </div>
            </div>

            {/* ── RIGHT PANEL: Large rotating phone canvas ── */}
            <div
              className="w-[55%] h-full flex items-center justify-center relative"
            >
              <div
                className="flex items-center justify-center will-change-transform"
                style={{
                  width: 'clamp(350px, 45vw, 800px)',
                }}
              >
                <canvas
                  id="vertical-canvas"
                  className="w-full h-auto object-contain"
                  style={{ transform: 'translateZ(0)', mixBlendMode: 'screen', background: 'transparent' }}
                />
              </div>
            </div>

          </div>
        </section>

        {/* ── SECTION 4: CAMERA LENSES (EXPLODED VIEW) ─────────────────────── */}
        <section id="camera-section" className="relative w-full h-screen z-20 bg-[#000000]">
          <div className="w-full h-full flex flex-row items-center justify-between px-8 md:px-32 pointer-events-none overflow-hidden">
            <div className="hidden md:flex w-[45%] h-full items-center justify-center relative">
              <div className="relative w-full aspect-[3/4] max-h-[80vh] flex items-center justify-center will-change-transform">
                <canvas
                  id="exploded-canvas"
                  style={{ transform: 'translateZ(0)', mixBlendMode: 'screen', background: 'transparent' }}
                  className="w-full h-auto object-contain will-change-transform"
                />
              </div>
            </div>
            <div className="w-full md:w-[45%] text-left">
              <h2
                className="camera-reveal-text opacity-0 text-5xl md:text-8xl font-semibold tracking-tighter leading-[1.1] will-change-transform"
                style={{ transform: 'translateZ(0)' }}
              >
                Pro camera.<br /> Pure magic.
              </h2>
              <p
                className="camera-reveal-text opacity-0 mt-8 text-xl md:text-3xl text-[#a1a1a6] font-medium leading-relaxed will-change-transform"
                style={{ transform: 'translateZ(0)' }}
              >
                Our most advanced 48MP main camera setup. Capture details previously invisible to the naked eye. Welcome to cinematic brilliance in your pocket.
              </p>
            </div>
          </div>
        </section>

        {/* ── SECTION 5: THREE PHONES REVEAL ──────────────────────────────── */}
        <section id="three-phones-section" className="relative w-full h-screen bg-[#000000] z-30 overflow-hidden flex flex-col items-center justify-center pointer-events-none">
          <div className="absolute top-[15%] text-center w-full z-10 pointer-events-none">
            <h2 className="three-phones-title opacity-0 text-5xl md:text-7xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-[#666]">
              Beauty in every finish.
            </h2>
            <p className="three-phones-title opacity-0 mt-4 text-xl md:text-2xl text-[#a1a1a6] font-medium">
              Titanium. Stronger and lighter.
            </p>
          </div>
          <div className="w-full max-w-[1200px] h-[65vh] mt-[8vh] flex flex-row items-end justify-center gap-6 md:gap-12 pointer-events-auto" style={{ perspective: '1200px' }}>
            <div id="phone-container-1" className="w-[28%] h-[90%] relative will-change-transform overflow-hidden rounded-[2.5rem] bg-[#000000]" style={{ transform: 'translateZ(-600px) rotateY(15deg)', filter: 'blur(24px)', opacity: 0 }}>
              <img src="/assets/white.jpeg" className="absolute inset-0 w-full h-full object-contain object-center scale-110" style={{ filter: 'brightness(0.9) contrast(1.2)' }} alt="iPhone 17 Pro White Titanium" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-6 inset-x-0 text-center z-10">
                <span className="text-white/80 text-sm font-medium tracking-wider uppercase">White Titanium</span>
              </div>
            </div>
            <div id="phone-container-2" className="w-[30%] h-full relative will-change-transform z-20 overflow-hidden rounded-[2.5rem] bg-[#000000]" style={{ transform: 'translateZ(-600px) rotateY(0deg)', filter: 'blur(24px)', opacity: 0 }}>
              <img src="/assets/orange.jpeg" className="absolute inset-0 w-full h-full object-contain object-center scale-110" style={{ filter: 'brightness(0.9) contrast(1.2)' }} alt="iPhone 17 Pro Desert Titanium" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-6 inset-x-0 text-center z-10">
                <span className="text-white/80 text-sm font-medium tracking-wider uppercase">Desert Titanium</span>
              </div>
            </div>
            <div id="phone-container-3" className="w-[28%] h-[90%] relative will-change-transform overflow-hidden rounded-[2.5rem] bg-[#000000]" style={{ transform: 'translateZ(-600px) rotateY(-15deg)', filter: 'blur(24px)', opacity: 0 }}>
              <img src="/assets/blue.jpeg" className="absolute inset-0 w-full h-full object-contain object-center scale-110" style={{ filter: 'brightness(0.9) contrast(1.2)' }} alt="iPhone 17 Pro Blue Titanium" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-6 inset-x-0 text-center z-10">
                <span className="text-white/80 text-sm font-medium tracking-wider uppercase">Blue Titanium</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 6: PROCESSOR / CHIP SECTION ──────────────────────────── */}
        <section id="chip-section" className="relative w-full h-screen z-20 bg-[#000000]">
          <div className="w-full h-full flex flex-col md:flex-row items-center justify-between px-8 md:px-32 pointer-events-none overflow-hidden">
            <div className="w-full md:w-[45%] text-left z-10">
              <p className="chip-reveal-text opacity-0 text-[#a1a1a6] text-sm md:text-base font-bold tracking-[0.3em] uppercase mb-4">
                A19 Pro Chip
              </p>
              <h2
                className="chip-reveal-text opacity-0 text-5xl md:text-8xl font-semibold tracking-tighter leading-[1.1] will-change-transform"
                style={{ transform: 'translateZ(0)' }}
              >
                Mind-blowing<br />performance.
              </h2>
              <p
                className="chip-reveal-text opacity-0 mt-8 text-xl md:text-3xl text-[#a1a1a6] font-medium leading-relaxed will-change-transform"
                style={{ transform: 'translateZ(0)' }}
              >
                The new A19 Pro Bionic powers next-level photography and computational performance with a massive leap backward in power consumption.
              </p>
            </div>
            <div className="hidden md:flex w-[45%] h-full items-center justify-center relative">
              <div className="relative w-full aspect-[3/4] max-h-[80vh] flex items-center justify-center will-change-transform">
                <canvas
                  id="chip-canvas"
                  style={{ transform: 'translateZ(0)', mixBlendMode: 'screen', background: 'transparent' }}
                  className="w-full h-auto object-contain will-change-transform scale-110"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ── OUTRO ────────────────────────────────────────────────────────── */}
        <section className="relative w-full h-screen flex flex-col items-center justify-center z-10 bg-[#000000] pointer-events-auto">
          <h2 className="text-6xl md:text-[100px] font-bold tracking-tighter mb-12">
            Pro. Beyond.
          </h2>
          <button className="px-10 py-5 bg-white text-black rounded-full font-semibold text-xl hover:bg-gray-200 transition-colors transform hover:scale-105 active:scale-95 duration-200">
            Buy Now
          </button>
        </section>

      </div>
    </main>
  );
}
