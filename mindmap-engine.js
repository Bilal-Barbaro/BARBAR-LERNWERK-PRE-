/**
 * ===================================
   MINDMAP ENGINE - EDITOR FUNCIONAL
   ===================================
 * 
 * Motor completo para editor de mapas mentales interactivo
 */

// ===================================
// VARIABLES GLOBALES DEL MINDMAP
// ===================================
let currentMap = null;
let selectedNode = null;
let isDragging = false;
let isPanning = false;
let zoom = 1;
let pan = { x: 0, y: 0 };
let nodeIdCounter = 1;
let lastTouchTime = 0;

// ===================================
// ESTRUCTURA DE DATOS
// ===================================

class MindmapNode {
    constructor(id, text, x = 0, y = 0, parent = null) {
        this.id = id;
        this.text = text;
        this.x = x;
        this.y = y;
        this.parent = parent;
        this.children = [];
        this.color = this.getBranchColor(parent);
    }
    
    getBranchColor(parent) {
        if (!parent) return '#4A90E2'; // Azul para raíz
        
        const colors = ['#FF6B6B', '#4ECDC4', '#6C5CE7', '#FD79A8'];
        const depth = this.getDepth(parent);
        return colors[depth % colors.length];
    }
    
    getDepth(node) {
        let depth = 0;
        while (node.parent) {
            depth++;
            node = node.parent;
        }
        return depth;
    }
    
    addChild(text) {
        const child = new MindmapNode(
            `node_${nodeIdCounter++}`,
            text,
            this.x + 150,
            this.y + (this.children.length * 60) - 30,
            this
        );
        this.children.push(child);
        return child;
    }
    
    removeChild(childId) {
        this.children = this.children.filter(child => child.id !== childId);
    }
}

// ===================================
// INICIALIZACIÓN DEL MINDMAP
// ===================================

function startMindmapEditor() {
    console.log('🧠 Iniciando Mindmap Engine...');
    
    try {
        // Inicializar o recuperar mapa
        if (!currentMap) {
            currentMap = createDefaultMap();
        }
        
        // Configurar canvas
        setupCanvas();
        
        // Renderizar mapa
        renderMindmap();
        
        // Configurar eventos
        setupMindmapEvents();
        
        // Configurar header dinámico
        setupHeaderEvents();
        
        console.log('✅ Mindmap Engine iniciado');
        
    } catch (error) {
        console.error('❌ Error en startMindmapEditor:', error);
    }
}

function createDefaultMap() {
    const rootNode = new MindmapNode('root', 'Hauptthema', 400, 300);
    
    // Añadir algunos nodos de ejemplo
    const child1 = rootNode.addChild('Thema 1');
    const child2 = rootNode.addChild('Thema 2');
    const child3 = rootNode.addChild('Thema 3');
    
    child1.addChild('Subtema 1.1');
    child1.addChild('Subtema 1.2');
    
    return rootNode;
}

function setupCanvas() {
    const canvas = document.getElementById('mindmapCanvas');
    const container = document.getElementById('canvasContainer');
    
    if (!canvas || !container) {
        console.error('❌ Canvas o container no encontrado');
        return;
    }
    
    // Establecer tamaño del canvas
    const rect = container.getBoundingClientRect();
    canvas.setAttribute('width', rect.width);
    canvas.setAttribute('height', rect.height);
    
    // Configurar fondo de puntos
    container.style.backgroundImage = 'radial-gradient(circle, #ddd 1px, transparent 1px)';
    container.style.backgroundSize = '20px 20px';
}

// ===================================
// RENDERIZADO DEL MINDMAP
// ===================================

function renderMindmap() {
    const nodesGroup = document.getElementById('nodes');
    const connectionsGroup = document.getElementById('connections');
    
    if (!nodesGroup || !connectionsGroup || !currentMap) return;
    
    // Limpiar contenido anterior
    nodesGroup.innerHTML = '';
    connectionsGroup.innerHTML = '';
    
    // Renderizar conexiones primero (para que queden detrás)
    renderConnections(currentMap, connectionsGroup);
    
    // Renderizar nodos
    renderNode(currentMap, nodesGroup);
    
    // Aplicar transformación
    updateTransform();
}

