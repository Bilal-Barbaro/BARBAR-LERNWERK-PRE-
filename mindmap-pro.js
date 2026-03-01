/**
 * ===================================
   MINDMAP PROFESSIONAL - SIN ALERTS
   ===================================
 * 
 * Editor profesional con interacciones nativas y estilo Apple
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
let nodeMenu = null;

// ===================================
// CLASE NODO MEJORADA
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
        this.textElement = null;
        this.color = '#4A90E2'; // Color por defecto
        this.image = null;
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
    
    updateColor(color) {
        this.color = color;
        if (this.element) {
            this.element.style.borderColor = color;
        }
    }
    
    updateImage(imageUrl) {
        this.image = imageUrl;
        if (this.element) {
            const existingImg = this.element.querySelector('.node-image');
            if (existingImg) {
                existingImg.remove();
            }
            
            if (imageUrl) {
                const img = document.createElement('img');
                img.className = 'node-image';
                img.src = imageUrl;
                img.style.cssText = `
                    position: absolute;
                    top: 5px;
                    right: 5px;
                    width: 20px;
                    height: 20px;
                    border-radius: 4px;
                    object-fit: cover;
                `;
                this.element.appendChild(img);
            }
        }
    }
}

// ===================================
// INICIALIZACIÓN PROFESIONAL
// ===================================

function initMindmapPro() {
    console.log('🧠 Iniciando Mindmap Professional...');
    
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
        
        console.log('✅ Mindmap Professional iniciado');
        
    } catch (error) {
        console.error('❌ Error en initMindmapPro:', error);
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
// EVENTOS DEL CANVAS MEJORADOS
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
    
    // Prevenir menú contextual
    container.addEventListener('contextmenu', (e) => e.preventDefault());
}

function handleCanvasDoubleClick(e) {
    if (e.target.id !== 'canvasContainer') return;
    
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left - 60; // -60 para centrar el nodo
    const y = e.clientY - rect.top - 25; // -25 para centrar el nodo
    
    createNodeDirect(x, y);
}

function handleCanvasClick(e) {
    // Cerrar menú si se hace clic fuera
    if (e.target.id === 'canvasContainer') {
        deselectAllNodes();
        hideNodeMenu();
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
        e.stopPropagation();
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
// CREACIÓN DE NODOS SIN ALERTS
// ===================================

function createNodeDirect(x, y) {
    const nodeId = `node_${nodeIdCounter++}`;
    const nodeText = 'node'; // Texto por defecto simple: "node"
    
    const node = new Node(nodeId, nodeText, x, y);
    nodes.push(node);
    
    // Crear elemento DOM
    createNodeElement(node);
    
    // Auto-editar el nuevo nodo
    setTimeout(() => {
        if (node.textElement) {
            makeEditable(node.textElement);
        }
    }, 100);
    
    console.log('🎯 Nodo creado automáticamente:', node);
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
        border: 2px solid ${node.color};
        border-radius: 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;
        z-index: 10;
        user-select: none;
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
        cursor: text;
        padding: 4px;
        border-radius: 4px;
        min-width: 80px;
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
        background: ${node.color};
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
        transition: all 0.2s ease;
    `;
    
    nodeDiv.appendChild(textDiv);
    nodeDiv.appendChild(addBtn);
    container.appendChild(nodeDiv);
    
    // Guardar referencias
    node.element = nodeDiv;
    node.addButton = addBtn;
    node.textElement = textDiv;
    
    // Eventos del nodo
    nodeDiv.addEventListener('click', (e) => {
        e.stopPropagation();
        selectNode(node);
    });
    
    addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        startConnection(node);
    });
    
    // Hover effects
    addBtn.addEventListener('mouseenter', () => {
        addBtn.style.transform = 'translateY(-50%) scale(1.2)';
    });
    
    addBtn.addEventListener('mouseleave', () => {
        addBtn.style.transform = 'translateY(-50%) scale(1)';
    });
}

// ===================================
// EDICIÓN NATIVA SIN ALERTS
// ===================================

function makeEditable(textElement) {
    // Guardar texto original
    const originalText = textElement.textContent;
    
    // Hacer editable
    textElement.contentEditable = true;
    textElement.style.backgroundColor = 'rgba(0, 122, 255, 0.1)';
    textElement.style.cursor = 'text';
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
        textElement.style.backgroundColor = 'transparent';
        textElement.style.cursor = 'pointer';
        
        const node = nodes.find(n => n.textElement === textElement);
        if (node) {
            const newText = textElement.textContent.trim();
            node.text = newText || originalText; // Si está vacío, volver al original
            textElement.textContent = node.text;
            console.log('✏️ Nodo editado:', node.text);
        }
    };
    
    const cancelEdit = () => {
        textElement.contentEditable = false;
        textElement.style.backgroundColor = 'transparent';
        textElement.style.cursor = 'pointer';
        textElement.textContent = originalText;
    };
    
    textElement.addEventListener('blur', saveChanges, { once: true });
    
    textElement.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveChanges();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelEdit();
        }
    });
}

// ===================================
// SELECCIÓN Y MENÚ FLOTANTE
// ===================================

function selectNode(node) {
    deselectAllNodes();
    
    selectedNode = node;
    if (node.element) {
        node.element.style.borderColor = '#007aff';
        node.element.style.boxShadow = '0 6px 20px rgba(0, 122, 255, 0.3)';
    }
    
    // Mostrar menú flotante
    showNodeMenu(node);
}

function deselectAllNodes() {
    nodes.forEach(node => {
        if (node.element) {
            node.element.style.borderColor = node.color;
            node.element.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
        }
    });
    selectedNode = null;
}

function showNodeMenu(node) {
    hideNodeMenu(); // Ocultar menú anterior
    
    const container = document.getElementById('canvasContainer');
    
    // Crear menú flotante
    const menu = document.createElement('div');
    menu.className = 'node-menu';
    menu.style.cssText = `
        position: absolute;
        left: ${node.x + node.width / 2 - 60}px;
        top: ${node.y - 50}px;
        background: white;
        border: 1px solid #e5e5e7;
        border-radius: 12px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
        display: flex;
        gap: 8px;
        padding: 8px;
        z-index: 1000;
        backdrop-filter: blur(20px);
    `;
    
    // Botón Color
    const colorBtn = createMenuButton('🎨', () => {
        changeNodeColor(node);
        hideNodeMenu();
    });
    
    // Botón Imagen
    const imageBtn = createMenuButton('🖼️', () => {
        addNodeImage(node);
        hideNodeMenu();
    });
    
    // Botón Borrar
    const deleteBtn = createMenuButton('🗑️', () => {
        deleteNode(node);
        hideNodeMenu();
    });
    
    menu.appendChild(colorBtn);
    menu.appendChild(imageBtn);
    menu.appendChild(deleteBtn);
    container.appendChild(menu);
    
    nodeMenu = menu;
}

function createMenuButton(emoji, onClick) {
    const btn = document.createElement('button');
    btn.innerHTML = emoji;
    btn.style.cssText = `
        width: 36px;
        height: 36px;
        border: none;
        border-radius: 8px;
        background: transparent;
        cursor: pointer;
        font-size: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    `;
    
    btn.addEventListener('mouseenter', () => {
        btn.style.backgroundColor = 'rgba(0, 122, 255, 0.1)';
    });
    
    btn.addEventListener('mouseleave', () => {
        btn.style.backgroundColor = 'transparent';
    });
    
    btn.addEventListener('click', onClick);
    
    return btn;
}

function hideNodeMenu() {
    if (nodeMenu) {
        nodeMenu.remove();
        nodeMenu = null;
    }
}

function changeNodeColor(node) {
    const colors = ['#4A90E2', '#52C41A', '#FF6B6B', '#9254DE', '#FA8C16'];
    const currentIndex = colors.indexOf(node.color);
    const nextIndex = (currentIndex + 1) % colors.length;
    node.updateColor(colors[nextIndex]);
}

function addNodeImage(node) {
    // Crear input invisible para URL
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Pega URL de imagen...';
    input.style.cssText = `
        position: absolute;
        left: ${node.x}px;
        top: ${node.y + node.height + 10}px;
        width: 200px;
        padding: 8px;
        border: 1px solid #e5e5e7;
        border-radius: 8px;
        font-size: 14px;
        z-index: 1001;
        background: white;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    `;
    
    const container = document.getElementById('canvasContainer');
    container.appendChild(input);
    input.focus();
    
    const saveImage = () => {
        const url = input.value.trim();
        if (url) {
            node.updateImage(url);
            console.log('🖼️ Imagen añadida:', url);
        }
        input.remove();
    };
    
    input.addEventListener('blur', saveImage, { once: true });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveImage();
        } else if (e.key === 'Escape') {
            input.remove();
        }
    });
}

function deleteNode(node) {
    if (node.id === 'root') {
        console.log('⚠️ No se puede eliminar el nodo raíz');
        return;
    }
    
    // Eliminar conexiones
    connections = connections.filter(conn => {
        if (conn.from === node || conn.to === node) {
            if (conn.element) {
                conn.element.remove();
            }
            return false;
        }
        return true;
    });
    
    // Eliminar nodo
    nodes = nodes.filter(n => n !== node);
    
    if (node.element) {
        node.element.remove();
    }
    
    console.log('🗑️ Nodo eliminado:', node.text);
}

// ===================================
// DRAG AND DROP MEJORADO
// ===================================

function startDragging(nodeElement) {
    isDragging = true;
    const node = nodes.find(n => n.element === nodeElement);
    if (node) {
        selectedNode = node;
        nodeElement.style.cursor = 'grabbing';
        nodeElement.style.zIndex = '100';
        nodeElement.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.25)'; // Sombra más profunda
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
    
    // Actualizar menú flotante si está visible
    if (nodeMenu && selectedNode) {
        nodeMenu.style.left = (selectedNode.x + selectedNode.width / 2 - 60) + 'px';
        nodeMenu.style.top = (selectedNode.y - 50) + 'px';
    }
    
    // Actualizar conexiones en tiempo real
    updateConnections();
}

function stopDragging() {
    if (selectedNode && selectedNode.element) {
        selectedNode.element.style.cursor = 'pointer';
        selectedNode.element.style.zIndex = '10';
        selectedNode.element.style.boxShadow = '0 6px 20px rgba(0, 122, 255, 0.3)';
    }
    isDragging = false;
}

// ===================================
// CONEXIONES PERMANENTES (STICKY LINES)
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
            createStickyConnection(connectionStart, toNode);
        }
    }
    
    connectionStart = null;
}

function createStickyConnection(fromNode, toNode) {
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
    
    // Crear línea SVG permanente
    const line = createConnectionLine(
        fromNode.getCenter(),
        toNode.getCenter(),
        connection.id
    );
    
    document.getElementById('canvasContainer').appendChild(line);
    connection.element = line;
    
    console.log('🔗 Conexión permanente creada:', fromNode.text, '→', toNode.text);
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
    
    // Crear curva Bézier suave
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
    
    // Confeti profesional
    createConfetti();
}

function createConfetti() {
    const container = document.getElementById('canvasContainer');
    if (!container) return;
    
    for (let i = 0; i < 20; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: absolute;
            width: 10px;
            height: 10px;
            background: ${['#FF6B6B', '#4ECDC4', '#6C5CE7', '#FD79A8', '#52C41A'][Math.floor(Math.random() * 5)]};
            left: ${Math.random() * 100}%;
            top: -10px;
            border-radius: 50%;
            z-index: 1000;
            pointer-events: none;
        `;
        
        container.appendChild(confetti);
        
        // Animación de caída realista
        const animation = confetti.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${container.clientHeight}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
        ], {
            duration: 2000 + Math.random() * 1000,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });
        
        animation.onfinish = () => confetti.remove();
    }
}

// ===================================
// EXPORTACIÓN GLOBAL
// ===================================

window.initMindmapPro = initMindmapPro;
