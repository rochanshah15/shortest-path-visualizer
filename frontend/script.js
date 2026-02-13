// ========================================
// SETUP: Get canvas and context
// ========================================
const canvas = document.getElementById('graph-canvas');
const ctx = canvas.getContext('2d');

// ========================================
// DATA: Store all graph information
// ========================================
let nodes = [];              // All nodes in the graph
let edges = [];              // All edges connecting nodes
let selectedNode = null;     // Node currently being clicked
let draggingEdge = null;     // Edge being drawn
let animating = false;       // Is animation running?

// ========================================
// ALGORITHM INFORMATION
// ========================================
const algorithmDescriptions = {
    'bfs': 'BFS explores the graph level by level, finding the shortest path in unweighted graphs.',
    'dfs': 'DFS explores as far as possible along each branch before backtracking, finding a path but not necessarily the shortest.',
    'dijkstra': "Dijkstra's algorithm finds the shortest path between nodes in a weighted graph with non-negative edge weights.",
    'bellman_ford': 'Bellman-Ford algorithm can handle negative edge weights and detects negative cycles.'
};

// ========================================
// NODE CLASS: Represents a single node/vertex
// ========================================
class Node {
    constructor(id, x, y) {
        this.id = id;           // Node name (A, B, C, etc.)
        this.x = x;             // X position on canvas
        this.y = y;             // Y position on canvas
        this.radius = 25;       // Size of the node circle
        this.color = '#667eea'; // Default color (purple)
    }

    // Draw the node on canvas
    draw() {
        // Draw circle
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        
        // Draw white border
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Draw node label (A, B, C, etc.)
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.id, this.x, this.y);
    }

    // Check if a point (x, y) is inside this node
    contains(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance <= this.radius;
    }
}

// ========================================
// EDGE CLASS: Represents a connection between two nodes
// ========================================
class Edge {
    constructor(fromNode, toNode, weight = 1) {
        this.from = fromNode;      // Starting node
        this.to = toNode;          // Ending node
        this.weight = weight;      // Edge weight/cost
        this.color = '#adb5bd';    // Default color (gray)
    }

    // Draw the edge on canvas
    draw() {
        // Draw line between nodes
        ctx.beginPath();
        ctx.moveTo(this.from.x, this.from.y);
        ctx.lineTo(this.to.x, this.to.y);
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw weight label in the middle
        const midX = (this.from.x + this.to.x) / 2;
        const midY = (this.from.y + this.to.y) / 2;
        
        // White background for label
        ctx.fillStyle = '#fff';
        ctx.fillRect(midX - 15, midY - 10, 30, 20);
        
        // Weight text
        ctx.fillStyle = '#495057';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.weight, midX, midY);
    }
}

// ========================================
// MOUSE INTERACTIONS
// ========================================

// When user clicks on canvas
function onCanvasClick(e) {
    if (animating) return; // Don't allow changes during animation

    const mousePos = getMousePosition(e);
    const clickedNode = findNodeAt(mousePos.x, mousePos.y);

    if (clickedNode) {
        // Clicked on existing node - start drawing an edge
        selectedNode = clickedNode;
        draggingEdge = { from: clickedNode, x: mousePos.x, y: mousePos.y };
    } else {
        // Clicked on empty space - create new node
        createNewNode(mousePos.x, mousePos.y);
    }
}

// When user moves mouse while holding button
function onCanvasDrag(e) {
    if (!draggingEdge) return; // Only draw if we're dragging an edge

    const mousePos = getMousePosition(e);
    draggingEdge.x = mousePos.x;
    draggingEdge.y = mousePos.y;

    // Redraw everything and show the temporary edge
    drawGraph();
    drawTemporaryEdge(draggingEdge);
}

// When user releases mouse button
function onCanvasRelease(e) {
    if (!draggingEdge) return;

    const mousePos = getMousePosition(e);
    const targetNode = findNodeAt(mousePos.x, mousePos.y);

    // If released on a different node, create an edge
    if (targetNode && targetNode !== draggingEdge.from) {
        const weight = prompt('Enter edge weight:', '1');
        if (weight !== null) {
            edges.push(new Edge(draggingEdge.from, targetNode, parseInt(weight) || 1));
        }
    }

    // Reset dragging state
    draggingEdge = null;
    selectedNode = null;
    drawGraph();
}

// When user right-clicks (delete node)
function onRightClick(e) {
    e.preventDefault(); // Prevent context menu
    if (animating) return;

    const mousePos = getMousePosition(e);
    const clickedNode = findNodeAt(mousePos.x, mousePos.y);

    if (clickedNode) {
        deleteNode(clickedNode);
    }
}

// ========================================
// HELPER FUNCTIONS FOR MOUSE EVENTS
// ========================================

// Get mouse position relative to canvas
function getMousePosition(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

// Find which node is at position (x, y)
function findNodeAt(x, y) {
    return nodes.find(node => node.contains(x, y));
}

// Create a new node at position (x, y)
function createNewNode(x, y) {
    const nodeId = String.fromCharCode(65 + nodes.length); // A, B, C, etc.
    nodes.push(new Node(nodeId, x, y));
    drawGraph();
}

// Delete a node and all connected edges
function deleteNode(nodeToDelete) {
    nodes = nodes.filter(node => node !== nodeToDelete);
    edges = edges.filter(edge => 
        edge.from !== nodeToDelete && edge.to !== nodeToDelete
    );
    drawGraph();
}

// Draw a temporary edge while dragging
function drawTemporaryEdge(dragInfo) {
    ctx.beginPath();
    ctx.moveTo(dragInfo.from.x, dragInfo.from.y);
    ctx.lineTo(dragInfo.x, dragInfo.y);
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]); // Dashed line
    ctx.stroke();
    ctx.setLineDash([]); // Reset to solid line
}

