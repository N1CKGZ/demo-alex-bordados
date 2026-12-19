import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { CRAFT_CAPTIONS } from '../data/garments';

gsap.registerPlugin(ScrollTrigger, SplitText);

export function initChoreography() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // Smooth scroll only on desktop fine-pointer without reduced-motion
  if (!prefersReduced && finePointer) {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Scrolled header elevation
  const header = document.getElementById('site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Subtle hero typography choreography
  if (!prefersReduced) {
    const heroTitle = document.querySelector<HTMLElement>('[data-split-hero]');
    if (heroTitle) {
      const split = new SplitText(heroTitle, { type: 'words' });
      gsap.from(split.words, {
        y: 16,
        opacity: 0,
        duration: 0.65,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }

    gsap.from('.hero-photo-frame', {
      y: 18,
      opacity: 0,
      duration: 0.75,
      delay: 0.12,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }

  // Dark workshop chapter switcher
  const chapterBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.craft-chapter'));
  const stagePhotos = Array.from(document.querySelectorAll<HTMLImageElement>('.craft-photo'));
  const captionEl = document.getElementById('craft-stage-caption');
  const counterEl = document.getElementById('craft-stage-counter');

  function activateChapter(index: number) {
    chapterBtns.forEach((btn, idx) => {
      const active = idx === index;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    stagePhotos.forEach((img, idx) => {
      img.classList.toggle('is-active', idx === index);
    });

    if (captionEl && CRAFT_CAPTIONS[index]) {
      captionEl.textContent = CRAFT_CAPTIONS[index];
    }
    if (counterEl) {
      counterEl.textContent = `${index + 1} / ${CRAFT_CAPTIONS.length}`;
    }
  }

  chapterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.chapter ?? 0);
      activateChapter(idx);
    });
  });
}
