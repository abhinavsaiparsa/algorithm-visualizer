// ========================================================
// ALGORITHM VISUALIZER - Full Implementation
// ========================================================

(function () {
    'use strict';

    // ========== STATE ==========
    const state = {
        mode: 'graph', // graph, recursion, sorting
        currentAlgo: 'bfs',
        currentTool: 'addNode',
        isRunning: false,
        isPaused: false,
        speed: 50,
        stepMode: false,
        stepResolve: null,
        darkTheme: true,

        // Graph state
        graph: {
            nodes: [],
            edges: [],
            adjacency: {},
            startNode: null,
            endNode: null,
            directed: false,
            nextId: 0,
        },

        // Edge creation state
        edgeStart: null,

        // Canvas interaction
        dragNode: null,
        hoveredNode: null,
        mousePos: { x: 0, y: 0 },

        // Animation
        animationSteps: [],
        currentStep: 0,
        animationTimer: null,

        // Sorting state
        sortingArray: [],
        sortingStates: [],

        // Recursion state
        recursionTree: null,
        recursionSteps: [],

        // Stats
        stats: { nodes: 0, edges: 0, steps: 0, time: 0 }
    };

    // ========== DOM ELEMENTS ==========
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const canvas = $('#mainCanvas');
    const ctx = canvas.getContext('2d');
    const recursionCanvas = $('#recursionCanvas');
    const rctx = recursionCanvas ? recursionCanvas.getContext('2d') : null;

    // ========== ALGORITHM INFO DATABASE ==========
    const algoInfo = {
        bfs: {
            title: 'Breadth-First Search (BFS)',
            desc: 'Explores all neighbors at the present depth before moving to nodes at the next depth level. Uses a queue data structure.',
            time: 'O(V + E)',
            space: 'O(V)',
            pseudo: `BFS(graph, start):
  queue ← [start]
  visited ← {start}
  while queue not empty:
    node ← queue.dequeue()
    process(node)
    for neighbor in adj[node]:
      if neighbor not visited:
        visited.add(neighbor)
        queue.enqueue(neighbor)`
        },
        dfs: {
            title: 'Depth-First Search (DFS)',
            desc: 'Explores as far as possible along each branch before backtracking. Uses a stack (or recursion).',
            time: 'O(V + E)',
            space: 'O(V)',
            pseudo: `DFS(graph, start):
  stack ← [start]
  visited ← {}
  while stack not empty:
    node ← stack.pop()
    if node not in visited:
      visited.add(node)
      process(node)
      for neighbor in adj[node]:
        stack.push(neighbor)`
        },
        dijkstra: {
            title: "Dijkstra's Shortest Path",
            desc: 'Finds the shortest path from a source node to all other nodes in a weighted graph with non-negative weights.',
            time: 'O((V+E) log V)',
            space: 'O(V)',
            pseudo: `Dijkstra(graph, start):
  dist[start] ← 0
  pq ← MinHeap with (0, start)
  while pq not empty:
    (d, u) ← pq.extractMin()
    if d > dist[u]: continue
    for (v, w) in adj[u]:
      if dist[u]+w < dist[v]:
        dist[v] ← dist[u]+w
        prev[v] ← u
        pq.insert(dist[v], v)`
        },
        kruskal: {
            title: "Kruskal's MST",
            desc: "Finds a minimum spanning tree by sorting edges and adding them if they don't form a cycle. Uses Union-Find.",
            time: 'O(E log E)',
            space: 'O(V)',
            pseudo: `Kruskal(graph):
  sort edges by weight
  uf ← UnionFind(V)
  mst ← []
  for (u, v, w) in sorted edges:
    if uf.find(u) ≠ uf.find(v):
      uf.union(u, v)
      mst.add((u, v, w))
  return mst`
        },
        astar: {
            title: 'A* Search',
            desc: 'Finds the shortest path using heuristics to guide the search. Combines actual cost with estimated cost to goal.',
            time: 'O(E log V)',
            space: 'O(V)',
            pseudo: `A*(graph, start, goal):
  open ← MinHeap with (h(start), start)
  g[start] ← 0
  while open not empty:
    (f, u) ← open.extractMin()
    if u = goal: return path
    for (v, w) in adj[u]:
      ng ← g[u] + w
      if ng < g[v]:
        g[v] ← ng
        f[v] ← ng + h(v)
        prev[v] ← u
        open.insert(f[v], v)`
        },
        fibonacci: {
            title: 'Fibonacci (Recursive)',
            desc: 'Computes the nth Fibonacci number using naive recursion. Demonstrates exponential time from overlapping subproblems.',
            time: 'O(2ⁿ)',
            space: 'O(n)',
            pseudo: `fib(n):
  if n ≤ 1: return n
  return fib(n-1) + fib(n-2)`
        },
        factorial: {
            title: 'Factorial (Recursive)',
            desc: 'Computes n! = n × (n-1) × ... × 1 using recursion. A classic example of linear recursion.',
            time: 'O(n)',
            space: 'O(n)',
            pseudo: `factorial(n):
  if n ≤ 1: return 1
  return n × factorial(n - 1)`
        },
        hanoi: {
            title: 'Tower of Hanoi',
            desc: 'Solves the Tower of Hanoi puzzle: move n disks from source to target using an auxiliary peg.',
            time: 'O(2ⁿ)',
            space: 'O(n)',
            pseudo: `hanoi(n, src, aux, dst):
  if n = 1:
    move disk 1: src → dst
    return
  hanoi(n-1, src, dst, aux)
  move disk n: src → dst
  hanoi(n-1, aux, src, dst)`
        },
        power: {
            title: 'Power (Fast Exponentiation)',
            desc: 'Computes x^n using divide and conquer. Squares the result when n is even, reducing calls logarithmically.',
            time: 'O(log n)',
            space: 'O(log n)',
            pseudo: `power(x, n):
  if n = 0: return 1
  if n is even:
    half ← power(x, n/2)
    return half × half
  else:
    return x × power(x, n-1)`
        },
        nqueens: {
            title: 'N-Queens (Backtracking)',
            desc: 'Places N queens on an N×N chessboard such that no two queens threaten each other. Uses recursive backtracking.',
            time: 'O(N!)',
            space: 'O(N²)',
            pseudo: `nqueens(board, row):
  if row = N: solution found!
  for col in 0..N-1:
    if isSafe(board, row, col):
      board[row][col] ← Q
      nqueens(board, row+1)
      board[row][col] ← .`
        },
        mergesort: {
            title: 'Merge Sort',
            desc: 'Divides array in half, recursively sorts each half, then merges them. A stable, divide-and-conquer sort.',
            time: 'O(n log n)',
            space: 'O(n)',
            pseudo: `mergeSort(arr, l, r):
  if l < r:
    mid ← (l + r) / 2
    mergeSort(arr, l, mid)
    mergeSort(arr, mid+1, r)
    merge(arr, l, mid, r)`
        },
        quicksort: {
            title: 'Quick Sort',
            desc: 'Picks a pivot element, partitions the array around it, and recursively sorts the sub-arrays.',
            time: 'O(n log n) avg',
            space: 'O(log n)',
            pseudo: `quickSort(arr, lo, hi):
  if lo < hi:
    p ← partition(arr, lo, hi)
    quickSort(arr, lo, p-1)
    quickSort(arr, p+1, hi)`
        },
        heapsort: {
            title: 'Heap Sort',
            desc: 'Builds a max-heap, then repeatedly extracts the maximum and places it at the end.',
            time: 'O(n log n)',
            space: 'O(1)',
            pseudo: `heapSort(arr):
  buildMaxHeap(arr)
  for i = n-1 down to 1:
    swap(arr[0], arr[i])
    heapify(arr, 0, i)`
        },
        bubblesort: {
            title: 'Bubble Sort',
            desc: 'Repeatedly swaps adjacent elements if they are in wrong order. Simple but inefficient.',
            time: 'O(n²)',
            space: 'O(1)',
            pseudo: `bubbleSort(arr):
  for i = 0 to n-1:
    for j = 0 to n-i-2:
      if arr[j] > arr[j+1]:
        swap(arr[j], arr[j+1])`
        }
    };

    // ========== INITIALIZATION ==========
    function init() {
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        bindEvents();
        updateAlgoInfo();
        updateStats();
        renderLoop();
    }

    function resizeCanvas() {
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);

        if (recursionCanvas) {
            recursionCanvas.width = rect.width * window.devicePixelRatio;
            recursionCanvas.height = rect.height * window.devicePixelRatio;
            recursionCanvas.style.width = rect.width + 'px';
            recursionCanvas.style.height = rect.height + 'px';
            rctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
        }
    }

    // ========== EVENT BINDING ==========
    function bindEvents() {
        // Nav tabs
        $$('.nav-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                $$('.nav-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                switchMode(tab.dataset.mode);
            });
        });

        // Algo selectors (delegated)
        document.addEventListener('click', (e) => {
            const algoBtn = e.target.closest('.algo-btn');
            if (algoBtn) {
                const panel = algoBtn.closest('.panel');
                panel.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
                algoBtn.classList.add('active');
                state.currentAlgo = algoBtn.dataset.algo;
                updateAlgoInfo();
            }
        });

        // Tool selectors
        $$('.tool-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                $$('.tool-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.currentTool = btn.dataset.tool;
                state.edgeStart = null;
            });
        });

        // Preset graphs
        $$('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => generatePreset(btn.dataset.preset));
        });

        // Canvas events
        canvas.addEventListener('mousedown', onCanvasMouseDown);
        canvas.addEventListener('mousemove', onCanvasMouseMove);
        canvas.addEventListener('mouseup', onCanvasMouseUp);
        canvas.addEventListener('dblclick', onCanvasDoubleClick);
        canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        // Buttons
        $('#runBtn').addEventListener('click', runGraphAlgorithm);
        $('#stepBtn').addEventListener('click', stepGraphAlgorithm);
        $('#resetBtn').addEventListener('click', resetVisualization);
        $('#clearBtn').addEventListener('click', clearAll);

        $('#runRecursionBtn').addEventListener('click', runRecursion);
        $('#stepRecursionBtn').addEventListener('click', stepRecursion);
        $('#resetRecursionBtn').addEventListener('click', resetVisualization);

        $('#runSortBtn').addEventListener('click', runSorting);
        $('#shuffleBtn').addEventListener('click', shuffleArray);
        $('#resetSortBtn').addEventListener('click', resetSorting);

        // Speed slider
        $('#speedSlider').addEventListener('input', (e) => {
            state.speed = parseInt(e.target.value);
        });

        // Array size slider
        $('#arraySizeSlider').addEventListener('input', (e) => {
            $('#arraySizeLabel').textContent = e.target.value;
        });

        // Directed toggle
        $('#directedToggle').addEventListener('change', (e) => {
            state.graph.directed = e.target.checked;
        });

        // Theme toggle
        $('#themeToggle').addEventListener('click', () => {
            state.darkTheme = !state.darkTheme;
            document.body.classList.toggle('light-theme', !state.darkTheme);
            $('#themeToggle').textContent = state.darkTheme ? '🌙' : '☀️';
        });
    }

    // ========== MODE SWITCHING ==========
    function switchMode(mode) {
        state.mode = mode;
        stopAnimation();

        $('#graphPanel').classList.toggle('hidden', mode !== 'graph');
        $('#recursionPanel').classList.toggle('hidden', mode !== 'recursion');
        $('#sortingPanel').classList.toggle('hidden', mode !== 'sorting');

        canvas.classList.toggle('hidden', mode === 'sorting');
        $('#sortingContainer').classList.toggle('hidden', mode !== 'sorting');
        $('#recursionContainer').classList.toggle('hidden', mode !== 'recursion');

        if (mode === 'sorting') {
            generateSortingArray();
        }

        if (mode === 'graph') {
            state.currentAlgo = $('#graphPanel .algo-btn.active').dataset.algo;
        } else if (mode === 'recursion') {
            state.currentAlgo = $('#recursionPanel .algo-btn.active').dataset.algo;
        } else {
            state.currentAlgo = $('#sortingPanel .algo-btn.active').dataset.algo;
        }

        const overlay = $('#canvasOverlay');
        overlay.classList.toggle('hidden', mode !== 'graph' || state.graph.nodes.length > 0);

        updateAlgoInfo();
    }

    // ========== CANVAS INTERACTION ==========
    function getCanvasPos(e) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    function findNodeAt(x, y) {
        for (let i = state.graph.nodes.length - 1; i >= 0; i--) {
            const node = state.graph.nodes[i];
            const dx = node.x - x;
            const dy = node.y - y;
            if (dx * dx + dy * dy <= 625) return node; // radius 25
        }
        return null;
    }

    function onCanvasMouseDown(e) {
        if (state.mode !== 'graph') return;
        const pos = getCanvasPos(e);
        const node = findNodeAt(pos.x, pos.y);

        if (state.currentTool === 'addNode') {
            if (node) {
                state.dragNode = node;
            } else {
                addNode(pos.x, pos.y);
            }
        } else if (state.currentTool === 'addEdge') {
            if (node) {
                if (!state.edgeStart) {
                    state.edgeStart = node;
                    node._edgeStartHighlight = true;
                } else {
                    if (state.edgeStart !== node) {
                        const weight = parseInt($('#edgeWeight').value) || 1;
                        addEdge(state.edgeStart.id, node.id, weight);
                    }
                    state.edgeStart._edgeStartHighlight = false;
                    state.edgeStart = null;
                }
            }
        } else if (state.currentTool === 'setStart') {
            if (node) {
                state.graph.startNode = node.id;
                log(`Start node set to ${node.label}`, 'info');
            }
        } else if (state.currentTool === 'setEnd') {
            if (node) {
                state.graph.endNode = node.id;
                log(`End node set to ${node.label}`, 'info');
            }
        } else if (state.currentTool === 'delete') {
            if (node) {
                deleteNode(node.id);
            } else {
                const edge = findEdgeAt(pos.x, pos.y);
                if (edge) deleteEdge(edge);
            }
        }
    }

    function onCanvasMouseMove(e) {
        const pos = getCanvasPos(e);
        state.mousePos = pos;

        if (state.dragNode) {
            state.dragNode.x = pos.x;
            state.dragNode.y = pos.y;
        }

        state.hoveredNode = findNodeAt(pos.x, pos.y);
        canvas.style.cursor = state.hoveredNode ? 'pointer' : 'crosshair';
    }

    function onCanvasMouseUp() {
        state.dragNode = null;
    }

    function onCanvasDoubleClick(e) {
        if (state.mode !== 'graph') return;
        const pos = getCanvasPos(e);
        const node = findNodeAt(pos.x, pos.y);
        if (!node) {
            addNode(pos.x, pos.y);
        }
    }

    function findEdgeAt(x, y) {
        for (const edge of state.graph.edges) {
            const n1 = state.graph.nodes.find(n => n.id === edge.from);
            const n2 = state.graph.nodes.find(n => n.id === edge.to);
            if (!n1 || !n2) continue;
            const dist = pointToSegmentDist(x, y, n1.x, n1.y, n2.x, n2.y);
            if (dist < 10) return edge;
        }
        return null;
    }

    function pointToSegmentDist(px, py, x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        let t = lenSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lenSq;
        t = Math.max(0, Math.min(1, t));
        const projX = x1 + t * dx;
        const projY = y1 + t * dy;
        return Math.hypot(px - projX, py - projY);
    }

    // ========== GRAPH OPERATIONS ==========
    function addNode(x, y) {
        const id = state.graph.nextId++;
        const label = String.fromCharCode(65 + (id % 26)) + (id >= 26 ? Math.floor(id / 26) : '');
        const node = {
            id, label, x, y,
            state: 'default', // default, visiting, visited, path, start, end
            distance: Infinity,
            parent: null,
            _pulseAnim: 0,
        };
        state.graph.nodes.push(node);
        state.graph.adjacency[id] = [];

        if (state.graph.nodes.length === 1) {
            state.graph.startNode = id;
        }

        updateStats();
        $('#canvasOverlay').classList.add('hidden');
        log(`Added node ${label}`, 'info');
    }

    function addEdge(fromId, toId, weight = 1) {
        // Check duplicate
        const exists = state.graph.edges.some(e =>
            (e.from === fromId && e.to === toId) ||
            (!state.graph.directed && e.from === toId && e.to === fromId)
        );
        if (exists) return;

        const edge = {
            from: fromId,
            to: toId,
            weight,
            state: 'default', // default, highlight, path, mst
            id: `${fromId}-${toId}`
        };
        state.graph.edges.push(edge);

        state.graph.adjacency[fromId].push({ node: toId, weight, edgeId: edge.id });
        if (!state.graph.directed) {
            state.graph.adjacency[toId].push({ node: fromId, weight, edgeId: edge.id });
        }

        const n1 = state.graph.nodes.find(n => n.id === fromId);
        const n2 = state.graph.nodes.find(n => n.id === toId);
        log(`Added edge ${n1.label} → ${n2.label} (w:${weight})`, 'info');
        updateStats();
    }

    function deleteNode(id) {
        state.graph.nodes = state.graph.nodes.filter(n => n.id !== id);
        state.graph.edges = state.graph.edges.filter(e => e.from !== id && e.to !== id);

        delete state.graph.adjacency[id];
        for (const key in state.graph.adjacency) {
            state.graph.adjacency[key] = state.graph.adjacency[key].filter(a => a.node !== id);
        }

        if (state.graph.startNode === id) state.graph.startNode = state.graph.nodes[0]?.id ?? null;
        if (state.graph.endNode === id) state.graph.endNode = null;

        updateStats();
        log(`Deleted node`, 'info');
    }

    function deleteEdge(edge) {
        state.graph.edges = state.graph.edges.filter(e => e !== edge);
        state.graph.adjacency[edge.from] = state.graph.adjacency[edge.from].filter(a => a.node !== edge.to);
        if (!state.graph.directed && state.graph.adjacency[edge.to]) {
            state.graph.adjacency[edge.to] = state.graph.adjacency[edge.to].filter(a => a.node !== edge.from);
        }
        updateStats();
        log(`Deleted edge`, 'info');
    }

    // ========== PRESET GRAPHS ==========
    function generatePreset(type) {
        clearAll();
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const cx = w / 2;
        const cy = h / 2;

        if (type === 'random') {
            const count = 8 + Math.floor(Math.random() * 5);
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2;
                const r = 120 + Math.random() * 100;
                addNode(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
            }
            // Random edges
            const nodes = state.graph.nodes;
            for (let i = 0; i < nodes.length; i++) {
                const connections = 1 + Math.floor(Math.random() * 3);
                for (let c = 0; c < connections; c++) {
                    const j = Math.floor(Math.random() * nodes.length);
                    if (i !== j) {
                        addEdge(nodes[i].id, nodes[j].id, 1 + Math.floor(Math.random() * 9));
                    }
                }
            }
        } else if (type === 'grid') {
            const cols = 5, rows = 4;
            const spacing = 90;
            const startX = cx - (cols - 1) * spacing / 2;
            const startY = cy - (rows - 1) * spacing / 2;
            const grid = [];
            for (let r = 0; r < rows; r++) {
                grid[r] = [];
                for (let c = 0; c < cols; c++) {
                    addNode(startX + c * spacing, startY + r * spacing);
                    grid[r][c] = state.graph.nodes[state.graph.nodes.length - 1].id;
                }
            }
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    if (c < cols - 1) addEdge(grid[r][c], grid[r][c + 1], 1);
                    if (r < rows - 1) addEdge(grid[r][c], grid[r + 1][c], 1);
                }
            }
            state.graph.endNode = grid[rows - 1][cols - 1];
        } else if (type === 'tree') {
            const levels = 4;
            let id = 0;
            const positions = [];
            for (let level = 0; level < levels; level++) {
                const count = Math.pow(2, level);
                const levelWidth = count * 80;
                const startX = cx - levelWidth / 2 + 40;
                for (let i = 0; i < count; i++) {
                    addNode(startX + i * 80, 60 + level * 100);
                    positions.push({ id: state.graph.nodes[state.graph.nodes.length - 1].id, level, index: i });
                }
            }
            for (const pos of positions) {
                if (pos.level > 0) {
                    const parentIndex = Math.floor(pos.index / 2);
                    const parent = positions.find(p => p.level === pos.level - 1 && p.index === parentIndex);
                    if (parent) addEdge(parent.id, pos.id, 1);
                }
            }
        } else if (type === 'complete') {
            const count = 6;
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
                addNode(cx + Math.cos(angle) * 150, cy + Math.sin(angle) * 150);
            }
            const nodes = state.graph.nodes;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    addEdge(nodes[i].id, nodes[j].id, 1 + Math.floor(Math.random() * 9));
                }
            }
        }

        state.graph.startNode = state.graph.nodes[0]?.id ?? null;
        updateStats();
    }

    // ========== RENDERING ==========
    let lastTime = 0;
    function renderLoop(time = 0) {
        const dt = (time - lastTime) / 1000;
        lastTime = time;

        if (state.mode === 'graph') {
            renderGraph(dt);
        } else if (state.mode === 'recursion') {
            renderRecursionTree();
        }

        requestAnimationFrame(renderLoop);
    }

    function renderGraph(dt) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        // Draw grid dots
        drawGridDots(w, h);

        // Draw edges
        for (const edge of state.graph.edges) {
            drawEdge(edge);
        }

        // Draw edge being created
        if (state.edgeStart && state.currentTool === 'addEdge') {
            ctx.beginPath();
            ctx.moveTo(state.edgeStart.x, state.edgeStart.y);
            ctx.lineTo(state.mousePos.x, state.mousePos.y);
            ctx.strokeStyle = 'rgba(108, 92, 231, 0.5)';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Draw nodes
        for (const node of state.graph.nodes) {
            // Update pulse animation
            if (node.state === 'visiting') {
                node._pulseAnim = (node._pulseAnim || 0) + (dt || 0.016) * 4;
            }
            drawNode(node);
        }
    }

    function drawGridDots(w, h) {
        const spacing = 30;
        ctx.fillStyle = 'rgba(100, 100, 150, 0.08)';
        for (let x = spacing; x < w; x += spacing) {
            for (let y = spacing; y < h; y += spacing) {
                ctx.beginPath();
                ctx.arc(x, y, 1, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    function getNodeColor(nodeState) {
        const colors = {
            default: '#3a3a6e',
            visiting: '#6c5ce7',
            visited: '#00cec9',
            path: '#fdcb6e',
            start: '#55efc4',
            end: '#fd79a8'
        };
        return colors[nodeState] || colors.default;
    }

    function getNodeGlow(nodeState) {
        const glows = {
            visiting: 'rgba(108, 92, 231, 0.6)',
            visited: 'rgba(0, 206, 201, 0.3)',
            path: 'rgba(253, 203, 110, 0.5)',
            start: 'rgba(85, 239, 196, 0.4)',
            end: 'rgba(253, 121, 168, 0.4)'
        };
        return glows[nodeState] || null;
    }

    function drawNode(node) {
        const radius = 22;
        const isStart = node.id === state.graph.startNode;
        const isEnd = node.id === state.graph.endNode;
        const displayState = isStart && node.state === 'default' ? 'start'
            : isEnd && node.state === 'default' ? 'end'
                : node.state;

        const color = getNodeColor(displayState);
        const glow = getNodeGlow(displayState);
        const isHovered = state.hoveredNode === node;

        // Glow
        if (glow) {
            ctx.shadowColor = glow;
            ctx.shadowBlur = 20 + (displayState === 'visiting' ? Math.sin(node._pulseAnim || 0) * 10 : 0);
        }

        // Outer ring for pulse
        if (displayState === 'visiting') {
            const pulseRadius = radius + 4 + Math.sin(node._pulseAnim || 0) * 4;
            ctx.beginPath();
            ctx.arc(node.x, node.y, pulseRadius, 0, Math.PI * 2);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.3 + Math.sin(node._pulseAnim || 0) * 0.2;
            ctx.stroke();
            ctx.globalAlpha = 1;
        }

        // Main circle
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);

        const gradient = ctx.createRadialGradient(node.x - 6, node.y - 6, 2, node.x, node.y, radius);
        gradient.addColorStop(0, lightenColor(color, 30));
        gradient.addColorStop(1, color);
        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;

        // Border
        ctx.lineWidth = isHovered ? 3 : 2;
        ctx.strokeStyle = isHovered ? '#fff' : lightenColor(color, 40);
        ctx.stroke();

        // Label
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.label, node.x, node.y);

        // Distance label
        if (node.distance !== Infinity && node.distance !== undefined && node.distance > 0) {
            ctx.fillStyle = 'rgba(253, 203, 110, 0.9)';
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.fillText(`d:${node.distance}`, node.x, node.y + radius + 14);
        }

        // Edge start highlight
        if (node._edgeStartHighlight) {
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius + 6, 0, Math.PI * 2);
            ctx.strokeStyle = '#6c5ce7';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }

    function drawEdge(edge) {
        const n1 = state.graph.nodes.find(n => n.id === edge.from);
        const n2 = state.graph.nodes.find(n => n.id === edge.to);
        if (!n1 || !n2) return;

        const colors = {
            default: 'rgba(100, 100, 160, 0.4)',
            highlight: '#6c5ce7',
            path: '#fdcb6e',
            mst: '#55efc4',
            visited: 'rgba(0, 206, 201, 0.5)'
        };

        const color = colors[edge.state] || colors.default;
        const lineWidth = edge.state === 'default' ? 1.5 : 3;

        // Glow for highlighted edges
        if (edge.state !== 'default') {
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
        }

        ctx.beginPath();

        // Calculate edge direction
        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;

        const startX = n1.x + ux * 24;
        const startY = n1.y + uy * 24;
        const endX = n2.x - ux * 24;
        const endY = n2.y - uy * 24;

        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.stroke();

        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;

        // Arrow for directed graphs
        if (state.graph.directed) {
            const arrowSize = 10;
            const angle = Math.atan2(dy, dx);
            ctx.beginPath();
            ctx.moveTo(endX, endY);
            ctx.lineTo(endX - arrowSize * Math.cos(angle - 0.4), endY - arrowSize * Math.sin(angle - 0.4));
            ctx.lineTo(endX - arrowSize * Math.cos(angle + 0.4), endY - arrowSize * Math.sin(angle + 0.4));
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();
        }

        // Weight label
        if (edge.weight > 1 || state.graph.edges.some(e => e.weight > 1)) {
            const midX = (n1.x + n2.x) / 2;
            const midY = (n1.y + n2.y) / 2;

            const offsetX = -uy * 14;
            const offsetY = ux * 14;

            ctx.fillStyle = 'rgba(0,0,0,0.6)';
            ctx.beginPath();
            ctx.roundRect(midX + offsetX - 12, midY + offsetY - 9, 24, 18, 4);
            ctx.fill();

            ctx.fillStyle = '#fdcb6e';
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(edge.weight, midX + offsetX, midY + offsetY);
        }
    }

    function lightenColor(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const r = Math.min(255, (num >> 16) + percent);
        const g = Math.min(255, ((num >> 8) & 0x00FF) + percent);
        const b = Math.min(255, (num & 0x0000FF) + percent);
        return `rgb(${r},${g},${b})`;
    }

    // ========== ALGORITHM EXECUTION ==========
    function getDelay() {
        return Math.max(10, 1000 - state.speed * 9.5);
    }

    function sleep(ms) {
        return new Promise(resolve => {
            if (state.stepMode) {
                state.stepResolve = resolve;
            } else {
                state.animationTimer = setTimeout(resolve, ms);
            }
        });
    }

    function stopAnimation() {
        state.isRunning = false;
        clearTimeout(state.animationTimer);
        if (state.stepResolve) {
            state.stepResolve = null;
        }
    }

    function resetVisualization() {
        stopAnimation();
        state.graph.nodes.forEach(n => {
            n.state = 'default';
            n.distance = Infinity;
            n.parent = null;
            n._pulseAnim = 0;
        });
        state.graph.edges.forEach(e => e.state = 'default');
        state.stats.steps = 0;
        state.currentStep = 0;
        updateStats();
        log('Visualization reset', 'info');
    }

    function clearAll() {
        stopAnimation();
        state.graph.nodes = [];
        state.graph.edges = [];
        state.graph.adjacency = {};
        state.graph.startNode = null;
        state.graph.endNode = null;
        state.graph.nextId = 0;
        state.edgeStart = null;
        state.stats = { nodes: 0, edges: 0, steps: 0, time: 0 };
        updateStats();
        $('#canvasOverlay').classList.remove('hidden');
        clearLog();
        log('Canvas cleared', 'info');
    }

    // ========== GRAPH ALGORITHMS ==========
    async function runGraphAlgorithm() {
        if (state.isRunning) {
            stopAnimation();
            return;
        }
        if (state.graph.nodes.length === 0) {
            log('No nodes! Add some nodes first.', 'info');
            return;
        }

        state.stepMode = false;
        resetVisualization();
        state.isRunning = true;
        const startTime = performance.now();

        $('#runBtn').innerHTML = '<span>⏸</span> Pause';

        try {
            switch (state.currentAlgo) {
                case 'bfs': await bfs(); break;
                case 'dfs': await dfs(); break;
                case 'dijkstra': await dijkstra(); break;
                case 'kruskal': await kruskal(); break;
                case 'astar': await astar(); break;
            }
        } catch (e) {
            if (e.message !== 'stopped') console.error(e);
        }

        state.stats.time = Math.round(performance.now() - startTime);
        state.isRunning = false;
        updateStats();
        $('#runBtn').innerHTML = '<span>▶</span> Run Algorithm';
    }

    async function stepGraphAlgorithm() {
        if (state.isRunning && state.stepMode && state.stepResolve) {
            state.stepResolve();
            state.stepResolve = null;
            return;
        }

        if (state.graph.nodes.length === 0) return;

        state.stepMode = true;
        resetVisualization();
        state.isRunning = true;

        try {
            switch (state.currentAlgo) {
                case 'bfs': await bfs(); break;
                case 'dfs': await dfs(); break;
                case 'dijkstra': await dijkstra(); break;
                case 'kruskal': await kruskal(); break;
                case 'astar': await astar(); break;
            }
        } catch (e) {
            if (e.message !== 'stopped') console.error(e);
        }

        state.isRunning = false;
    }

    async function checkRunning() {
        if (!state.isRunning) throw new Error('stopped');
    }

    // ----- BFS -----
    async function bfs() {
        const start = state.graph.startNode;
        if (start === null) { log('No start node set!', 'info'); return; }

        const queue = [start];
        const visited = new Set([start]);
        const parent = {};

        state.graph.nodes.find(n => n.id === start).state = 'visiting';
        state.graph.nodes.find(n => n.id === start).distance = 0;
        log(`BFS starting from ${getLabel(start)}`, 'explore');

        while (queue.length > 0) {
            await checkRunning();
            const nodeId = queue.shift();
            const node = state.graph.nodes.find(n => n.id === nodeId);

            node.state = 'visited';
            state.stats.steps++;
            updateStats();
            log(`Visit ${node.label}`, 'visit');

            // Check if we reached the end
            if (nodeId === state.graph.endNode) {
                log(`Found target ${node.label}!`, 'complete');
                await highlightPath(parent, nodeId);
                return;
            }

            await sleep(getDelay());
            await checkRunning();

            for (const adj of (state.graph.adjacency[nodeId] || [])) {
                if (!visited.has(adj.node)) {
                    visited.add(adj.node);
                    parent[adj.node] = nodeId;
                    queue.push(adj.node);

                    const neighbor = state.graph.nodes.find(n => n.id === adj.node);
                    neighbor.state = 'visiting';
                    neighbor.distance = node.distance + 1;

                    // Highlight edge
                    const edge = state.graph.edges.find(e =>
                        (e.from === nodeId && e.to === adj.node) ||
                        (!state.graph.directed && e.from === adj.node && e.to === nodeId)
                    );
                    if (edge) edge.state = 'highlight';

                    log(`Enqueue ${neighbor.label} (dist: ${neighbor.distance})`, 'explore');
                    await sleep(getDelay() / 2);
                    await checkRunning();
                }
            }
        }

        log('BFS complete!', 'complete');
    }

    // ----- DFS -----
    async function dfs() {
        const start = state.graph.startNode;
        if (start === null) { log('No start node set!', 'info'); return; }

        const stack = [start];
        const visited = new Set();
        const parent = {};

        log(`DFS starting from ${getLabel(start)}`, 'explore');

        while (stack.length > 0) {
            await checkRunning();
            const nodeId = stack.pop();

            if (visited.has(nodeId)) continue;
            visited.add(nodeId);

            const node = state.graph.nodes.find(n => n.id === nodeId);
            node.state = 'visiting';
            state.stats.steps++;
            updateStats();
            log(`Explore ${node.label}`, 'explore');

            await sleep(getDelay());
            await checkRunning();

            node.state = 'visited';

            if (nodeId === state.graph.endNode) {
                log(`Found target ${node.label}!`, 'complete');
                await highlightPath(parent, nodeId);
                return;
            }

            const neighbors = (state.graph.adjacency[nodeId] || []).slice().reverse();
            for (const adj of neighbors) {
                if (!visited.has(adj.node)) {
                    parent[adj.node] = nodeId;
                    stack.push(adj.node);

                    const edge = state.graph.edges.find(e =>
                        (e.from === nodeId && e.to === adj.node) ||
                        (!state.graph.directed && e.from === adj.node && e.to === nodeId)
                    );
                    if (edge) edge.state = 'visited';
                }
            }

            await sleep(getDelay() / 2);
        }

        log('DFS complete!', 'complete');
    }

    // ----- Dijkstra -----
    async function dijkstra() {
        const start = state.graph.startNode;
        if (start === null) { log('No start node set!', 'info'); return; }

        const dist = {};
        const parent = {};
        const visited = new Set();

        state.graph.nodes.forEach(n => {
            dist[n.id] = Infinity;
            n.distance = Infinity;
        });
        dist[start] = 0;
        state.graph.nodes.find(n => n.id === start).distance = 0;

        // Simple priority queue using array
        const pq = [{ id: start, dist: 0 }];

        log(`Dijkstra starting from ${getLabel(start)}`, 'explore');

        while (pq.length > 0) {
            await checkRunning();
            pq.sort((a, b) => a.dist - b.dist);
            const { id: uId, dist: uDist } = pq.shift();

            if (visited.has(uId)) continue;
            visited.add(uId);

            const uNode = state.graph.nodes.find(n => n.id === uId);
            uNode.state = 'visiting';
            state.stats.steps++;
            updateStats();
            log(`Process ${uNode.label} (dist: ${uDist})`, 'explore');

            await sleep(getDelay());
            await checkRunning();

            uNode.state = 'visited';

            if (uId === state.graph.endNode) {
                log(`Shortest path to ${uNode.label} found! Cost: ${uDist}`, 'complete');
                await highlightPath(parent, uId);
                return;
            }

            for (const adj of (state.graph.adjacency[uId] || [])) {
                const newDist = dist[uId] + adj.weight;
                if (newDist < dist[adj.node]) {
                    dist[adj.node] = newDist;
                    parent[adj.node] = uId;
                    pq.push({ id: adj.node, dist: newDist });

                    const neighbor = state.graph.nodes.find(n => n.id === adj.node);
                    neighbor.distance = newDist;
                    if (!visited.has(adj.node)) {
                        neighbor.state = 'visiting';
                    }

                    const edge = state.graph.edges.find(e =>
                        (e.from === uId && e.to === adj.node) ||
                        (!state.graph.directed && e.from === adj.node && e.to === uId)
                    );
                    if (edge) edge.state = 'highlight';

                    log(`Relax ${neighbor.label}: dist=${newDist}`, 'visit');
                    await sleep(getDelay() / 3);
                }
            }
        }

        log('Dijkstra complete!', 'complete');
    }

    // ----- Kruskal MST -----
    async function kruskal() {
        log("Running Kruskal's MST", 'explore');

        const sortedEdges = [...state.graph.edges].sort((a, b) => a.weight - b.weight);
        const parentUF = {};
        const rank = {};

        state.graph.nodes.forEach(n => {
            parentUF[n.id] = n.id;
            rank[n.id] = 0;
        });

        function find(x) {
            if (parentUF[x] !== x) parentUF[x] = find(parentUF[x]);
            return parentUF[x];
        }

        function union(x, y) {
            const px = find(x), py = find(y);
            if (px === py) return false;
            if (rank[px] < rank[py]) parentUF[px] = py;
            else if (rank[px] > rank[py]) parentUF[py] = px;
            else { parentUF[py] = px; rank[px]++; }
            return true;
        }

        let mstWeight = 0;
        let edgeCount = 0;

        for (const edge of sortedEdges) {
            await checkRunning();
            state.stats.steps++;
            updateStats();

            edge.state = 'highlight';
            log(`Consider edge ${getLabel(edge.from)}→${getLabel(edge.to)} (w:${edge.weight})`, 'explore');
            await sleep(getDelay());
            await checkRunning();

            if (union(edge.from, edge.to)) {
                edge.state = 'mst';
                mstWeight += edge.weight;
                edgeCount++;

                state.graph.nodes.find(n => n.id === edge.from).state = 'visited';
                state.graph.nodes.find(n => n.id === edge.to).state = 'visited';

                log(`Added to MST (total: ${mstWeight})`, 'path');
            } else {
                edge.state = 'default';
                log(`Rejected (would form cycle)`, 'info');
            }

            await sleep(getDelay() / 2);

            if (edgeCount === state.graph.nodes.length - 1) break;
        }

        log(`MST complete! Total weight: ${mstWeight}`, 'complete');
    }

    // ----- A* -----
    async function astar() {
        const start = state.graph.startNode;
        const end = state.graph.endNode;
        if (start === null) { log('No start node set!', 'info'); return; }
        if (end === null) { log('No end node set! Set an end node.', 'info'); return; }

        const endNode = state.graph.nodes.find(n => n.id === end);
        function heuristic(nodeId) {
            const n = state.graph.nodes.find(nd => nd.id === nodeId);
            return Math.hypot(n.x - endNode.x, n.y - endNode.y) / 50;
        }

        const gScore = {};
        const fScore = {};
        const parent = {};
        const openSet = [start];
        const closedSet = new Set();

        state.graph.nodes.forEach(n => {
            gScore[n.id] = Infinity;
            fScore[n.id] = Infinity;
        });
        gScore[start] = 0;
        fScore[start] = heuristic(start);

        log(`A* searching from ${getLabel(start)} to ${getLabel(end)}`, 'explore');

        while (openSet.length > 0) {
            await checkRunning();
            openSet.sort((a, b) => fScore[a] - fScore[b]);
            const current = openSet.shift();
            const currentNode = state.graph.nodes.find(n => n.id === current);

            currentNode.state = 'visiting';
            state.stats.steps++;
            updateStats();
            log(`Explore ${currentNode.label} (f:${fScore[current].toFixed(1)})`, 'explore');

            await sleep(getDelay());
            await checkRunning();

            if (current === end) {
                currentNode.state = 'visited';
                log(`Path found!`, 'complete');
                await highlightPath(parent, current);
                return;
            }

            closedSet.add(current);
            currentNode.state = 'visited';

            for (const adj of (state.graph.adjacency[current] || [])) {
                if (closedSet.has(adj.node)) continue;

                const tentativeG = gScore[current] + adj.weight;
                if (tentativeG < gScore[adj.node]) {
                    parent[adj.node] = current;
                    gScore[adj.node] = tentativeG;
                    fScore[adj.node] = tentativeG + heuristic(adj.node);

                    const neighbor = state.graph.nodes.find(n => n.id === adj.node);
                    neighbor.distance = Math.round(tentativeG * 10) / 10;

                    if (!openSet.includes(adj.node)) {
                        openSet.push(adj.node);
                        neighbor.state = 'visiting';
                    }

                    const edge = state.graph.edges.find(e =>
                        (e.from === current && e.to === adj.node) ||
                        (!state.graph.directed && e.from === adj.node && e.to === current)
                    );
                    if (edge) edge.state = 'highlight';
                }
            }

            await sleep(getDelay() / 2);
        }

        log('No path found!', 'info');
    }

    async function highlightPath(parent, endId) {
        const path = [];
        let current = endId;
        while (current !== undefined) {
            path.unshift(current);
            current = parent[current];
        }

        log(`Path: ${path.map(getLabel).join(' → ')}`, 'path');

        for (let i = 0; i < path.length; i++) {
            await checkRunning();
            const node = state.graph.nodes.find(n => n.id === path[i]);
            node.state = 'path';

            if (i > 0) {
                const edge = state.graph.edges.find(e =>
                    (e.from === path[i - 1] && e.to === path[i]) ||
                    (!state.graph.directed && e.from === path[i] && e.to === path[i - 1])
                );
                if (edge) edge.state = 'path';
            }

            await sleep(getDelay() / 2);
        }
    }

    // ========== RECURSION ALGORITHMS ==========
    let recursionNodes = [];
    let recursionEdges = [];
    let recursionAnimIndex = 0;
    let recursionStepsArr = [];

    async function runRecursion() {
        if (state.isRunning) {
            stopAnimation();
            return;
        }

        state.stepMode = false;
        state.isRunning = true;
        recursionNodes = [];
        recursionEdges = [];
        recursionStepsArr = [];
        recursionAnimIndex = 0;

        const n = parseInt($('#recursionInput').value) || 5;
        clearLog();
        state.stats.steps = 0;

        const startTime = performance.now();

        try {
            switch (state.currentAlgo) {
                case 'fibonacci': await fibVisualize(n, 0, null); break;
                case 'factorial': await factVisualize(n, 0, null); break;
                case 'hanoi': await hanoiVisualize(n, 'A', 'B', 'C', 0, null); break;
                case 'power': await powerVisualize(2, n, 0, null); break;
                case 'nqueens': await nqueensVisualize(n); break;
            }
        } catch (e) {
            if (e.message !== 'stopped') console.error(e);
        }

        state.stats.time = Math.round(performance.now() - startTime);
        state.isRunning = false;
        updateStats();
    }

    async function stepRecursion() {
        if (state.isRunning && state.stepMode && state.stepResolve) {
            state.stepResolve();
            state.stepResolve = null;
            return;
        }

        state.stepMode = true;
        state.isRunning = true;
        recursionNodes = [];
        recursionEdges = [];

        const n = parseInt($('#recursionInput').value) || 5;
        clearLog();
        state.stats.steps = 0;

        try {
            switch (state.currentAlgo) {
                case 'fibonacci': await fibVisualize(n, 0, null); break;
                case 'factorial': await factVisualize(n, 0, null); break;
                case 'hanoi': await hanoiVisualize(n, 'A', 'B', 'C', 0, null); break;
                case 'power': await powerVisualize(2, n, 0, null); break;
            }
        } catch (e) {
            if (e.message !== 'stopped') console.error(e);
        }

        state.isRunning = false;
    }

    let recNodeId = 0;

    function addRecNode(label, depth, parentId) {
        const id = recNodeId++;
        const node = { id, label, depth, state: 'visiting', result: null, children: [] };
        recursionNodes.push(node);

        if (parentId !== null) {
            const parent = recursionNodes.find(n => n.id === parentId);
            if (parent) parent.children.push(id);
            recursionEdges.push({ from: parentId, to: id });
        }

        return id;
    }

    function layoutRecTree() {
        if (recursionNodes.length === 0) return;

        const root = recursionNodes[0];
        const canvasW = recursionCanvas.clientWidth;
        const canvasH = recursionCanvas.clientHeight;

        // Calculate subtree widths
        function getWidth(nodeId) {
            const node = recursionNodes.find(n => n.id === nodeId);
            if (!node || node.children.length === 0) return 1;
            return node.children.reduce((sum, cid) => sum + getWidth(cid), 0);
        }

        function layout(nodeId, x, y, width) {
            const node = recursionNodes.find(n => n.id === nodeId);
            if (!node) return;
            node.x = x;
            node.y = y;

            if (node.children.length > 0) {
                const totalWidth = getWidth(nodeId);
                let currentX = x - width / 2;
                for (const childId of node.children) {
                    const childWidth = getWidth(childId);
                    const fraction = childWidth / totalWidth;
                    const childSlot = width * fraction;
                    layout(childId, currentX + childSlot / 2, y + 70, childSlot);
                    currentX += childSlot;
                }
            }
        }

        const totalWidth = Math.max(canvasW - 100, getWidth(root.id) * 60);
        layout(root.id, canvasW / 2, 40, totalWidth);
    }

    function renderRecursionTree() {
        if (!rctx) return;
        const w = recursionCanvas.clientWidth;
        const h = recursionCanvas.clientHeight;
        rctx.clearRect(0, 0, w, h);

        if (recursionNodes.length === 0) return;

        layoutRecTree();

        // Draw edges
        for (const edge of recursionEdges) {
            const from = recursionNodes.find(n => n.id === edge.from);
            const to = recursionNodes.find(n => n.id === edge.to);
            if (!from || !to || from.x === undefined || to.x === undefined) continue;

            rctx.beginPath();
            rctx.moveTo(from.x, from.y + 18);
            rctx.lineTo(to.x, to.y - 18);
            rctx.strokeStyle = to.state === 'path' ? '#fdcb6e' :
                to.state === 'visited' ? 'rgba(0,206,201,0.4)' : 'rgba(108,92,231,0.4)';
            rctx.lineWidth = 2;
            rctx.stroke();
        }

        // Draw nodes
        for (const node of recursionNodes) {
            if (node.x === undefined) continue;
            const color = node.state === 'visiting' ? '#6c5ce7' :
                node.state === 'visited' ? '#00cec9' :
                    node.state === 'path' ? '#fdcb6e' : '#3a3a6e';

            // Glow
            if (node.state === 'visiting') {
                rctx.shadowColor = 'rgba(108,92,231,0.6)';
                rctx.shadowBlur = 15;
            }

            rctx.beginPath();
            rctx.roundRect(node.x - 28, node.y - 16, 56, 32, 8);
            rctx.fillStyle = color;
            rctx.fill();
            rctx.strokeStyle = lightenColor(color, 30);
            rctx.lineWidth = 1.5;
            rctx.stroke();

            rctx.shadowColor = 'transparent';
            rctx.shadowBlur = 0;

            rctx.fillStyle = '#fff';
            rctx.font = 'bold 11px "JetBrains Mono", monospace';
            rctx.textAlign = 'center';
            rctx.textBaseline = 'middle';
            rctx.fillText(node.label, node.x, node.y - 2);

            if (node.result !== null) {
                rctx.fillStyle = '#fdcb6e';
                rctx.font = 'bold 9px "JetBrains Mono", monospace';
                rctx.fillText(`= ${node.result}`, node.x, node.y + 10);
            }
        }
    }

    // Fibonacci visualization
    async function fibVisualize(n, depth, parentId) {
        await checkRunning();
        const nodeId = addRecNode(`fib(${n})`, depth, parentId);
        state.stats.steps++;
        updateStats();
        log(`Call fib(${n})`, 'explore');
        await sleep(getDelay());

        if (n <= 1) {
            const node = recursionNodes.find(nd => nd.id === nodeId);
            node.result = n;
            node.state = 'visited';
            log(`fib(${n}) = ${n} (base case)`, 'visit');
            await sleep(getDelay() / 2);
            return n;
        }

        const left = await fibVisualize(n - 1, depth + 1, nodeId);
        await checkRunning();
        const right = await fibVisualize(n - 2, depth + 1, nodeId);

        const result = left + right;
        const node = recursionNodes.find(nd => nd.id === nodeId);
        node.result = result;
        node.state = 'visited';
        log(`fib(${n}) = ${result}`, 'path');
        await sleep(getDelay() / 2);

        return result;
    }

    // Factorial visualization
    async function factVisualize(n, depth, parentId) {
        await checkRunning();
        const nodeId = addRecNode(`${n}!`, depth, parentId);
        state.stats.steps++;
        updateStats();
        log(`Call factorial(${n})`, 'explore');
        await sleep(getDelay());

        if (n <= 1) {
            const node = recursionNodes.find(nd => nd.id === nodeId);
            node.result = 1;
            node.state = 'visited';
            log(`factorial(${n}) = 1 (base case)`, 'visit');
            await sleep(getDelay() / 2);
            return 1;
        }

        const sub = await factVisualize(n - 1, depth + 1, nodeId);
        const result = n * sub;
        const node = recursionNodes.find(nd => nd.id === nodeId);
        node.result = result;
        node.state = 'visited';
        log(`factorial(${n}) = ${n} × ${sub} = ${result}`, 'path');
        await sleep(getDelay() / 2);

        return result;
    }

    // Tower of Hanoi visualization
    async function hanoiVisualize(n, src, aux, dst, depth, parentId) {
        await checkRunning();
        const nodeId = addRecNode(`H(${n},${src}→${dst})`, depth, parentId);
        state.stats.steps++;
        updateStats();
        log(`hanoi(${n}, ${src}, ${aux}, ${dst})`, 'explore');
        await sleep(getDelay());

        if (n === 1) {
            const node = recursionNodes.find(nd => nd.id === nodeId);
            node.result = '✓';
            node.state = 'visited';
            log(`Move disk 1: ${src} → ${dst}`, 'path');
            await sleep(getDelay() / 2);
            return;
        }

        await hanoiVisualize(n - 1, src, dst, aux, depth + 1, nodeId);
        await checkRunning();
        log(`Move disk ${n}: ${src} → ${dst}`, 'path');
        await sleep(getDelay());
        await hanoiVisualize(n - 1, aux, src, dst, depth + 1, nodeId);

        const node = recursionNodes.find(nd => nd.id === nodeId);
        node.result = '✓';
        node.state = 'visited';
    }

    // Power visualization
    async function powerVisualize(x, n, depth, parentId) {
        await checkRunning();
        const nodeId = addRecNode(`${x}^${n}`, depth, parentId);
        state.stats.steps++;
        updateStats();
        log(`Call power(${x}, ${n})`, 'explore');
        await sleep(getDelay());

        if (n === 0) {
            const node = recursionNodes.find(nd => nd.id === nodeId);
            node.result = 1;
            node.state = 'visited';
            log(`power(${x}, 0) = 1 (base case)`, 'visit');
            await sleep(getDelay() / 2);
            return 1;
        }

        let result;
        if (n % 2 === 0) {
            const half = await powerVisualize(x, n / 2, depth + 1, nodeId);
            result = half * half;
            log(`power(${x}, ${n}) = ${half}² = ${result}`, 'path');
        } else {
            const sub = await powerVisualize(x, n - 1, depth + 1, nodeId);
            result = x * sub;
            log(`power(${x}, ${n}) = ${x} × ${sub} = ${result}`, 'path');
        }

        const node = recursionNodes.find(nd => nd.id === nodeId);
        node.result = result;
        node.state = 'visited';
        await sleep(getDelay() / 2);

        return result;
    }

    // N-Queens visualization (simplified - shows board states)
    async function nqueensVisualize(n) {
        if (n > 8) n = 8;
        const board = Array.from({ length: n }, () => Array(n).fill(0));
        let solutions = 0;

        // We'll visualize using the recursion canvas differently
        recNodeId = 0;

        async function solve(row, depth, parentId) {
            await checkRunning();
            const nodeId = addRecNode(`row ${row}`, depth, parentId);
            state.stats.steps++;
            updateStats();
            await sleep(getDelay());

            if (row === n) {
                solutions++;
                const node = recursionNodes.find(nd => nd.id === nodeId);
                node.result = `Sol#${solutions}`;
                node.state = 'path';
                log(`Solution ${solutions} found!`, 'complete');
                await sleep(getDelay());
                return;
            }

            for (let col = 0; col < n; col++) {
                if (isSafe(board, row, col, n)) {
                    board[row][col] = 1;
                    log(`Place Q at (${row},${col})`, 'visit');
                    await solve(row + 1, depth + 1, nodeId);
                    board[row][col] = 0;
                }
            }

            const node = recursionNodes.find(nd => nd.id === nodeId);
            if (node) node.state = 'visited';
        }

        function isSafe(board, row, col, n) {
            for (let i = 0; i < row; i++) if (board[i][col]) return false;
            for (let i = row - 1, j = col - 1; i >= 0 && j >= 0; i--, j--) if (board[i][j]) return false;
            for (let i = row - 1, j = col + 1; i >= 0 && j < n; i--, j++) if (board[i][j]) return false;
            return true;
        }

        await solve(0, 0, null);
        log(`Total solutions: ${solutions}`, 'complete');
    }

    // ========== SORTING ALGORITHMS ==========
    function generateSortingArray() {
        const size = parseInt($('#arraySizeSlider').value) || 30;
        state.sortingArray = [];
        state.sortingStates = [];
        for (let i = 0; i < size; i++) {
            state.sortingArray.push(Math.random() * 0.9 + 0.1);
            state.sortingStates.push('default');
        }
        renderSortingBars();
    }

    function shuffleArray() {
        const size = parseInt($('#arraySizeSlider').value) || 30;
        state.sortingArray = [];
        state.sortingStates = [];
        for (let i = 0; i < size; i++) {
            state.sortingArray.push(Math.random() * 0.9 + 0.1);
            state.sortingStates.push('default');
        }
        renderSortingBars();
    }

    function resetSorting() {
        stopAnimation();
        state.sortingStates = state.sortingStates.map(() => 'default');
        renderSortingBars();
    }

    function renderSortingBars() {
        const container = $('#sortingContainer');
        container.innerHTML = '';
        const containerHeight = container.clientHeight - 80;

        state.sortingArray.forEach((val, i) => {
            const bar = document.createElement('div');
            bar.className = 'sort-bar';
            if (state.sortingStates[i] !== 'default') {
                bar.classList.add(state.sortingStates[i]);
            }
            bar.style.height = `${val * containerHeight}px`;
            container.appendChild(bar);
        });
    }

    async function runSorting() {
        if (state.isRunning) {
            stopAnimation();
            return;
        }

        state.stepMode = false;
        state.isRunning = true;
        state.stats.steps = 0;
        clearLog();
        const startTime = performance.now();

        try {
            switch (state.currentAlgo) {
                case 'mergesort': await mergeSortVis(0, state.sortingArray.length - 1); break;
                case 'quicksort': await quickSortVis(0, state.sortingArray.length - 1); break;
                case 'heapsort': await heapSortVis(); break;
                case 'bubblesort': await bubbleSortVis(); break;
            }

            // Mark all as sorted
            for (let i = 0; i < state.sortingArray.length; i++) {
                state.sortingStates[i] = 'sorted';
                renderSortingBars();
                await sleep(15);
            }
        } catch (e) {
            if (e.message !== 'stopped') console.error(e);
        }

        state.stats.time = Math.round(performance.now() - startTime);
        state.isRunning = false;
        updateStats();
        log('Sorting complete!', 'complete');
    }

    async function bubbleSortVis() {
        const arr = state.sortingArray;
        const n = arr.length;

        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - i - 1; j++) {
                await checkRunning();
                state.sortingStates[j] = 'comparing';
                state.sortingStates[j + 1] = 'comparing';
                renderSortingBars();
                state.stats.steps++;
                updateStats();

                await sleep(getDelay() / 3);

                if (arr[j] > arr[j + 1]) {
                    state.sortingStates[j] = 'swapping';
                    state.sortingStates[j + 1] = 'swapping';
                    renderSortingBars();

                    [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                    await sleep(getDelay() / 3);
                }

                state.sortingStates[j] = 'default';
                state.sortingStates[j + 1] = 'default';
            }
            state.sortingStates[n - 1 - i] = 'sorted';
            renderSortingBars();
        }
        state.sortingStates[0] = 'sorted';
    }

    async function quickSortVis(lo, hi) {
        if (lo >= hi) return;
        await checkRunning();

        const pivotIdx = await partition(lo, hi);
        await quickSortVis(lo, pivotIdx - 1);
        await quickSortVis(pivotIdx + 1, hi);
    }

    async function partition(lo, hi) {
        const arr = state.sortingArray;
        const pivot = arr[hi];
        state.sortingStates[hi] = 'pivot';
        renderSortingBars();

        let i = lo - 1;

        for (let j = lo; j < hi; j++) {
            await checkRunning();
            state.sortingStates[j] = 'comparing';
            renderSortingBars();
            state.stats.steps++;
            updateStats();
            await sleep(getDelay() / 3);

            if (arr[j] < pivot) {
                i++;
                state.sortingStates[i] = 'swapping';
                state.sortingStates[j] = 'swapping';
                renderSortingBars();
                [arr[i], arr[j]] = [arr[j], arr[i]];
                [state.sortingStates[i], state.sortingStates[j]] = [state.sortingStates[j], state.sortingStates[i]];
                await sleep(getDelay() / 3);
            }

            state.sortingStates[j] = 'default';
            if (i >= lo) state.sortingStates[i] = 'default';
        }

        i++;
        [arr[i], arr[hi]] = [arr[hi], arr[i]];
        state.sortingStates[hi] = 'default';
        state.sortingStates[i] = 'sorted';
        renderSortingBars();
        await sleep(getDelay() / 3);

        return i;
    }

    async function mergeSortVis(l, r) {
        if (l >= r) return;
        await checkRunning();

        const mid = Math.floor((l + r) / 2);
        await mergeSortVis(l, mid);
        await mergeSortVis(mid + 1, r);
        await merge(l, mid, r);
    }

    async function merge(l, mid, r) {
        const arr = state.sortingArray;
        const left = arr.slice(l, mid + 1);
        const right = arr.slice(mid + 1, r + 1);

        let i = 0, j = 0, k = l;

        while (i < left.length && j < right.length) {
            await checkRunning();
            state.sortingStates[k] = 'comparing';
            renderSortingBars();
            state.stats.steps++;
            updateStats();
            await sleep(getDelay() / 3);

            if (left[i] <= right[j]) {
                arr[k] = left[i];
                i++;
            } else {
                arr[k] = right[j];
                j++;
            }
            state.sortingStates[k] = 'swapping';
            renderSortingBars();
            await sleep(getDelay() / 4);
            state.sortingStates[k] = 'default';
            k++;
        }

        while (i < left.length) {
            arr[k] = left[i];
            state.sortingStates[k] = 'swapping';
            renderSortingBars();
            await sleep(getDelay() / 4);
            state.sortingStates[k] = 'default';
            i++; k++;
        }

        while (j < right.length) {
            arr[k] = right[j];
            state.sortingStates[k] = 'swapping';
            renderSortingBars();
            await sleep(getDelay() / 4);
            state.sortingStates[k] = 'default';
            j++; k++;
        }

        renderSortingBars();
    }

    async function heapSortVis() {
        const arr = state.sortingArray;
        const n = arr.length;

        for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
            await heapify(n, i);
        }

        for (let i = n - 1; i > 0; i--) {
            await checkRunning();
            state.sortingStates[0] = 'swapping';
            state.sortingStates[i] = 'swapping';
            renderSortingBars();
            await sleep(getDelay() / 3);

            [arr[0], arr[i]] = [arr[i], arr[0]];
            state.sortingStates[i] = 'sorted';
            state.sortingStates[0] = 'default';
            renderSortingBars();

            await heapify(i, 0);
        }
        state.sortingStates[0] = 'sorted';
    }

    async function heapify(n, i) {
        let largest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        const arr = state.sortingArray;

        state.stats.steps++;
        updateStats();

        if (left < n) {
            state.sortingStates[left] = 'comparing';
            renderSortingBars();
            await sleep(getDelay() / 5);
            if (arr[left] > arr[largest]) largest = left;
            state.sortingStates[left] = 'default';
        }

        if (right < n) {
            state.sortingStates[right] = 'comparing';
            renderSortingBars();
            await sleep(getDelay() / 5);
            if (arr[right] > arr[largest]) largest = right;
            state.sortingStates[right] = 'default';
        }

        if (largest !== i) {
            await checkRunning();
            state.sortingStates[i] = 'swapping';
            state.sortingStates[largest] = 'swapping';
            renderSortingBars();
            await sleep(getDelay() / 4);

            [arr[i], arr[largest]] = [arr[largest], arr[i]];
            state.sortingStates[i] = 'default';
            state.sortingStates[largest] = 'default';
            renderSortingBars();

            await heapify(n, largest);
        }
    }

    // ========== UTILITY ==========
    function getLabel(nodeId) {
        const node = state.graph.nodes.find(n => n.id === nodeId);
        return node ? node.label : '?';
    }

    function log(message, type = 'info') {
        const container = $('#logContainer');
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
        entry.textContent = `[${time}] ${message}`;
        container.appendChild(entry);
        container.scrollTop = container.scrollHeight;

        // Limit log entries
        while (container.children.length > 200) {
            container.removeChild(container.firstChild);
        }
    }

    function clearLog() {
        $('#logContainer').innerHTML = '';
    }

    function updateStats() {
        $('#statNodes').textContent = state.graph.nodes.length;
        $('#statEdges').textContent = state.graph.edges.length;
        $('#statSteps').textContent = state.stats.steps;
        $('#statTime').textContent = state.stats.time + 'ms';
    }

    function updateAlgoInfo() {
        const info = algoInfo[state.currentAlgo];
        if (info) {
            $('#algoTitle').textContent = info.title;
            $('#algoDescription').textContent = info.desc;
            $('#timeComplexity').textContent = info.time;
            $('#spaceComplexity').textContent = info.space;
            $('#pseudocode').textContent = info.pseudo;
        }
    }

    // ========== CONTEXT MENU POLYFILL FOR roundRect ==========
    if (!CanvasRenderingContext2D.prototype.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
            if (typeof r === 'number') r = [r, r, r, r];
            else if (typeof r === 'undefined') r = [0, 0, 0, 0];
            this.beginPath();
            this.moveTo(x + r[0], y);
            this.lineTo(x + w - r[1], y);
            this.quadraticCurveTo(x + w, y, x + w, y + r[1]);
            this.lineTo(x + w, y + h - r[2]);
            this.quadraticCurveTo(x + w, y + h, x + w - r[2], y + h);
            this.lineTo(x + r[3], y + h);
            this.quadraticCurveTo(x, y + h, x, y + h - r[3]);
            this.lineTo(x, y + r[0]);
            this.quadraticCurveTo(x, y, x + r[0], y);
            this.closePath();
        };
    }

    // ========== START ==========
    init();
})();