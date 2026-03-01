/**
 * ===================================
   MINDMAP INTERACTIVE EDITOR - NODES REALES
   ===================================
 * 
 * Editor de nodos con interactividad inmediata y SVG
 */

// ===================================
// VARIABLES GLOBALES
// ===================================
let nodes = [];
let connections = [];
let selectedNode = null;
let isDragging = false;
let isConnecting = false;
let connectionStart = null;
let nodeIdCounter = 1;
let canvasSize = { width: 0, height: 0 };

// ===================================
// CLASE NODO
// ===================================

class Node {
    constructor(id, text, x, y) {
        this.id = id;
        this.text = text;
        this.x = x;
        this.y = y;
        this.width = 120;
        this.height = 50;
        this.element = null;
        this.addButton = null;
    }
    
    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }
    
    containsPoint(x, y) {
        return x >= this.x && x <= this.x + this.width &&
               y >= this.y && y <= this.y + this.height;
    }
}

// ===================================
// INICIALIZACIÓN
// ===================================

function initMindmapInteractive() {
    console.log('🧠 Iniciando Mindmap Interactive...');
    
    try {
        const container = document.getElementById('canvasContainer');
        if (!container) {
            console.error('❌ Canvas container no encontrado');
            return;
        }
        
        // Obtener tamaño del canvas
        const rect = container.getBoundingClientRect();
        canvasSize.width = rect.width;
        canvasSize.height = rect.height;
        
        // Crear nodo raíz si no hay nodos
        if (nodes.length === 0) {
            createRootNode();
        }
        
        // Configurar eventos del canvas
        setupCanvasEvents(container);
        
        // Renderizar nodos existentes
        renderNodes();
        
        // Configurar eventos del header
        setupHeaderEvents();
        
        console.log('✅ Mindmap Interactive iniciado');
        
    } catch (error) {
        console.error('❌ Error en initMindmapInteractive:', error);
    }
}

function createRootNode() {
    const centerX = canvasSize.width / 2 - 60;
    const centerY = canvasSize.height / 2 - 25;
    
    const rootNode = new Node('root', 'Hauptthema', centerX, centerY);
    nodes.push(rootNode);
    
    console.log('🌱 Nodo raíz creado:', rootNode);
}

// ===================================
// EVENTOS DEL CANVAS
// ===================================

function setupCanvasEvents(container) {
    // Doble clic en fondo para crear nodo
    container.addEventListener('dblclick', handleCanvasDoubleClick);
    
    // Touch events para móvil
    let touchStartTime = 0;
    container.addEventListener('touchstart', (e) => {
        if (e.target === container) {
            touchStartTime = Date.now();
        }
    }, { passive: true });
    
    container.addEventListener('touchend', (e) => {
        if (e.target === container) {
            const touchDuration = Date.now() - touchStartTime;
            if (touchDuration < 300) { // Touch corto
                setTimeout(() => handleCanvasDoubleClick(e), 50);
            }
        }
    }, { passive: true });
    
    // Click para seleccionar
    container.addEventListener('click', handleCanvasClick);
    
    // Mouse down para drag
    container.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
}

function handleCanvasDoubleClick(e) {
    if (e.target.id !== 'canvasContainer') return;
    
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left - 60; // -60 para centrar el nodo
    const y = e.clientY - rect.top - 25; // -25 para centrar el nodo
    
    createNode(x, y);
}

function handleCanvasClick(e) {
    // Limpiar selección si se hace clic en el fondo
    if (e.target.id === 'canvasContainer') {
        deselectAllNodes();
    }
}

function handleMouseDown(e) {
    if (e.target.classList?.contains('node-add-btn')) {
        startConnection(e.target);
        return;
    }
    
    if (e.target.classList?.contains('node-element')) {
        startDragging(e.target);
        return;
    }
    
    if (e.target.classList?.contains('node-text')) {
        makeEditable(e.target);
        return;
    }
}

function handleMouseMove(e) {
    if (isDragging && selectedNode) {
        dragNode(e);
    }
    
    if (isConnecting && connectionStart) {
        updateConnectionLine(e);
    }
}

function handleMouseUp(e) {
    if (isDragging) {
        stopDragging();
    }
    
    if (isConnecting) {
        finishConnection(e);
    }
}

// ===================================
// CREACIÓN DE NODOS
// ===================================

function createNode(x, y) {
    const nodeId = `node_${nodeIdCounter++}`;
    const nodeText = 'node';  // Texto por defecto simple: "node"
    
    const node = new Node(nodeId, nodeText, x, y);
    nodes.push(node);
    
    // Crear elemento DOM
    createNodeElement(node);
    
    console.log('🎯 Nodo creado:', node);
}

