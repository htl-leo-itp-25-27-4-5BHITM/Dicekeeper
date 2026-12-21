/**
 * Story-Wiki als Netzwerk: Seiten sind Knoten, eine Kante entsteht, wenn der Inhalt einer Seite den
 * Titel (bei NSCs auch den Kurznamen) einer anderen Seite nennt. Dazu eine kleine Kräftesimulation
 * für das Layout. Reine Funktionen ohne DOM, damit sie testbar sind; keine Bibliothek nötig.
 */

export const CATEGORY_COLORS = Object.freeze({
  HANDLUNG: '#f59e0b',
  GEHEIMNIS: '#a855f7',
  NSC: '#38bdf8',
  FRAKTION: '#f43f5e',
  ORT: '#34d399',
  GEGENSTAND: '#facc15',
  SONSTIGES: '#94a3b8'
});

const MIN_NAME_LENGTH = 3;
const MIN_SHORT_NAME_LENGTH = 4;

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function namePattern(name) {
  return new RegExp('(?<![\\p{L}\\p{N}])' + escapeRegex(name) + '(?![\\p{L}\\p{N}])', 'iu');
}

/**
 * Namen, unter denen eine Seite erwähnt werden kann: immer der volle Titel. Bei NSCs mit mehreren
 * Wörtern zusätzlich das letzte Wort („Hafenmeisterin Ysolde“ → „Ysolde“), wenn kein anderer Titel
 * dieses Wort enthält.
 */
export function namesFor(pages) {
  const lastWord = title => {
    const words = String(title).trim().split(/\s+/);
    return words.length > 1 ? words[words.length - 1] : '';
  };
  const wordCount = new Map();
  for (const page of pages) {
    for (const word of String(page.title).toLowerCase().split(/\s+/)) {
      wordCount.set(word, (wordCount.get(word) || 0) + 1);
    }
  }
  const names = new Map();
  for (const page of pages) {
    const list = [];
    const title = String(page.title || '').trim();
    if (title.length >= MIN_NAME_LENGTH) list.push(title);
    const short = lastWord(title);
    if (page.category === 'NSC' && short.length >= MIN_SHORT_NAME_LENGTH && wordCount.get(short.toLowerCase()) === 1) {
      list.push(short);
    }
    names.set(page.id, list);
  }
  return names;
}

/**
 * Kanten aus Erwähnungen. Ungerichtet zusammengefasst: { source, target, mutual } mit source < target.
 * Zusätzlich je Seite, wen sie erwähnt (outgoing) und von wem sie erwähnt wird (incoming).
 */
export function buildGraph(pages) {
  const list = Array.isArray(pages) ? pages : [];
  const names = namesFor(list);
  const patterns = new Map();
  for (const [id, pageNames] of names) {
    patterns.set(id, pageNames.map(namePattern));
  }
  const outgoing = new Map(list.map(page => [page.id, []]));
  const incoming = new Map(list.map(page => [page.id, []]));
  const edgeMap = new Map();

  for (const from of list) {
    const text = `${from.content || ''}`;
    if (!text) continue;
    for (const to of list) {
      if (to.id === from.id) continue;
      if (!(patterns.get(to.id) || []).some(pattern => pattern.test(text))) continue;
      outgoing.get(from.id).push(to.id);
      incoming.get(to.id).push(from.id);
      const [a, b] = from.id < to.id ? [from.id, to.id] : [to.id, from.id];
      const key = a + '|' + b;
      const existing = edgeMap.get(key);
      if (existing) existing.mutual = true;
      else edgeMap.set(key, { source: a, target: b, mutual: false });
    }
  }

  const nodes = list.map(page => ({
    id: page.id,
    title: page.title,
    category: page.category,
    degree: outgoing.get(page.id).length + incoming.get(page.id).length
  }));
  return { nodes, edges: [...edgeMap.values()], outgoing, incoming };
}

/** Knotenradius nach Zahl der Verbindungen. */
export function nodeRadius(degree) {
  return Math.min(26, 10 + Math.sqrt(degree || 0) * 4);
}

/**
 * Kräftesimulation: Abstoßung zwischen allen Knoten, Federn entlang der Kanten, leichter Zug zur Mitte
 * und zu einem Sektor je Kategorie (gleiche Kategorien liegen nah beieinander).
 * positions: optionale Map id → {x, y}, damit bekannte Knoten beim Neuaufbau ihren Platz behalten.
 */
