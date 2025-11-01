let currentStep = 0;
const tutorialText = [
  "Un grafo es una estructura formada por nodos (vértices) y conexiones entre ellos llamadas aristas.",
  "Imagina los nodos como puntos de una ciudad y las aristas como calles entre ellos.",
  "El Teorema de Grafos nos ayuda a encontrar rutas óptimas, como el camino más corto o más largo entre lugares.",
  "¡Ahora probemos con un mapa interactivo!"
];

function startTutorial(knows) {
  document.getElementById("intro").classList.add("hidden");
  if (knows) {
    document.getElementById("interactive").classList.remove("hidden");
  } else {
    document.getElementById("tutorial").classList.remove("hidden");
    document.getElementById("tutorial-text").innerText = tutorialText[currentStep];
  }
}

function nextStep() {
  currentStep++;
  if (currentStep < tutorialText.length) {
    document.getElementById("tutorial-text").innerText = tutorialText[currentStep];
  } else {
    document.getElementById("tutorial").classList.add("hidden");
    document.getElementById("interactive").classList.remove("hidden");
  }
}

// =========================
// GRAFO INTERACTIVO
// =========================
const canvas = document.getElementById("graphCanvas");
const ctx = canvas.getContext("2d");
let nodes = [];
let edges = [];

function addNode() {
  const x = Math.random() * (canvas.width - 50) + 25;
  const y = Math.random() * (canvas.height - 50) + 25;
  const label = `P${nodes.length + 1}`;
  nodes.push({ x, y, label });
  drawGraph();
}

function connectNodes() {
  if (nodes.length < 2) {
    alert("Agrega al menos dos puntos primero.");
    return;
  }
  const n1 = prompt("Conectar desde (ej. P1):");
  const n2 = prompt("Hasta (ej. P2):");
  const dist = parseFloat(prompt("Distancia entre ellos (en km):"));
  if (!n1 || !n2 || isNaN(dist)) return;
  edges.push({ from: n1.trim(), to: n2.trim(), distance: dist });
  drawGraph();
}

function drawGraph(path = []) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  edges.forEach(edge => {
    const nodeA = nodes.find(n => n.label === edge.from);
    const nodeB = nodes.find(n => n.label === edge.to);
    if (nodeA && nodeB) {
      ctx.beginPath();
      ctx.moveTo(nodeA.x, nodeA.y);
      ctx.lineTo(nodeB.x, nodeB.y);
      ctx.strokeStyle = path.includes(edge) ? "red" : "#333";
      ctx.lineWidth = path.includes(edge) ? 4 : 2;
      ctx.stroke();

      const midX = (nodeA.x + nodeB.x) / 2;
      const midY = (nodeA.y + nodeB.y) / 2;
      ctx.fillStyle = "#000";
      ctx.fillText(edge.distance + " km", midX, midY - 5);
    }
  });

  nodes.forEach(node => {
    ctx.beginPath();
    ctx.arc(node.x, node.y, 20, 0, 2 * Math.PI);
    ctx.fillStyle = "#007bff";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.fillText(node.label, node.x - 10, node.y + 5);
  });
}

// =========================
// ALGORITMOS DE RUTAS
// =========================
function buildGraph() {
  const graph = {};
  nodes.forEach(n => (graph[n.label] = {}));
  edges.forEach(e => {
    graph[e.from][e.to] = e.distance;
    graph[e.to][e.from] = e.distance;
  });
  return graph;
}

function shortestPath() {
  const start = prompt("Ruta más corta desde (ej. P1):");
  const end = prompt("Hasta (ej. P2):");
  const graph = buildGraph();
  const { path } = dijkstra(graph, start, end);
  if (!path.length) {
    alert("No hay ruta disponible.");
    return;
  }
  highlightPath(path);
}

function longestPath() {
  const start = prompt("Ruta más larga desde (ej. P1):");
  const end = prompt("Hasta (ej. P2):");
  const graph = buildGraph();
  const paths = findAllPaths(graph, start, end);
  if (paths.length === 0) {
    alert("No hay ruta posible.");
    return;
  }
  const longest = paths.reduce((a, b) => (pathDistance(graph, a) > pathDistance(graph, b) ? a : b));
  highlightPath(longest);
}

function dijkstra(graph, start, end) {
  const distances = {};
  const prev = {};
  const pq = new Set(Object.keys(graph));

  Object.keys(graph).forEach(v => (distances[v] = Infinity));
  distances[start] = 0;

  while (pq.size) {
    const u = [...pq].reduce((a, b) => (distances[a] < distances[b] ? a : b));
    pq.delete(u);

    if (u === end) break;

    for (const v in graph[u]) {
      const alt = distances[u] + graph[u][v];
      if (alt < distances[v]) {
        distances[v] = alt;
        prev[v] = u;
      }
    }
  }

  const path = [];
  let u = end;
  while (u) {
    path.unshift(u);
    u = prev[u];
  }
  return { path, distance: distances[end] };
}

function findAllPaths(graph, start, end, visited = new Set(), path = []) {
  visited.add(start);
  path.push(start);
  const paths = [];

  if (start === end) {
    paths.push([...path]);
  } else {
    for (const neighbor in graph[start]) {
      if (!visited.has(neighbor)) {
        paths.push(...findAllPaths(graph, neighbor, end, new Set(visited), [...path]));
      }
    }
  }
  return paths;
}

function pathDistance(graph, path) {
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    total += graph[path[i]][path[i + 1]];
  }
  return total;
}

function highlightPath(pathNodes) {
  const selectedEdges = [];
  for (let i = 0; i < pathNodes.length - 1; i++) {
    const edge = edges.find(
      e =>
        (e.from === pathNodes[i] && e.to === pathNodes[i + 1]) ||
        (e.to === pathNodes[i] && e.from === pathNodes[i + 1])
    );
    if (edge) selectedEdges.push(edge);
  }
  drawGraph(selectedEdges);
}

function clearGraph() {
  nodes = [];
  edges = [];
  drawGraph();
}