function renderNode(node, container) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('data-id', node.id);
    g.setAttribute('transform', `translate(${node.x}, ${node.y})`);
    g.style.cursor = 'pointer';
    
    // Fondo del nodo (estilo Apple)
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('x', '-60');
    rect.setAttribute('y', '-25');
    rect.setAttribute('width', '120');
    rect.setAttribute('height', '50');
    rect.setAttribute('rx', '12');
    rect.setAttribute('ry', '12');
    rect.setAttribute('fill', 'white');
    rect.setAttribute('stroke', node.color);
    rect.setAttribute('stroke-width', '2');
    rect.setAttribute('filter', 'url(#dropShadow)');
    
    // Texto del nodo
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'middle');
    text.setAttribute('fill', '#333');
    text.setAttribute('font-size', '14');
    text.setAttribute('font-weight', '500');
    text.textContent = node.text;
    
    g.appendChild(rect);
    g.appendChild(text);
    
    // Eventos del nodo
    setupNodeEvents(g, node);
    
    container.appendChild(g);
    
    // Renderizar hijos recursivamente
    node.children.forEach(child => {
        renderNode(child, container);
    });
}

function renderConnections(node, container) {
    node.children.forEach(child => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('data-parent', node.id);
        path.setAttribute('data-child', child.id);
        path.setAttribute('stroke', child.color);
        path.setAttribute('stroke-width', '2');
        path.setAttribute('fill', 'none');
        path.setAttribute('opacity', '0.6');
        
        // Crear curva Bézier
        const dx = child.x - node.x;
        const dy = child.y - node.y;
        const controlX1 = node.x + dx * 0.5;
        const controlY1 = node.y;
        const controlX2 = child.x - dx * 0.5;
        const controlY2 = child.y;
        
        const pathData = `M ${node.x} ${node.y} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${child.x} ${child.y}`;
        path.setAttribute('d', pathData);
        
        container.appendChild(path);
        
        // Recursivo para hijos
        renderConnections(child, container);
    });
}

// ===================================
// EVENTOS DEL MINDMAP
// ===================================

function setupMindmapEvents() {
    const canvas = document.getElementById('mindmapCanvas');
    const container = document.getElementById('canvasContainer');
    
    if (!canvas || !container) return;
    
    // Eventos de zoom
    setupZoomEvents();
    
    // Eventos de pan (arrastrar fondo)
    setupPanEvents(canvas, container);
    
    // Eventos de toolbar
    setupToolbarEvents();
    
    // Eventos de controles de zoom
    setupZoomControls();
}

function setupNodeEvents(nodeElement, nodeData) {
    let touchStartTime = 0;
    
    // Click para seleccionar
    nodeElement.addEventListener('click', (e) => {
        e.stopPropagation();
        selectNode(nodeData.id);
    });
    
    // Doble clic para editar
    nodeElement.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        editNode(nodeData.id);
    });
    
    // Touch events para móvil
    nodeElement.addEventListener('touchstart', (e) => {
        touchStartTime = Date.now();
        e.stopPropagation();
        selectNode(nodeData.id);
    }, { passive: true });
    
    nodeElement.addEventListener('touchend', (e) => {
        const touchDuration = Date.now() - touchStartTime;
        if (touchDuration > 500) { // Touch largo > 500ms
            e.stopPropagation();
            editNode(nodeData.id);
        }
    }, { passive: true });
    
    // Drag & drop
    nodeElement.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        startDragging(e, nodeData);
    });
}

function setupPanEvents(canvas, container) {
    let startX, startY;
    
    container.addEventListener('mousedown', (e) => {
        if (e.target === canvas) {
            isPanning = true;
            startX = e.clientX - pan.x;
            startY = e.clientY - pan.y;
            container.style.cursor = 'grabbing';
        }
    });
    
    document.addEventListener('mousemove', (e) => {
        if (isPanning) {
            pan.x = e.clientX - startX;
            pan.y = e.clientY - startY;
            updateTransform();
        }
    });
    
    document.addEventListener('mouseup', () => {
        isPanning = false;
        container.style.cursor = 'grab';
    });
}

function setupZoomEvents() {
    const container = document.getElementById('canvasContainer');
    
    container.addEventListener('wheel', (e) => {
        e.preventDefault();
        
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        const newZoom = Math.min(Math.max(zoom * delta, 0.3), 3);
        
        // Zoom centrado en el mouse
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        pan.x = x - (x - pan.x) * (newZoom / zoom);
        pan.y = y - (y - pan.y) * (newZoom / zoom);
        
        zoom = newZoom;
        updateTransform();
    });
}

