import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js';

gsap.registerPlugin(ScrollTrigger);

const NARROW_BP = 1024;
const DESKTOP_AMP = 9;
const NARROW_AMP = 5;
const BRANCH_PATH_LENGTH = 100;
const OFFSCREEN_MARGIN = 64;

const LEAF_PATH = 'M 0 0 C 6 -7.2, 16 -7.2, 22.5 0 C 16 7.2, 6 7.2, 0 0 Z';
const LEAF_VEIN = 'M 3.4 0 C 8 -1.6, 13.5 -1, 18.5 0';
const LEAF_FILL = {
  yellow: '#FFD83D',
  green: '#50BF72',
  blue: '#4169E1',
  coral: '#FF6B5B',
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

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

/** Build a branch curve from its fixed trunk source to a moving endpoint. */
function branchCurveTo(branch, ex, ey) {
  const { p0, kind } = branch;
  let p1;
  let p2;
  if (kind === 'top') {
    const dx = ex - p0.x;
    const dy = ey - p0.y;
    p1 = { x: p0.x + dx * 0.85, y: p0.y + dy * 0.12 };
    p2 = { x: ex + dx * 0.28, y: ey - dy * 0.52 };
  } else {
    const dx = ex - p0.x;
    const lift = clamp(Math.abs(dx) * 0.16, 12, 26);
    p1 = { x: p0.x + dx * 0.42, y: ey - lift };
    p2 = { x: ex - dx * 0.42, y: ey + lift };
  }
  return { p0, p1, p2, p3: { x: ex, y: ey } };
}

function curveToPath(curve) {
  return cubicToPath(curve.p0, curve.p1, curve.p2, curve.p3);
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
    const angleOffset = side * (38 + ((seed + i * 3) % 14));
    const angle = tangent + angleOffset;
    const scale = 0.82 + (((seed * 7 + i * 11) % 9) / 9) * 0.36;
    leaves.push({
      x: point.x,
      y: point.y,
      t,
      angle,
      angleOffset,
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
  const [active, setActive] = useState({ nodes: 1 });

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
      const ownerByEl = new Map(grabEls.map((el, index) => [el, index]));
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight || 800;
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

        // Where the container waits just outside the viewport before the
        // branch latches on and reels it in. Side containers enter from their
        // own side of the screen; spine-crossing containers rise from below.
        const offsetX =
          kind === 'right'
            ? width - left + OFFSCREEN_MARGIN
            : kind === 'left'
              ? -(right + OFFSCREEN_MARGIN)
              : 0;
        const offsetY = kind === 'top' ? Math.max(320, viewportHeight * 0.92) : 0;

        branches.push({
          id: `${el.dataset.vineGrab || 'grab'}-${index}`,
          grabId: el.dataset.vineGrab || `grab-${index}`,
          ownerIndex: index,
          el,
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
          offsetX,
          offsetY,
          startX: p3.x + offsetX,
          startY: p3.y + offsetY,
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

      const ownerOf = (el) => {
        const root = el.closest('[data-vine-grab]');
        return root && ownerByEl.has(root) ? ownerByEl.get(root) : -1;
      };

      const pushBox = (box, owner = -1) => {
        if (intersectsAny(box, corridors)) maskOccluders.push({ ...box, owner });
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
        pushBox(box, ownerOf(el));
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
          pushBox(box, ownerOf(parent));
        }
      }

      const maskRects = reduceBoxes(maskOccluders).map((box) => ({
        x: Number(box.x.toFixed(1)),
        y: Number(box.y.toFixed(1)),
        w: Number(box.w.toFixed(1)),
        h: Number(box.h.toFixed(1)),
        owner: box.owner ?? -1,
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
            `${b.d}|${b.leaves.length}|${Math.round(b.grabTop)}|${Math.round(b.grabLeft)}|${Math.round(b.grabRight)}|${Math.round(b.offsetX)}|${Math.round(b.offsetY)}`,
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

  /* Draw the trunk, branches, leaves and the pull-in of every grabbed
     container from one scrubbed timeline. */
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
    const grabMarkers = Array.from(main.querySelectorAll('.journey-nodes .vine-grab'));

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

    // Normalised dash space (pathLength="10000") scrubs smoothly.
    gsap.set([base, mask], {
      strokeDasharray: 10000,
      strokeDashoffset: reducedMotion ? 0 : 10000,
    });

    /* ---- Per-branch runtime: schedule + DOM handles --------------------- */
    const runtimes = geometry.branches.map((branch, index) => {
      const path = branchPaths[index] || null;
      const marker = grabMarkers[index] || null;
      const leafNodes = leafEls
        .filter((el) => el.dataset.branch === String(index))
        .map((grow, leafIndex) => ({
          grow,
          outer: grow.parentElement,
          data: branch.leaves[leafIndex],
          scale: NaN,
        }));

      // Start just as the trunk finishes drawing this branch's root, then
      // leave enough time before the bottom of the page for extension + pull.
      const sourceFraction = fractionForY(branch.sy);
      const start = clamp(sourceFraction - 0.002, 0, 0.992);
      let extDur = 0.022;
      let pullDur = 0.062;
      const available = Math.max(0.006, 0.998 - start);
      if (extDur + pullDur > available) {
        const scale = available / (extDur + pullDur);
        extDur *= scale;
        pullDur *= scale;
      }
      const latch = start + extDur;
      const end = latch + pullDur;
      const extCurve = branchCurveTo(branch, branch.startX, branch.startY);
      const extD = curveToPath(extCurve);

      return {
        branch,
        index,
        path,
        marker,
        container: branch.el || null,
        leafNodes,
        start,
        extDur,
        latch,
        pullDur,
        end,
        extCurve,
        extD,
        restCurve: { p0: branch.p0, p1: branch.p1, p2: branch.p2, p3: branch.p3 },
        phase: '',
        lastE: NaN,
        lastQ: NaN,
        markerActive: false,
        releaseRaf: 0,
      };
    });

    const clearRelease = (rt) => {
      if (rt.releaseRaf) {
        cancelAnimationFrame(rt.releaseRaf);
        rt.releaseRaf = 0;
      }
    };

    const setContainer = (rt, x, y) => {
      const el = rt.container;
      if (!el) return;
      clearRelease(rt);
      el.classList.add('is-vine-pulling');
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    };

    const setMarker = (rt, x, y, active) => {
      const marker = rt.marker;
      if (!marker) return;
      marker.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (rt.markerActive !== active) {
        rt.markerActive = active;
        marker.classList.toggle('is-active', active);
      }
    };

    const setLeafScale = (node, scale) => {
      const rounded = Math.max(0.001, Math.round(scale * 1000) / 1000);
      if (node.scale === rounded) return;
      node.scale = rounded;
      gsap.set(node.grow, { scale: rounded, transformOrigin: '0% 50%' });
    };

    const positionLeaves = (rt, curve, growth) => {
      rt.leafNodes.forEach((node, leafIndex) => {
        const leaf = node.data;
        const point = cubicPoint(curve.p0, curve.p1, curve.p2, curve.p3, leaf.t);
        const angle =
          cubicAngle(curve.p0, curve.p1, curve.p2, curve.p3, leaf.t) + leaf.angleOffset;
        node.outer.setAttribute(
          'transform',
          `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${angle.toFixed(1)}) scale(${leaf.scale.toFixed(2)})`,
        );
        if (growth === null) {
          setLeafScale(node, 0.001);
        } else {
          const leafStart = 0.1 + leafIndex * 0.11;
          const local = clamp((growth - leafStart) / 0.4, 0, 1);
          setLeafScale(node, local <= 0 ? 0.001 : easeOutBack(local));
        }
      });
    };

    const applyBranch = (rt, progress, force = false) => {
      const { branch } = rt;

      if (progress <= rt.start) {
        if (!force && rt.phase === 'idle') return;
        rt.phase = 'idle';
        rt.lastE = NaN;
        if (rt.path) {
          rt.path.setAttribute('d', rt.extD);
          rt.path.setAttribute('stroke-dasharray', String(BRANCH_PATH_LENGTH));
          rt.path.setAttribute('stroke-dashoffset', String(BRANCH_PATH_LENGTH));
        }
        setContainer(rt, branch.offsetX, branch.offsetY);
        setMarker(rt, branch.startX, branch.startY, false);
        positionLeaves(rt, rt.extCurve, null);
        return;
      }

      if (progress < rt.latch) {
        const e = easeOutCubic(clamp((progress - rt.start) / rt.extDur, 0, 1));
        if (!force && rt.phase === 'extend' && Math.abs(e - rt.lastE) < 0.0005) return;
        const wasExtend = rt.phase === 'extend';
        rt.phase = 'extend';
        rt.lastE = e;
        rt.lastQ = NaN;
        if (rt.path) {
          rt.path.setAttribute('d', rt.extD);
          rt.path.setAttribute('stroke-dasharray', String(BRANCH_PATH_LENGTH));
          rt.path.setAttribute('stroke-dashoffset', String(BRANCH_PATH_LENGTH * (1 - e)));
        }
        if (!wasExtend || force) {
          setContainer(rt, branch.offsetX, branch.offsetY);
          setMarker(rt, branch.startX, branch.startY, false);
          positionLeaves(rt, rt.extCurve, null);
        }
        return;
      }

      const rawT = clamp((progress - rt.latch) / rt.pullDur, 0, 1);
      const q = easeInOutCubic(rawT);

      if (rawT >= 1) {
        if (!force && rt.phase === 'done') return;
        rt.phase = 'done';
        rt.lastQ = 1;
        if (rt.path) {
          rt.path.setAttribute('d', branch.d);
          rt.path.setAttribute('stroke-dasharray', String(BRANCH_PATH_LENGTH));
          rt.path.setAttribute('stroke-dashoffset', '0');
        }
        if (rt.container) {
          const el = rt.container;
          clearRelease(rt);
          el.classList.add('is-vine-pulling');
          el.style.transform = '';
          rt.releaseRaf = requestAnimationFrame(() => {
            rt.releaseRaf = 0;
            if (rt.phase === 'done') el.classList.remove('is-vine-pulling');
          });
        }
        setMarker(rt, branch.ex, branch.ey, true);
        positionLeaves(rt, rt.restCurve, 1);
        return;
      }

      if (!force && rt.phase === 'pull' && Math.abs(q - rt.lastQ) < 0.0002) return;
      rt.phase = 'pull';
      rt.lastQ = q;
      const inv = 1 - q;
      const curX = branch.ex + branch.offsetX * inv;
      const curY = branch.ey + branch.offsetY * inv;
      const curve = branchCurveTo(branch, curX, curY);
      if (rt.path) {
        rt.path.setAttribute('d', curveToPath(curve));
        rt.path.setAttribute('stroke-dasharray', String(BRANCH_PATH_LENGTH));
        rt.path.setAttribute('stroke-dashoffset', '0');
      }
      setContainer(rt, branch.offsetX * inv, branch.offsetY * inv);
      setMarker(rt, curX, curY, true);
      positionLeaves(rt, curve, q);
    };

    let tl = null;
    let lastNodes = -1;

    const cleanup = () => {
      if (tl?.scrollTrigger) tl.scrollTrigger.kill();
      if (tl) tl.kill();
      gsap.killTweensOf([base, mask, ...leafEls]);
      runtimes.forEach((rt) => {
        clearRelease(rt);
        if (rt.container) {
          rt.container.style.transform = '';
          rt.container.classList.remove('is-vine-pulling');
        }
        if (rt.marker) rt.marker.classList.remove('is-active');
      });
    };

    if (reducedMotion) {
      gsap.set(trunkLeafEls, { scale: 1, transformOrigin: '0% 50%' });
      runtimes.forEach((rt) => {
        const { branch } = rt;
        rt.phase = 'done';
        if (rt.path) {
          rt.path.setAttribute('d', branch.d);
          rt.path.setAttribute('stroke-dasharray', String(BRANCH_PATH_LENGTH));
          rt.path.setAttribute('stroke-dashoffset', '0');
        }
        if (rt.container) {
          rt.container.style.transform = '';
          rt.container.classList.remove('is-vine-pulling');
        }
        setMarker(rt, branch.ex, branch.ey, true);
        positionLeaves(rt, rt.restCurve, 1);
      });
      setActive({ nodes: geometry.nodes.length });
      if (lead) lead.style.display = 'none';
      return cleanup;
    }

    gsap.set(trunkLeafEls, { scale: 0.001, transformOrigin: '0% 50%' });

    const updateLead = (progress) => {
      if (!lead) return;
      lead.style.display = '';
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
      if (nodeCount !== lastNodes) {
        lastNodes = nodeCount;
        setActive({ nodes: nodeCount });
      }

      runtimes.forEach((rt) => applyBranch(rt, progress, false));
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

    // Apply the current scroll state immediately (important for reloads in
    // the middle of the page and for back-scrubbing).
    const initialProgress = tl.scrollTrigger ? tl.scrollTrigger.progress : 0;
    tl.progress(initialProgress, true);
    sync();
    ScrollTrigger.refresh();

    return cleanup;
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

              {geometry.branches.map((branch, branchIndex) => (
                <mask
                  key={`branch-mask-${branch.id}`}
                  id={`thread-branch-mask-${branchIndex}`}
                  maskUnits="userSpaceOnUse"
                  x="0"
                  y="0"
                  width={geometry.width}
                  height={geometry.height}
                >
                  <rect
                    x="0"
                    y="0"
                    width={geometry.width}
                    height={geometry.height}
                    fill="#ffffff"
                  />
                  {geometry.maskRects.map((rect, rectIndex) =>
                    rect.owner === branch.ownerIndex ? null : (
                      <rect
                        key={`occ-${rectIndex}`}
                        x={rect.x}
                        y={rect.y}
                        width={rect.w}
                        height={rect.h}
                        fill="#000000"
                      />
                    ),
                  )}
                </mask>
              ))}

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

            {/* Branches get their own occlusion mask that ignores only the
                container they are pulling, so the reaching branch stays
                visible while its target is still off-screen. */}
            {geometry.branches.map((branch, branchIndex) => (
              <g
                key={`branch-${branch.id}`}
                mask={`url(#thread-branch-mask-${branchIndex})`}
              >
                <path
                  className="vine-branch"
                  data-vine-branch={branch.grabId}
                  d={branch.d}
                  pathLength={BRANCH_PATH_LENGTH}
                  fill="none"
                  stroke="#171717"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {branch.leaves.map((leaf, leafIndex) => (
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
                ))}
              </g>
            ))}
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
            className={`vine-grab vine-grab--${branch.tone} vine-grab--${branch.kind}`}
            data-grab-index={index}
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