// ========================================
// DRAWING THE GRAPH
// ========================================

// Draw all nodes and edges on canvas
function drawGraph() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw edges first (so they appear behind nodes)
    edges.forEach(edge => edge.draw());
    
    // Draw nodes on top
    nodes.forEach(node => node.draw());
}

// ========================================
// BUTTON ACTIONS
// ========================================

// Update algorithm description when user changes selection
function updateAlgorithmInfo() {
    const algorithm = document.getElementById('algorithm').value;
    
    const algorithmNames = {
        'bfs': 'BFS',
        'dfs': 'DFS',
        'dijkstra': "Dijkstra's",
        'bellman_ford': 'Bellman-Ford'
    };

    document.getElementById('current-algorithm').textContent = algorithmNames[algorithm];
    document.getElementById('algorithm-description').textContent = algorithmDescriptions[algorithm];
}

// Main function: Find and visualize the shortest path
async function visualizePath() {
    if (animating) return; // Don't run if already animating

    // Get user inputs
    const algorithm = document.getElementById('algorithm').value;
    const startNodeId = document.getElementById('start-node').value.toUpperCase();
    const endNodeId = document.getElementById('end-node').value.toUpperCase();

    // Find the actual node objects
    const startNode = nodes.find(n => n.id === startNodeId);
    const endNode = nodes.find(n => n.id === endNodeId);

    // Validation: Check if inputs are valid
    if (!startNode || !endNode) {
        alert('Please enter valid start and end nodes!');
        return;
    }

    if (nodes.length === 0 || edges.length === 0) {
        alert('Please create a graph first!');
        return;
    }

    animating = true; // Prevent changes during animation

    // Prepare data to send to backend
    const graphData = {
        algorithm: algorithm,
        nodes: nodes.map(n => ({ id: n.id, x: n.x, y: n.y })),
        edges: edges.map(e => ({ from: e.from.id, to: e.to.id, weight: e.weight })),
        start: startNodeId,
        end: endNodeId
    };

    // Send request to backend API
    try {
        const response = await fetch('http://localhost:5000/api/shortest-path', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(graphData)
        });

        const result = await response.json();

        // Show the result with animation
        if (result.path && result.path.length > 0) {
            await animatePath(result);
            displayResults(result);
        } else {
            alert('No path found!');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error connecting to backend. Make sure the server is running!');
    }

    animating = false;
}

// ========================================
// ANIMATION
// ========================================

// Animate the algorithm execution step by step
async function animatePath(result) {
    // Step 1: Show all visited nodes (yellow)
    for (const nodeId of result.visited_order) {
        const node = nodes.find(n => n.id === nodeId);
        if (node) {
            node.color = '#ffd93d'; // Yellow = visited
            drawGraph();
            await sleep(300); // Wait 300ms
        }
    }

    // Step 2: Show the final shortest path (green)
    for (let i = 0; i < result.path.length - 1; i++) {
        const currentNodeId = result.path[i];
        const nextNodeId = result.path[i + 1];
        
        const currentNode = nodes.find(n => n.id === currentNodeId);
        const nextNode = nodes.find(n => n.id === nextNodeId);
        const edge = edges.find(e => e.from === currentNode && e.to === nextNode);

        if (currentNode) currentNode.color = '#51cf66'; // Green = path
        if (edge) edge.color = '#51cf66';

        drawGraph();
        await sleep(500); // Wait 500ms
    }
    
    // Color the last node green too
    const lastNode = nodes.find(n => n.id === result.path[result.path.length - 1]);
    if (lastNode) lastNode.color = '#51cf66';
    drawGraph();
}

// Wait for specified milliseconds (helper for animation)
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ========================================
// DISPLAY RESULTS
// ========================================

// Show the path results in the info panel
function displayResults(result) {
    document.getElementById('path-result').textContent = result.path.join(' → ');
    document.getElementById('distance-result').textContent = 
        result.distance !== null ? result.distance : 'N/A';
    document.getElementById('visited-count').textContent = result.visited_order.length;
}

// Reset colors back to default (keep the graph)
function resetVisualization() {
    // Reset all colors
    nodes.forEach(node => node.color = '#667eea'); // Back to purple
    edges.forEach(edge => edge.color = '#adb5bd'); // Back to gray
    drawGraph();
    
    // Clear result display
    document.getElementById('path-result').textContent = '-';
    document.getElementById('distance-result').textContent = '-';
    document.getElementById('visited-count').textContent = '-';
}

// Delete everything and start fresh
function clearGraph() {
    if (confirm('Are you sure you want to clear the entire graph?')) {
        nodes = [];
        edges = [];
        drawGraph();
        resetVisualization();
    }
}

// ========================================
// CANVAS SIZING
// ========================================
function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth - 40;
    canvas.height = 600;
    drawGraph();
}

// ========================================
// EVENT LISTENERS: Connect buttons and canvas to functions
// ========================================
document.getElementById('algorithm').addEventListener('change', updateAlgorithmInfo);
document.getElementById('visualize-btn').addEventListener('click', visualizePath);
document.getElementById('reset-btn').addEventListener('click', resetVisualization);
document.getElementById('clear-btn').addEventListener('click', clearGraph);

canvas.addEventListener('mousedown', onCanvasClick);
canvas.addEventListener('mousemove', onCanvasDrag);
canvas.addEventListener('mouseup', onCanvasRelease);
canvas.addEventListener('contextmenu', onRightClick);

// ========================================
// INITIALIZE ON PAGE LOAD
// ========================================
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
updateAlgorithmInfo();