function setupToolbarEvents() {
    // Botones de la toolbar
    document.getElementById('addChildBtn')?.addEventListener('click', () => {
        if (selectedNode) {
            addChildNode(selectedNode);
        }
    });
    
    document.getElementById('addSiblingBtn')?.addEventListener('click', () => {
        if (selectedNode && selectedNode !== currentMap) {
            addSiblingNode(selectedNode);
        }
    });
    
    document.getElementById('editNodeBtn')?.addEventListener('click', () => {
        if (selectedNode) {
            editNode(selectedNode.id);
        }
    });
    
    document.getElementById('deleteNodeBtn')?.addEventListener('click', () => {
        if (selectedNode && selectedNode !== currentMap) {
            deleteNode(selectedNode.id);
        }
    });
}

function setupZoomControls() {
    document.getElementById('zoomInBtn')?.addEventListener('click', () => {
        zoom = Math.min(zoom * 1.2, 3);
        updateTransform();
    });
    
    document.getElementById('zoomOutBtn')?.addEventListener('click', () => {
        zoom = Math.max(zoom / 1.2, 0.3);
        updateTransform();
    });
    
    document.getElementById('resetZoomBtn')?.addEventListener('click', () => {
        zoom = 1;
        pan = { x: 0, y: 0 };
        updateTransform();
    });
}

function setupHeaderEvents() {
    const mapTitle = document.getElementById('mapTitle');
    const mapStatus = document.getElementById('mapStatus');
    
    // Actualizar título al editar
    mapTitle?.addEventListener('input', (e) => {
        const title = e.target.textContent.replace('MAPMODE - ', '');
        console.log('📝 Título actualizado:', title);
    });
    
    // Cambio de estado
    mapStatus?.addEventListener('change', (e) => {
        const status = e.target.value;
        console.log('🔄 Estado cambiado a:', status);
        
        if (status === 'completed') {
            // Animación de celebración
            triggerCompletionAnimation();
        }
    });
}

// ===================================
// FUNCIONES DE NODOS
// ===================================

function selectNode(nodeId) {
    // Quitar selección anterior
    if (selectedNode) {
        const prevElement = document.querySelector(`[data-id="${selectedNode.id}"] rect`);
        if (prevElement) {
            prevElement.setAttribute('stroke-width', '2');
        }
    }
    
    // Seleccionar nuevo nodo
    selectedNode = findNode(nodeId);
    if (selectedNode) {
        const nodeElement = document.querySelector(`[data-id="${nodeId}"] rect`);
        if (nodeElement) {
            nodeElement.setAttribute('stroke-width', '3');
        }
        
        // Mostrar botones flotantes en el nodo
        showNodeButtons(selectedNode);
    }
}

function showNodeButtons(node) {
    // Eliminar botones anteriores
    const existingButtons = document.querySelectorAll('.node-buttons');
    existingButtons.forEach(btn => btn.remove());
    
    if (!node) return;
    
    // Crear contenedor de botones
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'node-buttons';
    buttonsContainer.style.position = 'absolute';
    buttonsContainer.style.left = `${node.x + 70}px`;
    buttonsContainer.style.top = `${node.y - 10}px`;
    buttonsContainer.style.display = 'flex';
    buttonsContainer.style.gap = '5px';
    buttonsContainer.style.zIndex = '1000';
    
    // Botón añadir hijo
    const addBtn = createNodeButton('+', () => addChildNode(node));
    
    // Botón borrar (solo si no es la raíz)
    let deleteBtn = null;
    if (node !== currentMap) {
        deleteBtn = createNodeButton('×', () => deleteNode(node.id));
    }
    
    buttonsContainer.appendChild(addBtn);
    if (deleteBtn) buttonsContainer.appendChild(deleteBtn);
    
    // Añadir al canvas container
    const container = document.getElementById('canvasContainer');
    if (container) {
        container.appendChild(buttonsContainer);
    }
}

function createNodeButton(text, onClick) {
    const button = document.createElement('button');
    button.textContent = text;
    button.style.width = '24px';
    button.style.height = '24px';
    button.style.borderRadius = '50%';
    button.style.border = 'none';
    button.style.backgroundColor = '#4A90E2';
    button.style.color = 'white';
    button.style.fontSize = '16px';
    button.style.fontWeight = 'bold';
    button.style.cursor = 'pointer';
    button.style.display = 'flex';
    button.style.alignItems = 'center';
    button.style.justifyContent = 'center';
    button.style.boxShadow = '0 2px 4px rgba(0,0,0,0.2)';
    
    button.addEventListener('click', onClick);
    
    return button;
}

function editNode(nodeId) {
    const node = findNode(nodeId);
    if (!node) return;
    
    const newText = prompt('Editar nodo:', node.text);
    if (newText && newText.trim()) {
        node.text = newText.trim();
        renderMindmap();
        saveMap();
    }
}