export function createLayout(graph, { width = 800, height = 600, positions = new Map(), seed = 1 } = {}) {
  let random = seed;
  const rand = () => {
    random = (random * 16807) % 2147483647;
    return (random - 1) / 2147483646;
  };
  const categories = [...new Set(graph.nodes.map(node => node.category))].sort();
  const sector = new Map(categories.map((category, index) => {
    const angle = (index / Math.max(1, categories.length)) * Math.PI * 2;
    return [category, { x: Math.cos(angle), y: Math.sin(angle) }];
  }));

  const nodes = graph.nodes.map(node => {
    const known = positions.get(node.id);
    const dir = sector.get(node.category) || { x: 0, y: 0 };
    return {
      ...node,
      r: nodeRadius(node.degree),
      x: known ? known.x : width / 2 + dir.x * width * 0.3 + (rand() - 0.5) * 120,
      y: known ? known.y : height / 2 + dir.y * height * 0.3 + (rand() - 0.5) * 120,
      vx: 0,
      vy: 0,
      fixed: false
    };
  });
  const byId = new Map(nodes.map(node => [node.id, node]));
  const edges = graph.edges
    .map(edge => ({ ...edge, a: byId.get(edge.source), b: byId.get(edge.target) }))
    .filter(edge => edge.a && edge.b);

  const layout = {
    nodes,
    edges,
    byId,
    alpha: positions.size && nodes.every(node => positions.has(node.id)) ? 0.05 : 1,
    width,
    height,
    /** Ein Simulationsschritt. Gibt true zurück, solange sich noch etwas bewegt. */
    step() {
      if (layout.alpha < 0.005) return false;
      const alpha = layout.alpha;
      const cx = layout.width / 2;
      const cy = layout.height / 2;
      const spreadX = layout.width * 0.3;
      const spreadY = layout.height * 0.3;

      for (let i = 0; i < nodes.length; i++) {
        const n1 = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const n2 = nodes[j];
          let dx = n2.x - n1.x;
          let dy = n2.y - n1.y;
          let dist2 = dx * dx + dy * dy;
          if (dist2 < 0.01) {
            dx = rand() - 0.5;
            dy = rand() - 0.5;
            dist2 = dx * dx + dy * dy;
          }
          const dist = Math.sqrt(dist2);
          // Platz für Beschriftungen: Labels sind breiter als hoch, darum waagrecht mehr Abstand.
          const minDist = n1.r + n2.r + (Math.abs(dx) > Math.abs(dy) ? 110 : 55);
          const force = (5200 / dist2 + (dist < minDist ? (minDist - dist) * 0.2 : 0)) * alpha;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          n1.vx -= fx; n1.vy -= fy;
          n2.vx += fx; n2.vy += fy;
        }
      }
      for (const edge of edges) {
        const dx = edge.b.x - edge.a.x;
        const dy = edge.b.y - edge.a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const target = 150 + edge.a.r + edge.b.r;
        const force = (dist - target) * 0.04 * alpha;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        edge.a.vx += fx; edge.a.vy += fy;
        edge.b.vx -= fx; edge.b.vy -= fy;
      }
      for (const node of nodes) {
        const dir = sector.get(node.category) || { x: 0, y: 0 };
        node.vx += (cx + dir.x * spreadX - node.x) * 0.012 * alpha;
        node.vy += (cy + dir.y * spreadY - node.y) * 0.012 * alpha;
        if (node.fixed) {
          node.vx = 0;
          node.vy = 0;
          continue;
        }
        node.vx *= 0.6;
        node.vy *= 0.6;
        node.x += Math.max(-30, Math.min(30, node.vx));
        node.y += Math.max(-30, Math.min(30, node.vy));
      }
      layout.alpha *= 0.985;
      return true;
    },
    /** Wieder anstoßen (z. B. nach Ziehen oder „Neu anordnen“). */
    reheat(value = 0.6) {
      layout.alpha = Math.max(layout.alpha, value);
    },
    /** Rechnet ohne Animation, bis das Layout ruhig ist (für Tests und den ersten Aufbau). */
    settle(maxSteps = 600) {
      let steps = 0;
      while (steps < maxSteps && layout.step()) steps++;
      return steps;
    },
    /** Begrenzungsrahmen aller Knoten, für „Ansicht einpassen“. */
    bounds() {
      if (!nodes.length) return { minX: 0, minY: 0, maxX: layout.width, maxY: layout.height };
      let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
      for (const node of nodes) {
        minX = Math.min(minX, node.x - node.r);
        minY = Math.min(minY, node.y - node.r);
        maxX = Math.max(maxX, node.x + node.r);
        maxY = Math.max(maxY, node.y + node.r + 18);
      }
      return { minX, minY, maxX, maxY };
    }
  };
  return layout;
}

/** Seiten, die zur Suche passen (Titel oder Inhalt, Groß/klein egal). */
export function matchingIds(pages, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return null;
  return new Set(pages
    .filter(page => `${page.title} ${page.content || ''}`.toLowerCase().includes(q))
    .map(page => page.id));
}
