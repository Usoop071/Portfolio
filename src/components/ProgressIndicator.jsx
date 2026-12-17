import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  { id: 'journey', no: '01', label: 'LINUX' },
  { id: 'web', no: '02', label: 'WEB' },
  { id: 'projects', no: '03', label: 'BLOCKSORT' },
  { id: 'infrastructure', no: '04', label: 'INFRASTRUCTURE' },
  { id: 'about', no: '05', label: 'EXPLORING' },
  { id: 'contact', no: '06', label: 'NEXT CHAPTER' },
];

/**
 * Small fixed route meter (desktop only) that mirrors the thread's progress.
 * Updates DOM refs directly so scrolling causes zero React re-renders.
 */
export default function ProgressIndicator() {
  const rootRef = useRef(null);
  const noRef = useRef(null);
  const labelRef = useRef(null);
  const percentRef = useRef(null);
  const fillRef = useRef(null);

  useLayoutEffect(() => {
    const positions = { current: [] };
    let lastKey = '';

    const compute = () => {
      positions.current = CHAPTERS.map((chapter) => {
        const el = document.getElementById(chapter.id);
        return {
          ...chapter,
          top: el ? el.getBoundingClientRect().top + window.scrollY : Infinity,
        };
      });
    };

    const onUpdate = () => {
      const doc = document.documentElement;
      const y = window.scrollY;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

      let index = -1;
      for (let i = 0; i < positions.current.length; i += 1) {
        if (positions.current[i].top - 160 <= y) index = i;
      }
      if (max > 0 && y >= max - 2) index = positions.current.length - 1;
      if (index < 0) index = 0;

      const chapter = positions.current[index] || CHAPTERS[0];
      const key = chapter.id;
      if (key !== lastKey) {
        lastKey = key;
        if (noRef.current) noRef.current.textContent = chapter.no;
        if (labelRef.current) labelRef.current.textContent = chapter.label;
      }
      if (percentRef.current) {
        percentRef.current.textContent = `${String(Math.round(progress * 100)).padStart(2, '0')}%`;
      }
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (rootRef.current) rootRef.current.classList.toggle('is-started', y > 40);
    };

    compute();
    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate,
      onRefresh: () => {
        compute();
        onUpdate();
      },
    });
    onUpdate();

    return () => trigger.kill();
  }, []);

  return (
    <aside className="route-meter" ref={rootRef} aria-hidden="true">
      <div className="route-meter__top">
        <span className="route-meter__no" ref={noRef}>
          01
        </span>
        <span className="route-meter__label" ref={labelRef}>
          LINUX
        </span>
        <span className="route-meter__percent" ref={percentRef}>
          00%
        </span>
      </div>
      <div className="route-meter__bar">
        <span className="route-meter__fill" ref={fillRef} />
      </div>
    </aside>
  );
}
