import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

const NARROW_BP = 1024;
const DESKTOP_AMP = 9;
const NARROW_AMP = 5;
const BRANCH_PATH_LENGTH = 100;

const LEAF_PATH = 'M 0 0 C 6 -7.2, 16 -7.2, 22.5 0 C 16 7.2, 6 7.2, 0 0 Z';
const LEAF_VEIN = 'M 3.4 0 C 8 -1.6, 13.5 -1, 18.5 0';
const LEAF_FILL = {
  yellow: '#FFD83D',
  green: '#50BF72',
  blue: '#4169E1',
  coral: '#FF6B5B',
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function cubicPoint(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const a = mt * mt * mt;
  const b = 3 * mt * mt * t;
  const c = 3 * mt * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

function cubicAngle(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const dx =
    3 * mt * mt * (p1.x - p0.x) + 6 * mt * t * (p2.x - p1.x) + 3 * t * t * (p3.x - p2.x);
  const dy =
    3 * mt * mt * (p1.y - p0.y) + 6 * mt * t * (p2.y - p1.y) + 3 * t * t * (p3.y - p2.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

function cubicToPath(p0, p1, p2, p3) {
  return (
    `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} ` +
    `C ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}, ` +
    `${p2.x.toFixed(2)} ${p2.y.toFixed(2)}, ` +
    `${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`
  );
}

/** Smooth Catmull-Rom style path through a list of sampled points. */
function smoothPath(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d +=
      ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)},` +
      ` ${c2x.toFixed(2)} ${c2y.toFixed(2)},` +
      ` ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

/** Gentle sine wave that starts and ends exactly on the spine axis. */
function makeTrunkShape(startY, endY, axisX, narrow) {
  const span = Math.max(1, endY - startY);
  const amp = narrow ? NARROW_AMP : DESKTOP_AMP;
  const cycles = Math.max(1, Math.round(span / (narrow ? 430 : 760)));
  return {
    startY,
    endY,
    span,
    axisX,
    amp,
    cycles,
    xAt(y) {
      const t = clamp((y - startY) / span, 0, 1);
      return axisX + amp * Math.sin(2 * Math.PI * cycles * t);
    },
  };
}

function buildTrunkPath(shape) {
  const steps = Math.max(12, Math.round(shape.span / 110));
  const points = [];
  for (let i = 0; i <= steps; i += 1) {
    const y = shape.startY + (shape.span * i) / steps;
    points.push({ x: shape.xAt(y), y });
  }
  // Guarantee the thread starts and ends exactly on the spine line.
  points[0].x = shape.axisX;
  points[points.length - 1].x = shape.axisX;
  return smoothPath(points);
}

function leafTone(index, inBlocksort) {
  if (inBlocksort) {
    return ['green', 'blue', 'coral'][index % 3];
  }
  return ['green', 'yellow', 'green', 'coral'][index % 4];
}

function buildBranchLeaves(p0, p1, p2, p3, chord, inBlocksort, seed) {
  const count = chord > 170 ? 4 : chord > 80 ? 3 : 2;
  const leaves = [];
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0.6 : 0.38 + (i / (count - 1)) * 0.44;
    const point = cubicPoint(p0, p1, p2, p3, t);
    const tangent = cubicAngle(p0, p1, p2, p3, t);
    const side = i % 2 === 0 ? -1 : 1;
    const angle = tangent + side * (38 + ((seed + i * 3) % 14));
    const scale = 0.82 + (((seed * 7 + i * 11) % 9) / 9) * 0.36;
    leaves.push({
      x: point.x,
      y: point.y,
      angle,
      tone: leafTone(seed + i, inBlocksort),
      scale,
      swayDelay: ((seed * 0.37 + i * 0.61) % 4).toFixed(2),
    });
  }
  return leaves;
}

function buildTrunkLeaves(shape, nodeYs, branches, inBlocksortAt) {
  const leaves = [];
  let index = 0;
  for (let y = shape.startY + 58; y < shape.endY - 46; y += 156) {
    const nearNode = nodeYs.some((nodeY) => Math.abs(nodeY - y) < 42);
    if (nearNode) continue;
    // Skip leaf spots that sit almost on top of a branch source.
    const nearBranch = branches.some((branch) => Math.abs(branch.sy - y) < 30);
    if (nearBranch) continue;

    const side = index % 2 === 0 ? 1 : -1;
    const jitter = (((index * 53) % 11) - 5) * 3;
    const leafY = y + jitter;
    if (leafY > shape.endY - 30) continue;
    const x = shape.xAt(leafY);
    const angle = (side === 1 ? -42 : -138) + (((index * 17) % 13) - 6);
    const scale = 0.82 + (((index * 29) % 10) / 10) * 0.34;
    leaves.push({
      x,
      y: leafY,
      angle,
      tone: leafTone(index, inBlocksortAt(leafY)),
      scale,
      swayDelay: ((index * 0.43) % 4).toFixed(2),
      yPos: leafY,
    });
    index += 1;
  }
  return leaves;
}

function intersectsAny(box, corridors) {
  for (let i = 0; i < corridors.length; i += 1) {
    const c = corridors[i];
    if (
      box.x < c.x + c.w &&
      box.x + box.w > c.x &&
      box.y < c.y + c.h &&
      box.y + box.h > c.y
    ) {
      return true;
    }
  }
  return false;
}

function sameBox(a, b) {
  return a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
}

function reduceBoxes(boxes) {
  const sorted = [...boxes].sort((a, b) => b.w * b.h - a.w * a.h);
  const kept = [];
  for (const box of sorted) {
    const covered = kept.some(
      (outer) =>
        box.x >= outer.x - 0.5 &&
        box.y >= outer.y - 0.5 &&
        box.x + box.w <= outer.x + outer.w + 0.5 &&
        box.y + box.h <= outer.y + outer.h + 0.5,
    );
    if (covered) continue;
    const duplicate = kept.some((outer) => sameBox(outer, box));
    if (!duplicate) kept.push(box);
  }
  return kept;
}

/**
 * The continuous journey vine.
 *
 * One central trunk stays on the middle axis of the page, sprouting branches
 * that reach out and grab real content containers, with leaves growing out of
 * every branch. An occlusion mask cut from live DOM boxes keeps the vine from
 * painting over copy or cards — it slips behind them instead. GSAP ScrollTrigger
 * scrubs the trunk, the branches and each leaf.
 */
export default function JourneyThread() {
  const threadRef = useRef(null);
  const baseRef = useRef(null);
  const maskRef = useRef(null);
  const leadRef = useRef(null);
  const nodesRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [geometry, setGeometry] = useState(null);
  const [active, setActive] = useState({ nodes: 1, grabs: 0 });

  // Resolve <main> from our own node: parent refs are not attached yet when
  // child layout effects run.
  const getMain = useCallback(() => {
    const root = threadRef.current;
    if (!root) return null;
    return root.closest('main') || document.getElementById('main');
  }, []);

  const measure = useCallback(() => {
    const main = getMain();
    if (!main) return;

    const width = main.clientWidth || document.documentElement.clientWidth || window.innerWidth;
    const height = Math.ceil(main.offsetHeight);
    const narrow = width < NARROW_BP;
    const axisX = narrow ? (width <= 720 ? 26 : 38) : width / 2;

    /* Measure in final layout positions: temporarily neutralise reveal and
       parallax transforms, including elements that have not been scrolled to
       yet. Adding/removing the class happens in the same frame, before paint. */
    main.classList.add('is-measuring');
    try {
      const mainRect = main.getBoundingClientRect();

      const rectOf = (el) => {
        const r = el.getBoundingClientRect();
        return {
          left: r.left - mainRect.left,
          top: r.top - mainRect.top,
          width: r.width,
          height: r.height,
          right: r.right - mainRect.left,
          bottom: r.bottom - mainRect.top,
        };
      };

      /* ---- Spine checkpoints ---------------------------------------------- */
      const anchorEls = Array.from(main.querySelectorAll('[data-thread-node]'));
      const rawNodes = anchorEls
        .map((el, index) => {
          const rect = rectOf(el);
          return {
            id: el.dataset.nodeId || `node-${index}`,
            label: el.dataset.label || '',
            variant: el.dataset.variant || '',
            tone: el.dataset.tone || '',
            side: el.dataset.side || 'right',
            y: rect.top + rect.height / 2,
          };
        })
        .sort((a, b) => a.y - b.y);

      if (rawNodes.length < 2) return;
      const startY = rawNodes[0].y;
      const endY = rawNodes[rawNodes.length - 1].y;
      const shape = makeTrunkShape(startY, endY, axisX, narrow);
      const d = buildTrunkPath(shape);

      /* ---- Blocksort yellow chapter range (accent flips to blue there) ---- */
      const projectsEl = main.querySelector('#projects');
      let accentFlip = null;
      if (projectsEl) {
        const rect = rectOf(projectsEl);
        accentFlip = {
          top: clamp(rect.top, 0, height),
          bottom: clamp(rect.bottom, 0, height),
        };
      }
      const inBlocksortAt = (y) =>
        Boolean(accentFlip && y >= accentFlip.top + 6 && y <= accentFlip.bottom - 6);

      /* ---- Branches that grab real containers ----------------------------- */
      const grabEls = Array.from(main.querySelectorAll('[data-vine-grab]'));
      const branches = [];

      grabEls.forEach((el, index) => {
        const rect = rectOf(el);
        const left = rect.left;
        const right = rect.right;
        const top = rect.top;
        const bottom = rect.bottom;
        if (right - left < 24 || bottom - top < 24) return;
        if (bottom <= startY + 12 || top >= endY - 12) return;

        const crossesAxis = left < axisX && right > axisX;
        let p0;
        let p1;
        let p2;
        let p3;
        let kind;

        if (crossesAxis) {
          // Container sits over the spine: hook onto its top edge from above.
          const gy = top + 1;
          const syCandidate = top - 34;
          if (gy < startY + 8) return;
          if (syCandidate < startY + 8 || syCandidate > endY - 12) {
            // Not enough room above the container inside this journey.
            return;
          }
          const dir = branches.length % 2 === 0 ? 1 : -1;
          const spread = Math.min(92, Math.max(30, (right - left) * 0.24));
          const gx = clamp(axisX + dir * spread, left + 18, right - 18);
          const sy = syCandidate;
          const sx = shape.xAt(sy);
          const dx = gx - sx;
          const dy = gy - sy;
          p0 = { x: sx, y: sy };
          p1 = { x: sx + dx * 0.85, y: sy + dy * 0.12 };
          p2 = { x: gx + dx * 0.28, y: gy - dy * 0.52 };
          p3 = { x: gx, y: gy };
          kind = 'top';
        } else {
          // Container sits to one side: reach out to its facing border.
          const toRight = left >= axisX;
          const desired = top + Math.min(84, (bottom - top) * 0.28);
          const sy = clamp(desired, Math.max(startY + 8, top + 6), Math.min(endY - 12, bottom - 6));
          if (sy <= startY + 4 || sy >= endY - 6) return;
          const sx = shape.xAt(sy);
          const ex = toRight ? left - 1 : right + 1;
          const dx = ex - sx;
          const lift = clamp(Math.abs(dx) * 0.16, 12, 26);
          p0 = { x: sx, y: sy };
          p1 = { x: sx + dx * 0.42, y: sy - lift };
          p2 = { x: ex - dx * 0.42, y: sy + lift };
          p3 = { x: ex, y: sy };
          kind = toRight ? 'right' : 'left';
        }

        const branchInBlocksort = inBlocksortAt((p0.y + p3.y) / 2);
        const chord = Math.hypot(p3.x - p0.x, p3.y - p0.y);
        const leaves = buildBranchLeaves(p0, p1, p2, p3, chord, branchInBlocksort, index + 1);

        branches.push({
          id: `${el.dataset.vineGrab || 'grab'}-${index}`,
          grabId: el.dataset.vineGrab || `grab-${index}`,
          kind,
          p0,
          p1,
          p2,
          p3,
          d: cubicToPath(p0, p1, p2, p3),
          sx: p0.x,
          sy: p0.y,
          ex: p3.x,
          ey: p3.y,
          chord,
          grabLeft: left,
          grabRight: right,
          grabTop: top,
          grabBottom: bottom,
          tone: branchInBlocksort ? 'blue' : index % 2 === 0 ? 'green' : 'yellow',
          inBlocksort: branchInBlocksort,
          leaves,
        });
      });

      branches.sort((a, b) => a.sy - b.sy);

      /* ---- Occlusion masks: keep the vine out of copy and cards ----------- */
      const corridors = [
        {
          x: axisX - 42,
          y: startY - 16,
          w: 84,
          h: Math.max(20, endY - startY + 26),
        },
        ...branches.map((branch) => {
          const xs = [branch.p0.x, branch.p1.x, branch.p2.x, branch.p3.x];
          const ys = [branch.p0.y, branch.p1.y, branch.p2.y, branch.p3.y];
          const pad = 38;
          const minX = Math.min(...xs) - pad;
          const maxX = Math.max(...xs) + pad;
          const minY = Math.min(...ys) - pad;
          const maxY = Math.max(...ys) + pad;
          return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
        }),
      ];

      const labelCorridors = [
        {
          x: axisX - 480,
          y: startY - 40,
          w: 960,
          h: endY - startY + 80,
        },
      ];

      const maskOccluders = [];
      const labelOccluders = [];

      const pushBox = (box) => {
        if (intersectsAny(box, corridors)) maskOccluders.push(box);
        if (intersectsAny(box, labelCorridors)) labelOccluders.push(box);
      };

      // 1) Opaque boxes / media.
      const allEls = main.querySelectorAll('*');
      const mediaTags = new Set(['IMG', 'SVG', 'CANVAS', 'VIDEO', 'HR']);
      for (let i = 0; i < allEls.length; i += 1) {
        const el = allEls[i];
        if (el.closest('.journey-thread, .journey-nodes')) continue;
        if (el.classList.contains('thread-anchor')) continue;
        const cs = getComputedStyle(el);
        if (cs.display === 'none') continue;
        const bg = cs.backgroundColor;
        const hasBg = bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)';
        if (!hasBg && !mediaTags.has(el.tagName)) continue;
        const r = rectOf(el);
        if (r.width < 4 || r.height < 4) continue;
        // Full-bleed backgrounds (section fills, footers, tickers) are the
        // canvas the vine draws on, never occluders themselves.
        if (r.width >= width - 12) continue;
        if (el.matches('.section, .ticker, .site-footer, .contact-endcap')) continue;
        const box = {
          x: r.left - 2,
          y: r.top - 2,
          w: r.width + 4,
          h: r.height + 4,
        };
        pushBox(box);
      }

      // 2) Text line boxes (accurate to the glyph line, padded a touch).
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      let textNode;
      while ((textNode = walker.nextNode())) {
        if (!textNode.textContent || !textNode.textContent.trim()) continue;
        const parent = textNode.parentElement;
        if (!parent) continue;
        if (
          parent.closest(
            '.journey-thread, .journey-nodes, script, style, .sr-only, .skip-link, .ticker',
          )
        ) {
          continue;
        }
        const cs = getComputedStyle(parent);
        if (cs.display === 'none') continue;
        const range = document.createRange();
        range.selectNodeContents(textNode);
        const rects = range.getClientRects();
        for (let i = 0; i < rects.length; i += 1) {
          const r = rects[i];
          if (r.width < 2 || r.height < 2) continue;
          const padX = 4;
          const padY = 3;
          const box = {
            x: r.left - mainRect.left - padX,
            y: r.top - mainRect.top - padY,
            w: r.width + padX * 2,
            h: r.height + padY * 2,
          };
          pushBox(box);
        }
      }

      const maskRects = reduceBoxes(maskOccluders).map((box) => ({
        x: Number(box.x.toFixed(1)),
        y: Number(box.y.toFixed(1)),
        w: Number(box.w.toFixed(1)),
        h: Number(box.h.toFixed(1)),
      }));
      const labelRects = reduceBoxes(labelOccluders);

      /* ---- Snap checkpoints into free stretches of the spine -------------- */
      const pointBlocked = (x, y, pad) => {
        for (let i = 0; i < maskRects.length; i += 1) {
          const b = maskRects[i];
          if (
            x >= b.x - pad &&
            x <= b.x + b.w + pad &&
            y >= b.y - pad &&
            y <= b.y + b.h + pad
          ) {
            return true;
          }
        }
        return false;
      };

      const placed = [];
      const placedYs = [];
      const startNode = rawNodes[0];
      const endNode = rawNodes[rawNodes.length - 1];
      const fixedById = new Map([
        [startNode.id, { ...startNode, y: startNode.y, x: shape.xAt(startNode.y) }],
        [endNode.id, { ...endNode, y: endNode.y, x: shape.xAt(endNode.y) }],
      ]);
      placedYs.push(startNode.y, endNode.y);

      const nodeOffsets = [
        0, -18, 18, -36, 36, -56, 56, -80, 80, -108, 108, -138, 138, -172, 172, -210, 210, -252,
        252, -298, 298, -348, 348,
      ];

      rawNodes.forEach((node) => {
        const fixed = fixedById.get(node.id);
        if (fixed) {
          placed.push(fixed);
          return;
        }
        for (let i = 0; i < nodeOffsets.length; i += 1) {
          const ny = node.y + nodeOffsets[i];
          if (ny < startY + 26 || ny > endY - 26) continue;
          if (placedYs.some((py) => Math.abs(py - ny) < 46)) continue;
          const nx = shape.xAt(ny);
          if (pointBlocked(nx, ny, 9)) continue;
          placed.push({ ...node, y: ny, x: nx });
          placedYs.push(ny);
          break;
        }
      });

      placed.sort((a, b) => a.y - b.y);

      /* ---- Pick the calmer side for each checkpoint label ----------------- */
      const overlapScore = (box) => {
        let score = 0;
        if (box.x < 8) score += (8 - box.x) * 500;
        if (box.x + box.w > width - 8) score += (box.x + box.w - (width - 8)) * 500;
        if (box.y < 4) score += (4 - box.y) * 500;
        if (box.y + box.h > height - 4) score += (box.y + box.h - (height - 4)) * 500;
        for (let i = 0; i < labelRects.length; i += 1) {
          const b = labelRects[i];
          const ix = Math.min(box.x + box.w, b.x + b.w) - Math.max(box.x, b.x);
          const iy = Math.min(box.y + box.h, b.y + b.h) - Math.max(box.y, b.y);
          if (ix > 0 && iy > 0) score += ix * iy;
        }
        return score;
      };

      placed.forEach((node) => {
        if (!node.label) {
          node.labelSide = 'right';
          return;
        }
        if (node.id === 'end') {
          node.labelSide = 'center';
          return;
        }
        const w = Math.ceil(node.label.length * 6.9 + 28);
        const rightBox = { x: node.x + 22, y: node.y - 14, w, h: 28 };
        const leftBox = { x: node.x - 22 - w, y: node.y - 14, w, h: 28 };
        const rightScore = overlapScore(rightBox);
        const leftScore = overlapScore(leftBox);
        if (rightScore === leftScore) {
          node.labelSide = node.side === 'left' ? 'left' : 'right';
        } else {
          node.labelSide = rightScore < leftScore ? 'right' : 'left';
        }
      });

      /* ---- Leaves sprouting directly from the trunk ----------------------- */
      const trunkLeaves = buildTrunkLeaves(
        shape,
        placed.map((node) => node.y),
        branches,
        inBlocksortAt,
      );

      const maskKey =
        `${maskRects.length}:` +
        maskRects
          .map((m) => `${Math.round(m.x)},${Math.round(m.y)},${Math.round(m.w)},${Math.round(m.h)}`)
          .join(';');
      const branchKey = branches
        .map(
          (b) =>
            `${b.d}|${b.leaves.length}|${Math.round(b.grabTop)}|${Math.round(b.grabLeft)}|${Math.round(b.grabRight)}`,
        )
        .join('|');
      const trunkLeafKey = trunkLeaves
        .map((l) => `${Math.round(l.x)},${Math.round(l.y)},${l.angle.toFixed(0)}`)
        .join('|');
      const nodeKey = placed
        .map((n) => `${n.id}:${Math.round(n.x)},${Math.round(n.y)},${n.labelSide}`)
        .join('|');

      setGeometry((prev) => {
        if (
          prev &&
          prev.d === d &&
          prev.height === height &&
          prev.width === width &&
          prev.maskKey === maskKey &&
          prev.branchKey === branchKey &&
          prev.trunkLeafKey === trunkLeafKey &&
          prev.nodeKey === nodeKey &&
          prev.accentFlip?.top === accentFlip?.top &&
          prev.accentFlip?.bottom === accentFlip?.bottom
        ) {
          return prev;
        }
        return {
          width,
          height,
          d,
          nodes: placed,
          branches,
          trunkLeaves,
          maskRects,
          maskKey,
          branchKey,
          trunkLeafKey,
          nodeKey,
          accentFlip,
          startY,
          endY,
          axisX,
          narrow,
        };
      });
    } finally {
      main.classList.remove('is-measuring');
    }
  }, [getMain]);

  /* Recalculate geometry on mount, resize, font load, image load and after
     reveal animations settle. */
  useLayoutEffect(() => {
    const main = getMain();
    if (!main) return undefined;

    measure();

    let raf = 0;
    let timer = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const scheduleSoon = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(schedule, 140);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(main);
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    window.addEventListener('portfolio:measure', scheduleSoon);

    const onImageLoad = (event) => {
      if (event.target && event.target.tagName === 'IMG') scheduleSoon();
    };
    main.addEventListener('load', onImageLoad, true);

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) schedule();
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('load', schedule);
      window.removeEventListener('portfolio:measure', scheduleSoon);
      main.removeEventListener('load', onImageLoad, true);
    };
  }, [getMain, measure]);

  /* Draw the trunk, branches and leaves with one scrubbed timeline. */
  useLayoutEffect(() => {
    const base = baseRef.current;
    const mask = maskRef.current;
    const main = getMain();
    const threadEl = threadRef.current;
    const lead = leadRef.current;
    if (!base || !mask || !main || !threadEl || !geometry?.d) return undefined;

    const svg = threadEl.querySelector('.journey-thread__svg');
    const branchPaths = svg ? Array.from(svg.querySelectorAll('.vine-branch')) : [];
    const leafEls = svg ? Array.from(svg.querySelectorAll('.vine-leaf__grow')) : [];
    const trunkLeafEls = leafEls.filter((el) => el.dataset.trunk === 'true');

    const length = Math.max(1, base.getTotalLength());

    // Arc-length fraction for each checkpoint (binary search by y).
    const fractionForY = (targetY) => {
      let lo = 0;
      let hi = length;
      for (let i = 0; i < 22; i += 1) {
        const mid = (lo + hi) / 2;
        const point = base.getPointAtLength(mid);
        if (point.y < targetY) lo = mid;
        else hi = mid;
      }
      return clamp((lo + hi) / 2 / length, 0, 1);
    };

    const nodeFractions = geometry.nodes.map((node) => fractionForY(node.y));
    const grabFractions = geometry.branches.map((branch) => fractionForY(branch.sy));

    // Normalised dash space (pathLength="10000") scrubs smoothly.
    gsap.set([base, mask], {
      strokeDasharray: 10000,
      strokeDashoffset: reducedMotion ? 0 : 10000,
    });
    gsap.set(branchPaths, {
      strokeDasharray: BRANCH_PATH_LENGTH,
      strokeDashoffset: reducedMotion ? 0 : BRANCH_PATH_LENGTH,
    });

    if (reducedMotion) {
      setActive({ nodes: geometry.nodes.length, grabs: geometry.branches.length });
      if (lead) lead.style.display = 'none';
      return undefined;
    }

    gsap.set(leafEls, { scale: 0.001, transformOrigin: '0% 50%' });

    let tl;
    let lastNodes = -1;
    let lastGrabs = -1;

    const updateLead = (progress) => {
      if (!lead) return;
      const visible = progress > 0.003 && progress < 0.997;
      lead.style.opacity = visible ? '1' : '0';
      if (!visible) return;
      const point = base.getPointAtLength(clamp(progress, 0, 1) * length);
      lead.setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)})`);
    };

    const sync = () => {
      if (!tl) return;
      const progress = tl.progress();

      let nodeCount = 1;
      for (let i = 0; i < nodeFractions.length; i += 1) {
        if (progress >= nodeFractions[i] - 0.003) nodeCount = i + 1;
      }
      let grabCount = 0;
      for (let i = 0; i < grabFractions.length; i += 1) {
        if (progress >= grabFractions[i] - 0.004) grabCount = i + 1;
      }
      if (nodeCount !== lastNodes || grabCount !== lastGrabs) {
        lastNodes = nodeCount;
        lastGrabs = grabCount;
        setActive({ nodes: nodeCount, grabs: grabCount });
      }
      updateLead(progress);
    };

    tl = gsap.timeline({
      scrollTrigger: {
        trigger: main,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.45,
        invalidateOnRefresh: true,
        onRefresh: () => {
          requestAnimationFrame(() => {
            if (tl) sync();
          });
        },
      },
      onUpdate: sync,
    });

    tl.fromTo(
      [base, mask],
      { strokeDashoffset: 10000 },
      { strokeDashoffset: 0, ease: 'none', duration: 1 },
      0,
    );

    // Each branch draws out from the trunk right after the trunk passes it,
    // and its leaves sprout from the branch along the way.
    geometry.branches.forEach((branch, index) => {
      const sourceFraction = grabFractions[index];
      const start = Math.max(0, sourceFraction - 0.004);
      const maxDuration = Math.max(0.014, 0.985 - start);
      const duration = Math.min(maxDuration, clamp((branch.chord / length) * 2.4, 0.022, 0.07));

      const path = branchPaths[index];
      if (path) {
        tl.fromTo(
          path,
          { strokeDashoffset: BRANCH_PATH_LENGTH },
          { strokeDashoffset: 0, ease: 'power2.inOut', duration },
          start,
        );
      }

      const leaves = leafEls.filter((el) => el.dataset.branch === String(index));
      leaves.forEach((leaf, leafIndex) => {
        const at = Math.min(0.992, start + duration * (0.3 + leafIndex * 0.16) + 0.004);
        tl.fromTo(
          leaf,
          { scale: 0.001 },
          { scale: 1, ease: 'back.out(2.2)', duration: 0.028 },
          at,
        );
      });
    });

    // Trunk leaves sprout as the line reaches their base.
    trunkLeafEls.forEach((leaf) => {
      const leafY = parseFloat(leaf.dataset.leafY || '0');
      const fraction = fractionForY(leafY);
      const at = Math.max(0, Math.min(0.992, fraction - 0.003));
      tl.fromTo(
        leaf,
        { scale: 0.001 },
        { scale: 1, ease: 'back.out(2.2)', duration: 0.026 },
        at,
      );
    });

    sync();
    ScrollTrigger.refresh();

    return () => {
      if (tl.scrollTrigger) tl.scrollTrigger.kill();
      tl.kill();
      gsap.killTweensOf([base, mask, ...branchPaths, ...leafEls]);
    };
  }, [geometry, getMain, reducedMotion]);

  const height = geometry?.height || 0;
  const flip = geometry?.accentFlip;
  const gradientId = 'thread-accent-gradient';
  const accentStroke = flip && height > 0 ? `url(#${gradientId})` : '#FFD83D';

  return (
    <>
      <div
        ref={threadRef}
        className="journey-thread"
        style={height ? { height } : undefined}
        aria-hidden="true"
      >
        {geometry?.d ? (
          <svg
            className="journey-thread__svg"
            width={geometry.width}
            height={geometry.height}
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            preserveAspectRatio="none"
            focusable="false"
          >
            <defs>
              <mask
                id="thread-reveal-mask"
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={geometry.width}
                height={geometry.height}
              >
                <path
                  ref={maskRef}
                  d={geometry.d}
                  pathLength="10000"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </mask>

              <mask
                id="thread-occlusion-mask"
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width={geometry.width}
                height={geometry.height}
              >
                <rect x="0" y="0" width={geometry.width} height={geometry.height} fill="#ffffff" />
                {geometry.maskRects.map((rect, index) => (
                  <rect
                    key={`occ-${index}`}
                    x={rect.x}
                    y={rect.y}
                    width={rect.w}
                    height={rect.h}
                    fill="#000000"
                  />
                ))}
              </mask>

              {flip && height > 0 ? (
                <linearGradient
                  id={gradientId}
                  gradientUnits="userSpaceOnUse"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2={height}
                >
                  <stop offset="0" stopColor="#FFD83D" />
                  <stop offset={flip.top / height} stopColor="#FFD83D" />
                  <stop offset={flip.top / height} stopColor="#4169E1" />
                  <stop offset={flip.bottom / height} stopColor="#4169E1" />
                  <stop offset={flip.bottom / height} stopColor="#FFD83D" />
                  <stop offset="1" stopColor="#FFD83D" />
                </linearGradient>
              ) : null}
            </defs>

            <g mask="url(#thread-occlusion-mask)">
              <path
                ref={baseRef}
                className="journey-thread__base"
                d={geometry.d}
                pathLength="10000"
                fill="none"
                stroke="#171717"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className="journey-thread__accent"
                d={geometry.d}
                fill="none"
                stroke={accentStroke}
                strokeWidth="10"
                strokeLinecap="butt"
                strokeDasharray="30 230"
                mask="url(#thread-reveal-mask)"
              />

              {geometry.branches.map((branch) => (
                <path
                  key={branch.id}
                  className="vine-branch"
                  d={branch.d}
                  pathLength={BRANCH_PATH_LENGTH}
                  fill="none"
                  stroke="#171717"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              ))}

              {geometry.branches.flatMap((branch, branchIndex) =>
                branch.leaves.map((leaf, leafIndex) => (
                  <g
                    key={`${branch.id}-leaf-${leafIndex}`}
                    className="vine-leaf"
                    transform={`translate(${leaf.x.toFixed(2)} ${leaf.y.toFixed(2)}) rotate(${leaf.angle.toFixed(1)}) scale(${leaf.scale.toFixed(2)})`}
                  >
                    <g
                      className="vine-leaf__grow"
                      data-branch={branchIndex}
                      data-tone={leaf.tone}
                    >
                      <g
                        className="vine-leaf__sway"
                        style={{
                          animationDelay: `-${leaf.swayDelay}s`,
                          animationDuration: `${3.8 + (leafIndex % 3) * 0.7}s`,
                        }}
                      >
                        <path
                          d={LEAF_PATH}
                          fill={LEAF_FILL[leaf.tone]}
                          stroke="#171717"
                          strokeWidth="2.2"
                          strokeLinejoin="round"
                        />
                        <path
                          d={LEAF_VEIN}
                          fill="none"
                          stroke="#171717"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                        />
                      </g>
                    </g>
                  </g>
                )),
              )}

              {geometry.trunkLeaves.map((leaf, index) => (
                <g
                  key={`trunk-leaf-${index}`}
                  className="vine-leaf"
                  transform={`translate(${leaf.x.toFixed(2)} ${leaf.y.toFixed(2)}) rotate(${leaf.angle.toFixed(1)}) scale(${leaf.scale.toFixed(2)})`}
                >
                  <g
                    className="vine-leaf__grow"
                    data-trunk="true"
                    data-leaf-y={leaf.yPos.toFixed(1)}
                    data-tone={leaf.tone}
                  >
                    <g
                      className="vine-leaf__sway"
                      style={{
                        animationDelay: `-${leaf.swayDelay}s`,
                        animationDuration: `${4.2 + (index % 3) * 0.8}s`,
                      }}
                    >
                      <path
                        d={LEAF_PATH}
                        fill={LEAF_FILL[leaf.tone]}
                        stroke="#171717"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                      <path
                        d={LEAF_VEIN}
                        fill="none"
                        stroke="#171717"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                    </g>
                  </g>
                </g>
              ))}

              {!reducedMotion ? (
                <g ref={leadRef} className="thread-lead">
                  <circle r="16" className="thread-lead__halo" />
                  <rect
                    x="-7.5"
                    y="-7.5"
                    width="15"
                    height="15"
                    className="thread-lead__core"
                    transform="rotate(45)"
                  />
                </g>
              ) : null}
            </g>
          </svg>
        ) : null}
      </div>

      <div className="journey-nodes" aria-hidden="true">
        {geometry?.nodes.map((node, index) => {
          const isActive = index < active.nodes;
          const isEnd = node.id === 'end';
          const classes = [
            'checkpoint',
            node.label ? 'has-label' : '',
            node.variant ? `checkpoint--${node.variant}` : '',
            node.tone ? `checkpoint--tone-${node.tone}` : '',
            node.id === 'start' ? 'checkpoint--start' : '',
            isEnd ? 'checkpoint--end' : '',
            node.label ? `checkpoint--label-${node.labelSide || 'right'}` : '',
            isActive ? 'is-active' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={node.id}
              className={classes}
              style={{
                transform: `translate3d(${node.x.toFixed(2)}px, ${node.y.toFixed(2)}px, 0)`,
              }}
            >
              <span className="checkpoint__ping" />
              <span className="checkpoint__core" />
              {node.label ? <span className="checkpoint__label">{node.label}</span> : null}
            </div>
          );
        })}

        {geometry?.branches.map((branch, index) => (
          <span
            key={`grip-${branch.id}`}
            className={`vine-grab vine-grab--${branch.tone} vine-grab--${branch.kind} ${
              index < active.grabs ? 'is-active' : ''
            }`}
            style={{ transform: `translate3d(${branch.ex.toFixed(2)}px, ${branch.ey.toFixed(2)}px, 0)` }}
          >
            <span className="vine-grab__leaf vine-grab__leaf--a" />
            <span className="vine-grab__leaf vine-grab__leaf--b" />
            <span className="vine-grab__bud" />
          </span>
        ))}
      </div>
    </>
  );
}
