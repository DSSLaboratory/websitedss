// Satu pintu untuk GSAP. Semua gerak besar dilewati kalau pengunjung meminta gerak dikurangi.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
export const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Jalankan setelah loader logo hilang, supaya animasi pembuka tidak terlewat di baliknya. */
export const setelahLoader = (mulai: () => void) => {
  const el = document.getElementById('dss-loader');
  if (!el || el.hidden) return mulai();
  el.addEventListener('animationend', function selesai(e) {
    if (e.target !== el || !el.classList.contains('is-out')) return;
    el.removeEventListener('animationend', selesai);
    mulai();
  });
};