function createNodeElement(node) {
    const container = document.getElementById('canvasContainer');
    
    // Crear div del nodo
    const nodeDiv = document.createElement('div');
    nodeDiv.className = 'node-element';
    nodeDiv.id = node.id;
    nodeDiv.style.cssText = `
        position: absolute;
        left: ${node.x}px;
        top: ${node.y}px;
        width: ${node.width}px;
        height: ${node.height}px;
        background: white;
        border: 2px solid #4A90E2;
        border-radius: 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;
        z-index: 10;
    `;
    
    // Crear texto del nodo
    const textDiv = document.createElement('div');
    textDiv.className = 'node-text';
    
    // FORZAR: Si el texto es "Nueva Idea", reemplazarlo con "node"
    if (node.text === 'Nueva Idea' || node.text.includes('Nueva')) {
        node.text = 'node';
        console.log('🔧 Corregido texto de nodo de "Nueva Idea" a:', node.text);
    }
    
    textDiv.textContent = node.text;
    textDiv.style.cssText = `
        font-size: 14px;
        font-weight: 500;
        color: #333;
        text-align: center;
        outline: none;
        user-select: none;
    `;
    
    // Crear botón de añadir conexión
    const addBtn = document.createElement('div');
    addBtn.className = 'node-add-btn';
    addBtn.innerHTML = '+';
    addBtn.style.cssText = `
        position: absolute;
        right: -10px;
        top: 50%;
        transform: translateY(-50%);
        width: 20px;
        height: 20px;
        background: #4A90E2;
        color: white;
        border: none;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: bold;
        cursor: pointer;
        z-index: 11;
    `;
    
    nodeDiv.appendChild(textDiv);
    nodeDiv.appendChild(addBtn);
    container.appendChild(nodeDiv);
    
    // Guardar referencias
    node.element = nodeDiv;
    node.addButton = addBtn;
    
    // Eventos del nodo
    nodeDiv.addEventListener('click', (e) => {
        e.stopPropagation();
        selectNode(node);
    });
    
    addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        startConnection(node);
    });
}

// ===================================
// SELECCIÓN Y EDICIÓN
// ===================================

function selectNode(node) {
    deselectAllNodes();
    
    selectedNode = node;
    if (node.element) {
        node.element.style.borderColor = '#007aff';
        node.element.style.boxShadow = '0 6px 20px rgba(0, 122, 255, 0.3)';
    }
}

function deselectAllNodes() {
    nodes.forEach(node => {
        if (node.element) {
            node.element.style.borderColor = '#4A90E2';
            node.element.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
        }
    });
    selectedNode = null;
}

function makeEditable(textElement) {
    textElement.contentEditable = true;
    textElement.focus();
    
    // Seleccionar todo el texto
    const range = document.createRange();
    range.selectNodeContents(textElement);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    
    // Eventos para guardar cambios
    const saveChanges = () => {
        textElement.contentEditable = false;
        const node = nodes.find(n => n.element?.querySelector('.node-text') === textElement);
        if (node) {
            node.text = textElement.textContent;
            console.log('✏️ Nodo editado:', node.text);
        }
    };
    
    textElement.addEventListener('blur', saveChanges, { once: true });
    textElement.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveChanges();
        }
    });
}

// ===================================
// DRAG AND DROP
// ===================================

function startDragging(nodeElement) {
    isDragging = true;
    const node = nodes.find(n => n.element === nodeElement);
    if (node) {
        selectedNode = node;
        nodeElement.style.cursor = 'grabbing';
        nodeElement.style.zIndex = '100';
    }
}

function dragNode(e) {
    if (!selectedNode || !isDragging) return;
    
    const container = document.getElementById('canvasContainer');
    const rect = container.getBoundingClientRect();
    
    selectedNode.x = e.clientX - rect.left - selectedNode.width / 2;
    selectedNode.y = e.clientY - rect.top - selectedNode.height / 2;
    
    // Actualizar posición del elemento
    selectedNode.element.style.left = selectedNode.x + 'px';
    selectedNode.element.style.top = selectedNode.y + 'px';
    
    // Actualizar conexiones
    updateConnections();
}

function stopDragging() {
    if (selectedNode && selectedNode.element) {
        selectedNode.element.style.cursor = 'pointer';
        selectedNode.element.style.zIndex = '10';
    }
    isDragging = false;
}

// ===================================
// CONEXIONES (LÍNEAS SVG)
// ===================================

function startConnection(fromNode) {
    isConnecting = true;
    connectionStart = fromNode;
    
    console.log('🔗 Iniciando conexión desde:', fromNode.text);
}

function updateConnectionLine(e) {
    // Eliminar línea temporal anterior si existe
    const existingLine = document.getElementById('temp-connection');
    if (existingLine) {
        existingLine.remove();
    }
    
    // Crear línea temporal
    const line = createConnectionLine(
        connectionStart.getCenter(),
        { x: e.clientX, y: e.clientY },
        'temp-connection'
    );
    
    document.getElementById('canvasContainer').appendChild(line);
}

function finishConnection(e) {
    isConnecting = false;
    
    // Eliminar línea temporal
    const tempLine = document.getElementById('temp-connection');
    if (tempLine) {
        tempLine.remove();
    }
    
    // Verificar si se soltó sobre un nodo
    const targetElement = document.elementFromPoint(e.clientX, e.clientY);
    const targetNodeElement = targetElement?.closest('.node-element');
    
    if (targetNodeElement) {
        const toNode = nodes.find(n => n.element === targetNodeElement);
        if (toNode && toNode !== connectionStart) {
            createConnection(connectionStart, toNode);
        }
    }
    
    connectionStart = null;
}