function addChildNode(parentNode) {
    const childText = prompt('Nuevo nodo hijo:');
    if (childText && childText.trim()) {
        const child = parentNode.addChild(childText.trim());
        renderMindmap();
        selectNode(child.id);
        saveMap();
    }
}

function addSiblingNode(node) {
    if (!node.parent) return;
    
    const siblingText = prompt('Nuevo nodo hermano:');
    if (siblingText && siblingText.trim()) {
        const sibling = node.parent.addChild(siblingText.trim());
        renderMindmap();
        selectNode(sibling.id);
        saveMap();
    }
}

function deleteNode(nodeId) {
    if (!confirm('¿Eliminar este nodo y todos sus hijos?')) return;
    
    const node = findNode(nodeId);
    if (node && node.parent) {
        node.parent.removeChild(nodeId);
        selectedNode = null;
        renderMindmap();
        saveMap();
    }
}

// ===================================
// FUNCIONES AUXILIARES
// ===================================

function findNode(nodeId, node = currentMap) {
    if (node.id === nodeId) return node;
    
    for (const child of node.children) {
        const found = findNode(nodeId, child);
        if (found) return found;
    }
    
    return null;
}

function updateTransform() {
    const nodesGroup = document.getElementById('nodes');
    const connectionsGroup = document.getElementById('connections');
    
    if (nodesGroup && connectionsGroup) {
        const transform = `translate(${pan.x}, ${pan.y}) scale(${zoom})`;
        nodesGroup.setAttribute('transform', transform);
        connectionsGroup.setAttribute('transform', transform);
    }
}

function startDragging(e, node) {
    isDragging = true;
    selectedNode = node;
    
    const rect = document.getElementById('mindmapCanvas').getBoundingClientRect();
    const startX = (e.clientX - rect.left) / zoom - pan.x - node.x;
    const startY = (e.clientY - rect.top) / zoom - pan.y - node.y;
    
    const handleMouseMove = (e) => {
        if (!isDragging) return;
        
        const x = (e.clientX - rect.left) / zoom - pan.x - startX;
        const y = (e.clientY - rect.top) / zoom - pan.y - startY;
        
        node.x = x;
        node.y = y;
        
        renderMindmap();
    };
    
    const handleMouseUp = () => {
        isDragging = false;
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        saveMap();
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
}

function triggerCompletionAnimation() {
    const container = document.getElementById('canvasContainer');
    if (!container) return;
    
    // Crear efecto de destello
    container.style.transition = 'box-shadow 0.5s ease';
    container.style.boxShadow = '0 0 50px rgba(76, 175, 80, 0.6)';
    
    setTimeout(() => {
        container.style.boxShadow = '';
    }, 500);
    
    // Crear confeti simple
    createConfetti();
}

function createConfetti() {
    const container = document.getElementById('canvasContainer');
    if (!container) return;
    
    for (let i = 0; i < 20; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'absolute';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = ['#FF6B6B', '#4ECDC4', '#6C5CE7', '#FD79A8'][Math.floor(Math.random() * 4)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.borderRadius = '50%';
        confetti.style.zIndex = '2000';
        confetti.style.pointerEvents = 'none';
        
        container.appendChild(confetti);
        
        // Animación de caída
        const animation = confetti.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${container.clientHeight}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
        ], {
            duration: 2000 + Math.random() * 1000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });
        
        animation.onfinish = () => confetti.remove();
    }
}

function saveMap() {
    // Guardar en localStorage
    try {
        const mapData = serializeMap(currentMap);
        localStorage.setItem('mindmap_data', mapData);
        console.log('💾 Mapa guardado');
    } catch (error) {
        console.error('❌ Error al guardar mapa:', error);
    }
}

function loadMap() {
    try {
        const mapData = localStorage.getItem('mindmap_data');
        if (mapData) {
            currentMap = deserializeMap(mapData);
            console.log('📂 Mapa cargado');
            return true;
        }
    } catch (error) {
        console.error('❌ Error al cargar mapa:', error);
    }
    return false;
}

function serializeMap(node) {
    return JSON.stringify({
        id: node.id,
        text: node.text,
        x: node.x,
        y: node.y,
        children: node.children.map(child => serializeMap(child))
    });
}

function deserializeMap(data) {
    const parsed = JSON.parse(data);
    const node = new MindmapNode(parsed.id, parsed.text, parsed.x, parsed.y);
    
    parsed.children.forEach(childData => {
        const child = deserializeMap(childData);
        child.parent = node;
        node.children.push(child);
    });
    
    return node;
}

// ===================================
// EXPORTACIÓN GLOBAL
// ===================================

window.startMindmapEditor = startMindmapEditor;
