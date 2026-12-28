/* Tesseract dos quatro critérios.
   O mesmo arquivo serve ao build (gera o SVG estático, via require no .eleventy.js) e ao navegador (anima o SVG).
   Sem JavaScript no navegador, as páginas mostram o desenho estático. */
(function (root) {
  var VERTICES = [];
  for (var i = 0; i < 16; i++) VERTICES.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);

  // Arestas: pares de vértices que diferem em uma única coordenada (32).
  var EDGES = [];
  for (var a = 0; a < 16; a++) for (var bit = 1; bit < 16; bit *= 2) if (!(a & bit)) EDGES.push([a, a | bit]);

  // As 24 faces e o critério de cada uma: 6 faces por critério, na ordem de src/_data/criterios.json.
  var FACES = [
    [0, 4, 12, 8], [2, 6, 14, 10], [1, 5, 13, 9], [3, 7, 15, 11], [0, 2, 10, 8], [4, 6, 14, 12], [1, 3, 11, 9], [5, 7, 15, 13],
    [0, 2, 6, 4], [8, 10, 14, 12], [1, 3, 7, 5], [9, 11, 15, 13], [0, 1, 9, 8], [4, 5, 13, 12], [2, 3, 11, 10], [6, 7, 15, 14],
    [0, 1, 5, 4], [8, 9, 13, 12], [2, 3, 7, 6], [10, 11, 15, 14], [0, 1, 3, 2], [8, 9, 11, 10], [4, 5, 7, 6], [12, 13, 15, 14]
  ];
  var FACE_CRITERION = [0, 1, 1, 0, 0, 2, 2, 0, 0, 3, 3, 0, 1, 2, 2, 1, 1, 3, 3, 1, 2, 3, 3, 2];

  // Uma aresta acende com todo critério que tenha uma face apoiada nela.
  var EDGE_CRITERIA = EDGES.map(function (edge) {
    return [0, 1, 2, 3].filter(function (criterion) {
      return FACES.some(function (face, index) {
        return FACE_CRITERION[index] === criterion && face.indexOf(edge[0]) !== -1 && face.indexOf(edge[1]) !== -1;
      });
    });
  });

  var INITIAL_PHASE = 0.5;

  // Rotação em 4D, projeção em 3D e depois em 2D, num quadro de 400 x 400.
  function project(t) {
    var ca = Math.cos(t), sa = Math.sin(t), cb = Math.cos(t * 0.37), sb = Math.sin(t * 0.37);
    var cy = Math.cos(0.55), sy = Math.sin(0.55), cx = Math.cos(-0.42), sx = Math.sin(-0.42);
    return VERTICES.map(function (v) {
      var x = v[0] * ca - v[3] * sa, w = v[0] * sa + v[3] * ca;
      var y = v[1] * cb - v[2] * sb, z = v[1] * sb + v[2] * cb;
      var q = 2.2 / (3 - w);
      x *= q; y *= q; z *= q;
      var x2 = x * cy + z * sy, z2 = -x * sy + z * cy;
      var y2 = y * cx - z2 * sx, z3 = y * sx + z2 * cx;
      var p = 5 / (5 - z3);
      return [(200 + x2 * p * 78).toFixed(1), (200 + y2 * p * 78).toFixed(1)];
    });
  }

  function facePoints(points, face) {
    return face.map(function (v) { return points[v].join(','); }).join(' ');
  }

  // SVG decorativo: o texto ao lado já nomeia o critério. `active` é 'all' ou o índice do critério (0 a 3).
  function render(active, animated) {
    var points = project(INITIAL_PHASE);
    var faces = FACES.map(function (face, index) {
      return '<polygon class="tesseract__face tesseract__face--' + FACE_CRITERION[index] + '" points="' + facePoints(points, face) + '"/>';
    }).join('');
    var edges = EDGES.map(function (edge, index) {
      var from = points[edge[0]], to = points[edge[1]];
      var classes = EDGE_CRITERIA[index].map(function (criterion) { return ' tesseract__edge--' + criterion; }).join('');
      return '<line class="tesseract__edge' + classes + '" x1="' + from[0] + '" y1="' + from[1] + '" x2="' + to[0] + '" y2="' + to[1] + '"/>';
    }).join('');
    var vertices = points.map(function (point) {
      return '<circle class="tesseract__vertex" cx="' + point[0] + '" cy="' + point[1] + '" r="2.5"/>';
    }).join('');
    return '<svg class="tesseract" data-active="' + active + '"' + (animated ? ' data-tesseract' : '') +
      ' viewBox="16 16 368 368" aria-hidden="true" focusable="false"><g class="tesseract__faces">' + faces + '</g>' + edges + vertices + '</svg>';
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = {EDGES: EDGES, EDGE_CRITERIA: EDGE_CRITERIA, FACES: FACES, FACE_CRITERION: FACE_CRITERION, project: project, render: render};
    return;
  }

  /* ---- Navegador ---- */
  var doc = root.document;
  var svg = doc.querySelector('svg[data-tesseract]');
  if (!svg) return;

  var faces = svg.querySelectorAll('.tesseract__face');
  var edges = svg.querySelectorAll('.tesseract__edge');
  var vertices = svg.querySelectorAll('.tesseract__vertex');
  var steps = Array.prototype.slice.call(doc.querySelectorAll('[data-step]'));
  var toggle = doc.querySelector('[data-tesseract-toggle]');
  var reducedMotion = root.matchMedia('(prefers-reduced-motion: reduce)');
  var wide = root.matchMedia('(min-width: 60rem)');

  var phase = INITIAL_PHASE, boost = 0, last = 0, frame = 0;
  var paused = false, visible = true;

  function draw() {
    var points = project(phase);
    faces.forEach(function (face, index) { face.setAttribute('points', facePoints(points, FACES[index])); });
    edges.forEach(function (edge, index) {
      var from = points[EDGES[index][0]], to = points[EDGES[index][1]];
      edge.setAttribute('x1', from[0]); edge.setAttribute('y1', from[1]);
      edge.setAttribute('x2', to[0]); edge.setAttribute('y2', to[1]);
    });
    vertices.forEach(function (vertex, index) {
      vertex.setAttribute('cx', points[index][0]); vertex.setAttribute('cy', points[index][1]);
    });
  }

  function canSpin() { return !paused && visible && wide.matches && !reducedMotion.matches && !doc.hidden; }

  function tick(now) {
    var elapsed = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    phase += (0.24 + 1.9 * boost * boost) * elapsed;
    boost = Math.max(0, boost - elapsed / 1.6);
    draw();
    frame = canSpin() ? root.requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (frame || !canSpin()) return;
    last = 0;
    frame = root.requestAnimationFrame(tick);
  }

  function activate(step) {
    if (svg.getAttribute('data-active') === step) return;
    svg.setAttribute('data-active', step);
    boost = 1;
  }

  // O critério ativo é o último cujo texto já chegou à parte central da tela. O texto entra subindo e sai subindo.
  function update() {
    var height = root.innerHeight;
    var animateText = wide.matches && !reducedMotion.matches;
    var active = steps[0];
    var centers = steps.map(function (step) {
      var box = step.getBoundingClientRect();
      return box.top + box.height / 2;
    });

    steps.forEach(function (step, index) {
      var text = step.firstElementChild;
      if (centers[index] < height * 0.68) active = step;
      if (!animateText) { text.style.opacity = ''; text.style.transform = ''; return; }
      var distance = (centers[index] - height / 2) / (height / 2);
      if (index === 0 && distance > 0) distance = 0;
      // Folga central de 0,4: a saída de um texto se sobrepõe à entrada do seguinte, sem instante vazio.
      var opacity = Math.max(0, Math.min(1, 1 - Math.max(0, Math.abs(distance) - 0.4) * 1.5));
      text.style.opacity = opacity.toFixed(3);
      text.style.transform = 'translate3d(0,' + (distance * 56).toFixed(1) + 'px,0)';
    });
    activate(active.getAttribute('data-step'));
  }

  var scheduled = false;
  function requestUpdate() {
    if (scheduled) return;
    scheduled = true;
    root.requestAnimationFrame(function () { scheduled = false; update(); });
  }

  root.addEventListener('scroll', requestUpdate, {passive: true});
  root.addEventListener('resize', requestUpdate);
  doc.addEventListener('visibilitychange', wake);

  function syncMotion() {
    if (toggle) toggle.hidden = reducedMotion.matches;
    requestUpdate();
    wake();
  }
  reducedMotion.addEventListener('change', syncMotion);
  wide.addEventListener('change', syncMotion);

  if ('IntersectionObserver' in root) {
    new root.IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      wake();
    }).observe(svg);
  }

  // WCAG 2.2.2: movimento contínuo precisa de um modo de parar.
  if (toggle) {
    toggle.addEventListener('click', function () {
      paused = !paused;
      toggle.classList.toggle('is-paused', paused);
      toggle.setAttribute('aria-label', paused ? 'Retomar a rotação do tesseract' : 'Pausar a rotação do tesseract');
      wake();
    });
  }

  update();
  syncMotion();
})(typeof window === 'undefined' ? globalThis : window);