function createConnection(fromNode, toNode) {
    // Verificar si la conexión ya existe
    const exists = connections.some(conn => 
        (conn.from === fromNode && conn.to === toNode) ||
        (conn.from === toNode && conn.to === fromNode)
    );
    
    if (exists) {
        console.log('⚠️ La conexión ya existe');
        return;
    }
    
    const connection = {
        id: `conn_${connections.length + 1}`,
        from: fromNode,
        to: toNode,
        element: null
    };
    
    connections.push(connection);
    
    // Crear línea SVG
    const line = createConnectionLine(
        fromNode.getCenter(),
        toNode.getCenter(),
        connection.id
    );
    
    document.getElementById('canvasContainer').appendChild(line);
    connection.element = line;
    
    console.log('🔗 Conexión creada:', fromNode.text, '→', toNode.text);
}

function createConnectionLine(from, to, lineId) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 5;
    `;
    
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    
    // Crear curva Bézier
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const controlX1 = from.x + dx * 0.5;
    const controlY1 = from.y;
    const controlX2 = to.x - dx * 0.5;
    const controlY2 = to.y;
    
    const pathData = `M ${from.x} ${from.y} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${to.x} ${to.y}`;
    path.setAttribute('d', pathData);
    path.setAttribute('stroke', '#4A90E2');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    path.setAttribute('opacity', '0.6');
    
    svg.appendChild(path);
    svg.id = lineId;
    
    return svg;
}

function updateConnections() {
    connections.forEach(conn => {
        if (conn.element) {
            conn.element.remove();
            const newLine = createConnectionLine(
                conn.from.getCenter(),
                conn.to.getCenter(),
                conn.id
            );
            document.getElementById('canvasContainer').appendChild(newLine);
            conn.element = newLine;
        }
    });
}

// ===================================
// RENDERIZADO
// ===================================

function renderNodes() {
    // Limpiar canvas
    const container = document.getElementById('canvasContainer');
    const existingNodes = container.querySelectorAll('.node-element');
    existingNodes.forEach(node => node.remove());
    
    // Renderizar todos los nodos
    nodes.forEach(node => {
        if (!node.element) {
            createNodeElement(node);
        }
    });
    
    // Renderizar conexiones
    renderConnections();
}

function renderConnections() {
    // Eliminar líneas existentes
    const container = document.getElementById('canvasContainer');
    const existingLines = container.querySelectorAll('svg');
    existingLines.forEach(line => line.remove());
    
    // Crear todas las conexiones
    connections.forEach(conn => {
        const line = createConnectionLine(
            conn.from.getCenter(),
            conn.to.getCenter(),
            conn.id
        );
        container.appendChild(line);
        conn.element = line;
    });
}

// ===================================
// EVENTOS DEL HEADER
// ===================================

function setupHeaderEvents() {
    const mapTitle = document.getElementById('mapTitle');
    const mapStatus = document.getElementById('mapStatus');
    
    if (mapTitle) {
        mapTitle.addEventListener('input', (e) => {
            const title = e.target.textContent.replace('MAPMODE - ', '');
            console.log('📝 Título actualizado:', title);
        });
    }
    
    if (mapStatus) {
        mapStatus.addEventListener('change', (e) => {
            const status = e.target.value;
            console.log('🔄 Estado cambiado a:', status);
            
            if (status === 'completed') {
                triggerCompletionAnimation();
            }
        });
    }
}

// ===================================
// ANIMACIONES
// ===================================

function triggerCompletionAnimation() {
    const container = document.getElementById('canvasContainer');
    if (!container) return;
    
    // Efecto de destello
    container.style.transition = 'box-shadow 0.5s ease';
    container.style.boxShadow = '0 0 50px rgba(76, 175, 80, 0.6)';
    
    setTimeout(() => {
        container.style.boxShadow = '';
    }, 500);
    
    // Confeti simple
    createConfetti();
}

function createConfetti() {
    const container = document.getElementById('canvasContainer');
    if (!container) return;
    
    for (let i = 0; i < 15; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: absolute;
            width: 8px;
            height: 8px;
            background: ${['#FF6B6B', '#4ECDC4', '#6C5CE7', '#FD79A8'][Math.floor(Math.random() * 4)]};
            left: ${Math.random() * 100}%;
            top: -10px;
            border-radius: 50%;
            z-index: 1000;
            pointer-events: none;
        `;
        
        container.appendChild(confetti);
        
        // Animación de caída
        const animation = confetti.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${container.clientHeight}px) rotate(${Math.random() * 360}deg)`, opacity: 0 }
        ], {
            duration: 1500 + Math.random() * 1000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });
        
        animation.onfinish = () => confetti.remove();
    }
}

// ===================================
// EXPORTACIÓN GLOBAL
// ===================================

window.initMindmapInteractive = initMindmapInteractive;
