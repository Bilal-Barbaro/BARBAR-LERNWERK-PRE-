/**
 * ===================================
   MINDMAP ENHANCED - EXPERIENCIA PRO
   ===================================
 * 
 * Mejoras críticas: auto-sizing, imágenes mejoradas, conexiones precisas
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
let pendingConnectionNode = null; // Nodo esperando conexión por clic
let resizeTimeout = null; // Para debouncing de auto-ajuste
let tempMeasureElement = null; // Elemento temporal reutilizable
let isResizing = false; // Para controlar si se está redimensionando
let resizeHandle = null; // Handle de resize activo
let resizeStartPos = { x: 0, y: 0 };
let resizeStartSize = { width: 0, height: 0 };

// ===================================
// CLASE NODO MEJORADA CON AUTO-SIZING
// ===================================

class Node {
    constructor(id, text, x, y) {
        this.id = id;
        this.text = text;
        this.x = x;
        this.y = y;
        this.minWidth = 120;
        this.minHeight = 50;
        this.padding = 15;
        this.width = this.calculateWidth();
        this.height = this.calculateHeight();
        this.element = null;
        this.addButton = null;
        this.textElement = null;
        this.color = '#4A90E2';
        this.image = null;
        this.isCardMode = false; // Modo tarjeta de imagen
        this.isResizable = true; // Permitir resize manual
        this.resizeHandles = {}; // Handles de resize
    }
    
    calculateWidth() {
        // Crear o reutilizar elemento temporal para medir texto
        if (!tempMeasureElement) {
            tempMeasureElement = document.createElement('div');
            tempMeasureElement.style.cssText = `
                position: absolute;
                visibility: hidden;
                font-size: 14px;
                font-weight: 500;
                padding: 0 ${this.padding}px;
                white-space: nowrap;
            `;
            document.body.appendChild(tempMeasureElement);
        }
        
        tempMeasureElement.textContent = this.text;
        const textWidth = tempMeasureElement.offsetWidth;
        
        return Math.max(this.minWidth, textWidth + this.padding * 2);
    }
    
    calculateHeight() {
        if (this.isCardMode && this.image) {
            // Modo tarjeta: imagen + texto
            return Math.max(this.minHeight, 50 + 150 + this.padding); // Espacio para imagen y texto
        } else if (this.image) {
            // Imagen pequeña + texto
            return Math.max(this.minHeight, 50 + 20 + this.padding);
        } else {
            // Solo texto
            return Math.max(this.minHeight, 50);
        }
    }
    
    updateSize() {
        // Si el nodo fue redimensionado manualmente, no hacer auto-sizing
        if (this.isManuallyResized) {
            console.log('🚫 Auto-sizing desactivado - Nodo redimensionado manualmente');
            return;
        }
        
        const oldWidth = this.width;
        const oldHeight = this.height;
        
        const newWidth = this.calculateWidth();
        const newHeight = this.calculateHeight();
        
        // Solo actualizar si el cambio es significativo (>10px) para evitar micro-ajustes
        if (Math.abs(newWidth - oldWidth) > 10 || Math.abs(newHeight - oldHeight) > 10) {
            this.width = newWidth;
            this.height = newHeight;
            
            // Actualizar elemento si existe con transición suave
            if (this.element) {
                this.element.style.transition = 'all 0.3s ease';
                this.element.style.width = this.width + 'px';
                this.element.style.height = this.height + 'px';
                
                // Actualizar posición si cambió el tamaño
                if (this.width !== oldWidth || this.height !== oldHeight) {
                    this.updateElementLayout();
                    updateConnections(); // Actualizar conexiones
                    
                    // Remover transición después de completar
                    setTimeout(() => {
                        if (this.element) {
                            this.element.style.transition = '';
                        }
                    }, 300);
                }
            }
        }
    }
    
    updateElementLayout() {
        if (!this.element) return;
        
        const textElement = this.element.querySelector('.node-text');
        const imageElement = this.element.querySelector('.node-image');
        const addButton = this.element.querySelector('.node-add-btn');
        
        if (this.isCardMode && imageElement) {
            // Modo tarjeta: imagen arriba, texto abajo
            imageElement.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 150px;
                object-fit: cover;
                border-radius: 20px 20px 0 0;
                box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
            `;
            
            textElement.style.cssText = `
                position: absolute;
                bottom: ${this.padding}px;
                left: ${this.padding}px;
                right: ${this.padding}px;
                font-size: 14px;
                font-weight: 500;
                color: #333;
                text-align: center;
                outline: none;
                user-select: none;
                cursor: text;
                padding: 8px;
                border-radius: 4px;
                background: rgba(255,255,255,0.9);
                backdrop-filter: blur(10px);
            `;
            
            // Botón + en esquina inferior derecha
            if (addButton) {
                addButton.style.cssText = `
                    position: absolute;
                    right: -10px;
                    bottom: -10px;
                    width: 24px;
                    height: 24px;
                    background: ${this.color};
                    color: white;
                    border: 2px solid white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    font-weight: bold;
                    cursor: pointer;
                    z-index: 11;
                    transition: all 0.2s ease;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
                `;
            }
        } else if (imageElement) {
            // Imagen pequeña al lado
            imageElement.style.cssText = `
                position: absolute;
                top: 50%;
                left: ${this.padding}px;
                transform: translateY(-50%);
                width: 40px;
                height: 40px;
                border-radius: 8px;
                object-fit: cover;
                box-shadow: inset 0 1px 3px rgba(0,0,0,0.1);
            `;
            
            textElement.style.cssText = `
                position: absolute;
                left: ${60 + this.padding}px;
                top: 50%;
                transform: translateY(-50%);
                right: ${this.padding}px;
                font-size: 14px;
                font-weight: 500;
                color: #333;
                text-align: center;
                outline: none;
                user-select: none;
                cursor: text;
                padding: 4px;
                border-radius: 4px;
            `;
        } else {
            // Solo texto
            textElement.style.cssText = `
                position: absolute;
                left: ${this.padding}px;
                right: ${this.padding}px;
                top: 50%;
                transform: translateY(-50%);
                font-size: 14px;
                font-weight: 500;
                color: #333;
                text-align: center;
                outline: none;
                user-select: none;
                cursor: text;
                padding: 4px;
                border-radius: 4px;
            `;
        }
    }
    
    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }
    
    getConnectionPoint(targetNode) {
        // Calcular punto de conexión en el borde más cercano al target
        const center = this.getCenter();
        const targetCenter = targetNode.getCenter();
        
        const dx = targetCenter.x - center.x;
        const dy = targetCenter.y - center.y;
        
        // Determinar qué borde usar
        let connectionPoint;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            // Conexión horizontal
            if (dx > 0) {
                // Conectar desde el borde derecho
                connectionPoint = {
                    x: this.x + this.width,
                    y: center.y
                };
            } else {
                // Conectar desde el borde izquierdo
                connectionPoint = {
                    x: this.x,
                    y: center.y
                };
            }
        } else {
            // Conexión vertical
            if (dy > 0) {
                // Conectar desde el borde inferior
                connectionPoint = {
                    x: center.x,
                    y: this.y + this.height
                };
            } else {
                // Conectar desde el borde superior
                connectionPoint = {
                    x: center.x,
                    y: this.y
                };
            }
        }
        
        return connectionPoint;
    }
    
    containsPoint(x, y) {
        return x >= this.x && x <= this.x + this.width &&
               y >= this.y && y <= this.y + this.height;
    }
    
    updateColor(color) {
        this.color = color;
        if (this.element) {
            this.element.style.borderColor = color;
            const addButton = this.element.querySelector('.node-add-btn');
            if (addButton) {
                addButton.style.background = color;
            }
        }
    }
    
    updateImage(imageUrl, isCardMode = false) {
        this.image = imageUrl;
        this.isCardMode = isCardMode;
        
        if (this.element) {
            const existingImg = this.element.querySelector('.node-image');
            if (existingImg) {
                existingImg.remove();
            }
            
            if (imageUrl) {
                const img = document.createElement('img');
                img.className = 'node-image';
                img.src = imageUrl;
                img.onerror = () => {
                    console.log('❌ Error al cargar imagen');
                    img.remove();
                    this.image = null;
                    this.isCardMode = false;
                    this.updateSize();
                };
                img.onload = () => {
                    console.log('✅ Imagen cargada');
                    this.updateSize();
                };
                this.element.appendChild(img);
            }
            
            this.updateElementLayout();
            this.updateSize();
        }
    }
    
    updateText(newText) {
        this.text = newText;
        
        // Al editar texto, reactivar auto-sizing
        this.isManuallyResized = false;
        
        this.updateSize();
        this.updateResizeHandlesPosition();
    }
    
    createResizeHandles() {
        if (!this.element || !this.isResizable) return;
        
        console.log('🔧 Creando handles para nodo:', this.id);
        
        // Eliminar handles existentes
        this.removeResizeHandles();
        
        // Configuración de handles con mejor visibilidad
        const handles = [
            { 
                position: 'nw', 
                cursor: 'nw-resize', 
                offsetX: -6,
                offsetY: -6
            },
            { 
                position: 'ne', 
                cursor: 'ne-resize', 
                offsetX: 'width',
                offsetY: -6
            },
            { 
                position: 'sw', 
                cursor: 'sw-resize', 
                offsetX: -6,
                offsetY: 'height'
            },
            { 
                position: 'se', 
                cursor: 'se-resize', 
                offsetX: 'width',
                offsetY: 'height'
            },
            { 
                position: 'n', 
                cursor: 'n-resize', 
                offsetX: 'width/2',
                offsetY: -6
            },
            { 
                position: 's', 
                cursor: 's-resize', 
                offsetX: 'width/2',
                offsetY: 'height'
            },
            { 
                position: 'w', 
                cursor: 'w-resize', 
                offsetX: -6,
                offsetY: 'height/2'
            },
            { 
                position: 'e', 
                cursor: 'e-resize', 
                offsetX: 'width',
                offsetY: 'height/2'
            }
        ];
        
        handles.forEach(handleConfig => {
            const handle = document.createElement('div');
            handle.className = `resize-handle resize-${handleConfig.position}`;
            handle.setAttribute('data-position', handleConfig.position);
            handle.setAttribute('data-node-id', this.id);
            
            // Estilos mejorados del handle con mayor visibilidad
            handle.style.cssText = `
                position: fixed;
                width: 16px;
                height: 16px;
                background: linear-gradient(135deg, #007aff, #0056cc);
                border: 3px solid white;
                border-radius: 50%;
                cursor: ${handleConfig.cursor};
                z-index: 1002;
                opacity: 0;
                visibility: hidden;
                transition: all 0.3s ease;
                box-shadow: 0 4px 12px rgba(0, 122, 255, 0.5);
                pointer-events: auto;
                transform: scale(0.8);
            `;
            
            // Eventos del handle
            handle.addEventListener('mouseenter', () => {
                handle.style.opacity = '1';
                handle.style.transform = 'scale(1.2)';
                handle.style.background = 'linear-gradient(135deg, #0056cc, #003d99)';
            });
            
            handle.addEventListener('mouseleave', () => {
                handle.style.opacity = '0.8';
                handle.style.transform = 'scale(1)';
                handle.style.background = 'linear-gradient(135deg, #007aff, #0056cc)';
            });
            
            // Evento de inicio de redimensionamiento
            handle.addEventListener('mousedown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                startResize(this, handleConfig.position, e);
            });
            
            // Añadir al DOM
            document.body.appendChild(handle);
            this.resizeHandles[handleConfig.position] = handle;
        });
        
        // Actualizar posición inicial
        this.updateResizeHandlesPosition();
        
        console.log('✅ Handles de resize creados para:', Object.keys(this.resizeHandles));
    }
    
    removeResizeHandles() {
        Object.values(this.resizeHandles).forEach(handle => {
            if (handle && handle.parentNode) {
                handle.remove();
            }
        });
        this.resizeHandles = {};
    }
    
    showResizeHandles() {
        console.log('👁️ Mostrando handles para nodo:', this.id);
        Object.values(this.resizeHandles).forEach((handle, index) => {
            if (handle) {
                handle.style.opacity = '0.8';
                handle.style.visibility = 'visible';
                handle.style.transform = 'scale(1)';
                handle.style.transition = 'all 0.3s ease';
                console.log(`✅ Handle ${index + 1} visible:`, handle.getAttribute('data-position'));
            }
        });
    }
    
    hideResizeHandles() {
        console.log('🙈 Ocultando handles para nodo:', this.id);
        Object.values(this.resizeHandles).forEach((handle, index) => {
            if (handle) {
                handle.style.opacity = '0';
                handle.style.visibility = 'hidden';
                handle.style.transform = 'scale(0.8)';
                console.log(`🙈 Handle ${index + 1} hidden:`, handle.getAttribute('data-position'));
            }
        });
    }
    
    updateResizeHandlesPosition() {
        // Obtener posición del nodo en coordenadas absolutas
        const rect = this.element.getBoundingClientRect();
        
        // Configuración de offsets para cada handle
        const handleOffsets = {
            'nw': { x: -6, y: -6 },
            'ne': { x: rect.width, y: -6 },
            'sw': { x: -6, y: rect.height },
            'se': { x: rect.width, y: rect.height },
            'n': { x: rect.width / 2, y: -6 },
            's': { x: rect.width / 2, y: rect.height },
            'w': { x: -6, y: rect.height / 2 },
            'e': { x: rect.width, y: rect.height / 2 }
        };
        
        // Actualizar posición de cada handle
        Object.entries(this.resizeHandles).forEach(([position, handle]) => {
            if (!handle) return;
            
            const offset = handleOffsets[position];
            if (!offset) return;
            
            // Calcular posición absoluta
            const absoluteX = rect.left + offset.x;
            const absoluteY = rect.top + offset.y;
            
            // Aplicar posición
            handle.style.left = absoluteX + 'px';
            handle.style.top = absoluteY + 'px';
            
            console.log(`📍 Handle ${position} actualizado a:`, { x: absoluteX, y: absoluteY });
        });
    }
    
    hideResizeHandles() {
        if (!isResizing) {
            console.log('🙈 Ocultando handles para nodo:', this.id);
            Object.values(this.resizeHandles).forEach((handle, index) => {
                if (handle) {
                    handle.style.opacity = '0';
                    handle.style.visibility = 'hidden';
                    console.log(`❌ Handle ${index + 1} oculto:`, handle.getAttribute('data-position'));
                }
            });
        }
    }
}

// ===================================
// INICIALIZACIÓN MEJORADA
// ===================================

function initMindmapEnhanced() {
    console.log('🧠 Iniciando Mindmap Enhanced...');
    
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
        
        // CONFIGURAR LIMPIEZA GLOBAL AL CAMBIAR DE SECCIÓN
        setupGlobalCleanup();
        
        console.log('✅ Mindmap Enhanced iniciado con limpieza global');
        
    } catch (error) {
        console.error('❌ Error en initMindmapEnhanced:', error);
    }
}

function setupGlobalCleanup() {
    // Detectar cambios de sección mediante navegación
    const navButtons = document.querySelectorAll('.nav-btn[data-section]');
    
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetSection = button.getAttribute('data-section');
            
            // Si nos vamos del mindmap, limpiar todo
            if (targetSection !== 'mindmap') {
                console.log('🚪 Saliendo del mindmap - Ejecutando limpieza global...');
                cleanupAllFloatingElements();
            }
        });
    });
    
    // Detectar cambios en el contenido principal
    const mainContent = document.querySelector('main');
    if (mainContent) {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                // Si el mindmap se oculta, limpiar elementos flotantes
                if (mutation.type === 'childList') {
                    const mindmapSection = document.getElementById('mindmap');
                    if (mindmapSection && mindmapSection.style.display === 'none') {
                        cleanupAllFloatingElements();
                    }
                }
            });
        });
        
        observer.observe(mainContent, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['style']
        });
    }
    
    // Limpiar al hacer clic fuera del canvas
    document.addEventListener('click', (e) => {
        const canvas = document.getElementById('canvasContainer');
        const mindmapSection = document.getElementById('mindmap');
        
        // Si hacemos clic fuera del mindmap y está visible, limpiar
        if (canvas && mindmapSection && 
            mindmapSection.style.display !== 'none' &&
            !canvas.contains(e.target) &&
            !e.target.closest('.node-menu') &&
            !e.target.closest('.edit-button') &&
            !e.target.closest('.connection-tooltip')) {
            
            // Pequeño delay para permitir que se procesen otros eventos primero
            setTimeout(() => {
                cleanupAllFloatingElements();
            }, 100);
        }
    });
    
    // Limpiar al presionar Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cleanupAllFloatingElements();
        }
    });
    
    console.log('🧹 Sistema de limpieza global configurado');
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
    container.addEventListener('dblclick', handleCanvasDoubleClick);
    
    let touchStartTime = 0;
    container.addEventListener('touchstart', (e) => {
        if (e.target === container) {
            touchStartTime = Date.now();
        }
    }, { passive: true });
    
    container.addEventListener('touchend', (e) => {
        if (e.target === container) {
            const touchDuration = Date.now() - touchStartTime;
            if (touchDuration < 300) {
                setTimeout(() => handleCanvasDoubleClick(e), 50);
            }
        }
    }, { passive: true });
    
    container.addEventListener('click', handleCanvasClick);
    container.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('contextmenu', (e) => e.preventDefault());
}

function handleCanvasDoubleClick(e) {
    if (e.target.id !== 'canvasContainer') return;
    
    const rect = e.target.getBoundingClientRect();
    const x = e.clientX - rect.left - 60;
    const y = e.clientY - rect.top - 25;
    
    createNodeDirect(x, y);
}

function handleCanvasClick(e) {
    if (e.target.id === 'canvasContainer') {
        // Limpiar todo al hacer clic en el canvas vacío
        cleanupAllFloatingElements();
        
        // Limpiar conexión pendiente al hacer clic en fondo
        if (pendingConnectionNode) {
            const pendingBtn = pendingConnectionNode.addButton;
            if (pendingBtn) {
                pendingBtn.style.background = '#007aff';
                pendingBtn.innerHTML = '+';
            }
            pendingConnectionNode = null;
        }
    }
}

function handleMouseDown(e) {
    if (e.target.classList?.contains('node-add-btn')) {
        // No iniciar arrastre si hay una conexión pendiente
        if (!pendingConnectionNode) {
            startConnection(e.target);
        }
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
    
    if (isResizing && resizeHandle) {
        handleResize(e);
    }
}

function handleMouseUp(e) {
    if (isDragging) {
        stopDragging();
    }
    
    if (isConnecting) {
        finishConnection(e);
    }
    
    if (isResizing) {
        stopResize();
    }
}

// ===================================
// SISTEMA DE RESIZE COMPLETO
// ===================================

function startResize(node, handlePosition, e) {
    console.log('🔧 INICIO RESIZE:', {
        nodeId: node.id,
        handlePosition: handlePosition,
        startPos: { x: e.clientX, y: e.clientY },
        currentSize: { width: node.width, height: node.height }
    });
    
    isResizing = true;
    resizeHandle = handlePosition;
    resizeStartPos = { x: e.clientX, y: e.clientY };
    resizeStartSize = { width: node.width, height: node.height };
    
    // Prevenir selección de texto durante resize
    document.body.style.userSelect = 'none';
    document.body.style.cursor = `${handlePosition}-resize`;
    
    // Mantener todos los handles visibles durante resize
    node.showResizeHandles();
    
    console.log('✅ Resize iniciado correctamente');
}

function handleResize(e) {
    if (!selectedNode || !isResizing) {
        console.log('❌ Resize no activo');
        return;
    }
    
    const deltaX = e.clientX - resizeStartPos.x;
    const deltaY = e.clientY - resizeStartPos.y;
    
    let newWidth = resizeStartSize.width;
    let newHeight = resizeStartSize.height;
    
    console.log('🔄 PROCESANDO RESIZE:', {
        handle: resizeHandle,
        delta: { x: deltaX, y: deltaY },
        startSize: resizeStartSize,
        nodePos: { x: selectedNode.x, y: selectedNode.y }
    });
    
    // DEBUG: Analizar dirección del movimiento
    console.log('🔍 ANÁLISIS DE DIRECCIÓN:', {
        handle: resizeHandle,
        deltaX: deltaX,
        deltaY: deltaY,
        direccionX: deltaX > 0 ? 'derecha' : deltaX < 0 ? 'izquierda' : 'ninguna',
        direccionY: deltaY > 0 ? 'abajo' : deltaY < 0 ? 'arriba' : 'ninguna'
    });
    
    // Calcular nuevo tamaño según el handle - CORREGIDO DIRECCIONES
    switch (resizeHandle) {
        case 'se': // esquina inferior derecha
            console.log('📏 Resize SE (abajo-derecha)');
            newWidth = Math.max(selectedNode.minWidth, resizeStartSize.width + Math.abs(deltaX));
            newHeight = Math.max(selectedNode.minHeight, resizeStartSize.height + Math.abs(deltaY));
            break;
            
        case 'sw': // esquina inferior izquierda
            console.log('📏 Resize SW (abajo-izquierda)');
            newWidth = Math.max(selectedNode.minWidth, resizeStartSize.width + Math.abs(deltaX));
            newHeight = Math.max(selectedNode.minHeight, resizeStartSize.height + Math.abs(deltaY));
            break;
            
        case 'ne': // esquina superior derecha
            console.log('📏 Resize NE (arriba-derecha)');
            newWidth = Math.max(selectedNode.minWidth, resizeStartSize.width + Math.abs(deltaX));
            newHeight = Math.max(selectedNode.minHeight, resizeStartSize.height + Math.abs(deltaY));
            break;
            
        case 'nw': // esquina superior izquierda
            console.log('📏 Resize NW (arriba-izquierda)');
            newWidth = Math.max(selectedNode.minWidth, resizeStartSize.width + Math.abs(deltaX));
            newHeight = Math.max(selectedNode.minHeight, resizeStartSize.height + Math.abs(deltaY));
            break;
            
        case 'n': // borde superior - ARRIBA
            console.log('📏 Resize N (arriba)');
            // CORREGIDO: Arrastrar hacia arriba debe agrandar hacia arriba
            // Como la posición es fija, solo aumentamos el tamaño
            newHeight = Math.max(selectedNode.minHeight, resizeStartSize.height + Math.abs(deltaY));
            console.log('🔢 Cálculo N:', {
                deltaY: deltaY,
                absDeltaY: Math.abs(deltaY),
                startHeight: resizeStartSize.height,
                newHeight: newHeight,
                resultado: newHeight > resizeStartSize.height ? '✅ Agrandó' : '❌ Encogió',
                direccion: 'Agrandando hacia arriba desde borde inferior'
            });
            break;
            
        case 's': // borde inferior - ABAJO
            console.log('📏 Resize S (abajo)');
            // CORREGIDO: Arrastrar hacia abajo debe agrandar hacia abajo
            newHeight = Math.max(selectedNode.minHeight, resizeStartSize.height + Math.abs(deltaY));
            console.log('🔢 Cálculo S:', {
                deltaY: deltaY,
                absDeltaY: Math.abs(deltaY),
                startHeight: resizeStartSize.height,
                newHeight: newHeight,
                resultado: newHeight > resizeStartSize.height ? '✅ Agrandó' : '❌ Encogió',
                direccion: 'Agrandando hacia abajo desde borde superior'
            });
            break;
            
        case 'w': // borde izquierdo
            console.log('📏 Resize W (izquierda)');
            // CORREGIDO: Arrastrar hacia izquierda debe agrandar hacia izquierda
            newWidth = Math.max(selectedNode.minWidth, resizeStartSize.width + Math.abs(deltaX));
            console.log('🔢 Cálculo W:', {
                deltaX: deltaX,
                absDeltaX: Math.abs(deltaX),
                startWidth: resizeStartSize.width,
                newWidth: newWidth,
                resultado: newWidth > resizeStartSize.width ? '✅ Agrandó' : '❌ Encogió',
                direccion: 'Agrandando hacia izquierda desde borde derecho'
            });
            break;
            
        case 'e': // borde derecho
            console.log('📏 Resize E (derecha)');
            // CORREGIDO: Arrastrar hacia derecha debe agrandar hacia derecha
            newWidth = Math.max(selectedNode.minWidth, resizeStartSize.width + Math.abs(deltaX));
            console.log('🔢 Cálculo E:', {
                deltaX: deltaX,
                absDeltaX: Math.abs(deltaX),
                startWidth: resizeStartSize.width,
                newWidth: newWidth,
                resultado: newWidth > resizeStartSize.width ? '✅ Agrandó' : '❌ Encogió',
                direccion: 'Agrandando hacia derecha desde borde izquierdo'
            });
            break;
            
        default:
            console.log('❌ Handle no reconocido:', resizeHandle);
            return;
    }
    
    // IMPORTANTE: Mantener la posición original del nodo
    // El nodo crece desde su esquina superior izquierda sin moverse
    // CORREGIDO: No ajustar posición, solo tamaño
    
    // Guardar posición original
    const originalX = selectedNode.x;
    const originalY = selectedNode.y;
    
    console.log('📐 Posición fija (sin deslizamiento):', {
        originalPos: { x: originalX, y: originalY },
        startSize: resizeStartSize,
        newSize: { width: newWidth, height: newHeight }
    });
    
    // Aplicar cambios al nodo SIN MOVER POSICIÓN
    selectedNode.x = originalX;  // Mantener X original
    selectedNode.y = originalY;  // Mantener Y original
    selectedNode.width = newWidth;
    selectedNode.height = newHeight;
    
    // Actualizar elemento DOM
    selectedNode.element.style.left = originalX + 'px';
    selectedNode.element.style.top = originalY + 'px';
    selectedNode.element.style.width = newWidth + 'px';
    selectedNode.element.style.height = newHeight + 'px';
    
    // Actualizar layout interno SIN auto-sizing
    selectedNode.updateElementLayout();
    
    // IMPORTANTE: Desactivar temporalmente auto-sizing durante el resize manual
    selectedNode.isManuallyResized = true;
    
    // Actualizar handles de posición
    selectedNode.updateResizeHandlesPosition();
    
    console.log('✅ Resize completado - Tamaño manual mantenido:', {
        width: newWidth,
        height: newHeight,
        position: { x: originalX, y: originalY }
    });
    
    updateConnections();
    
    // Actualizar posición del menú si está visible
    if (nodeMenu && selectedNode) {
        nodeMenu.style.left = (selectedNode.x + selectedNode.width / 2 - 80) + 'px';
        nodeMenu.style.top = (selectedNode.y - 50) + 'px';
    }
    
    console.log('✅ Resize aplicado (posición fija):', {
        newSize: { width: newWidth, height: newHeight },
        fixedPos: { x: originalX, y: originalY },
        mensaje: 'Nodo agrandado sin deslizarse'
    });
}

function stopResize() {
    isResizing = false;
    resizeHandle = null;
    
    // Restaurar cursor y selección
    document.body.style.userSelect = '';
    document.body.style.cursor = '';
    
    console.log('✅ Resize completado');
}

// ===================================
// CREACIÓN DE NODOS MEJORADA
// ===================================

function createNodeDirect(x, y) {
    const nodeId = `node_${nodeIdCounter++}`;
    const nodeText = 'node';  // Texto por defecto simple: "node"
    
    const node = new Node(nodeId, nodeText, x, y);
    
    // Por defecto, los nuevos nodos NO tienen marca de conexión
    node.hasConnectionMark = false;
    
    nodes.push(node);
    
    createNodeElement(node);
    
    setTimeout(() => {
        if (node.textElement) {
            makeEditable(node.textElement);
        }
    }, 100);
    
    console.log('🎯 Nodo creado:', node);
}

function createNodeElement(node) {
    const container = document.getElementById('canvasContainer');
    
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
        cursor: pointer;
        transition: all 0.2s ease;
        z-index: 10;
        user-select: none;
        overflow: hidden;
    `;
    
    const textDiv = document.createElement('div');
    textDiv.className = 'node-text';
    
    // FORZAR: Si el texto es "Nueva Idea", reemplazarlo con "node"
    if (node.text === 'Nueva Idea' || node.text.includes('Nueva')) {
        node.text = 'node';
        console.log('🔧 Corregido texto de nodo de "Nueva Idea" a:', node.text);
    }
    
    textDiv.textContent = node.text;
    
    const addBtn = document.createElement('div');
    addBtn.className = 'node-add-btn';
    addBtn.innerHTML = '+';
    
    nodeDiv.appendChild(textDiv);
    nodeDiv.appendChild(addBtn);
    container.appendChild(nodeDiv);
    
    node.element = nodeDiv;
    node.addButton = addBtn;
    node.textElement = textDiv;
    
    node.updateElementLayout();
    
    nodeDiv.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Si estamos en modo conexión, no mostrar menú, solo conectar
        if (isConnecting && connectionStart) {
            console.log('🔗 Click en nodo durante modo conexión - Conectando...');
            // La conexión se manejará en finishConnection
            return;
        }
        
        selectNode(node);
    });
    
    addBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Sistema de conexión por clic
        if (pendingConnectionNode && pendingConnectionNode !== node) {
            // Ya hay un nodo pendiente, conectarlos automáticamente
            createStickyConnection(pendingConnectionNode, node);
            
            // Resetear el nodo pendiente anterior
            const pendingBtn = pendingConnectionNode.addButton;
            if (pendingBtn) {
                pendingBtn.style.background = pendingConnectionNode.color;
                pendingBtn.style.transform = 'translateY(-50%) scale(1)';
            }
            
            console.log('🔗 Conexión por clic creada:', pendingConnectionNode.text, '→', node.text);
            pendingConnectionNode = null;
        } else if (pendingConnectionNode === node) {
            // Click en el mismo nodo pendiente, cancelar
            addBtn.style.background = node.color;
            addBtn.style.transform = 'translateY(-50%) scale(1)';
            pendingConnectionNode = null;
            console.log('❌ Conexión pendiente cancelada');
        } else {
            // Marcar este nodo como pendiente para conexión
            pendingConnectionNode = node;
            addBtn.style.background = '#007aff';
            addBtn.style.transform = 'translateY(-50%) scale(1.3)';
            console.log('⏳ Nodo pendiente para conexión:', node.text);
        }
    });
    
    // Mantener el arrastre para crear conexiones tradicionales
    addBtn.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        startConnection(node);
    });
    
    addBtn.addEventListener('mouseenter', () => {
        addBtn.style.transform = addBtn.style.transform.replace('scale(1)', 'scale(1.2)') || 'scale(1.2)';
    });
    
    addBtn.addEventListener('mouseleave', () => {
        addBtn.style.transform = addBtn.style.transform.replace('scale(1.2)', 'scale(1)');
    });
}

// ===================================
// SISTEMA DE COLORES DE CONEXIONES
// ===================================

const CONNECTION_COLORS = {
    0: '#1a3a52', // Azul oscuro - Nivel raíz
    1: '#2ecc71', // Verde - Primer nivel
    2: '#ff8c42', // Naranja - Segundo nivel
    3: '#9b59b6', // Púrpura - Tercer nivel
    4: '#e74c3c', // Rojo - Cuarto nivel
    5: '#f39c12', // Amarillo - Quinto nivel
    default: '#4A90E2' // Azul por defecto
};

function getConnectionColor(level) {
    return CONNECTION_COLORS[level] || CONNECTION_COLORS.default;
}

function calculateNodeLevel(node) {
    // Calcular el nivel del nodo basado en sus conexiones
    let level = 0;
    
    // Si es el nodo raíz, nivel 0
    if (node.id === 'root') {
        return 0;
    }
    
    // Buscar conexiones entrantes para determinar el nivel
    const incomingConnections = connections.filter(conn => conn.to === node);
    if (incomingConnections.length > 0) {
        // El nivel es el nivel del nodo padre + 1
        const parentNode = incomingConnections[0].from;
        const parentLevel = calculateNodeLevel(parentNode);
        level = parentLevel + 1;
    }
    
    return Math.min(level, 5); // Limitar a máximo 5 niveles
}

// ===================================
// SISTEMA DE INDICADOR DE CONEXIÓN
// ===================================

function showConnectionIndicator() {
    // Eliminar indicador existente si hay uno
    hideConnectionIndicator();
    
    // Crear indicador visual de modo conexión
    const indicator = document.createElement('div');
    indicator.id = 'connection-mode-indicator';
    indicator.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #ff6b6b, #ee5a24);
            color: white;
            padding: 12px 20px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 600;
            box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
            z-index: 10000;
            animation: pulse 2s infinite;
            display: flex;
            align-items: center;
            gap: 8px;
        ">
            <span style="font-size: 18px;">🔗</span>
            <span>CONNECTION MODE ACTIVE</span>
            <span style="font-size: 12px; opacity: 0.8;">Click another node to connect</span>
            <button id="cancel-connection-btn" style="
                margin-left: 8px;
                background: rgba(255,255,255,0.2);
                border: 1px solid rgba(255,255,255,0.3);
                color: white;
                padding: 4px 8px;
                border-radius: 6px;
                font-size: 11px;
                cursor: pointer;
                transition: all 0.2s ease;
            ">CANCEL</button>
        </div>
    `;
    
    // Añadir CSS para animación
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.9; }
        }
        #cancel-connection-btn:hover {
            background: rgba(255,255,255,0.3);
            transform: scale(1.05);
        }
    `;
    style.setAttribute('data-connection-indicator', 'true');
    document.head.appendChild(style);
    
    document.body.appendChild(indicator);
    
    // Añadir evento al botón de cancelar
    const cancelBtn = document.getElementById('cancel-connection-btn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            console.log('❌ Cancelando modo conexión manualmente');
            isConnecting = false;
            connectionStart = null;
            hideConnectionIndicator();
            
            // Eliminar línea temporal si existe
            const tempLine = document.getElementById('temp-connection');
            if (tempLine) {
                tempLine.remove();
            }
        });
    }
    
    console.log('🔗 Indicador de modo conexión activado');
}

function hideConnectionIndicator() {
    const indicator = document.getElementById('connection-mode-indicator');
    if (indicator) {
        indicator.remove();
    }
    
    // También eliminar el estilo si existe
    const style = document.querySelector('style[data-connection-indicator]');
    if (style) {
        style.remove();
    }
    
    console.log('🔗 Indicador de modo conexión desactivado');
}

// ===================================
// SISTEMA DE LIMPIEZA GLOBAL
// ===================================

function cleanupAllFloatingElements() {
    console.log('🧹 Limpiando todos los elementos flotantes...');
    
    // Ocultar botón de edición flotante (LÁPIZ)
    hideEditButton();
    
    // Ocultar tooltip de conexión
    hideConnectionTooltip();
    
    // Ocultar indicador de modo conexión
    hideConnectionIndicator();
    
    // Ocultar menú flotante de nodos
    hideNodeMenu();
    
    // Ocultar todos los handles de redimensionamiento
    hideAllResizeHandles();
    
    // Limpiar conexiones pendientes
    if (window.pendingConnectionNode) {
        window.pendingConnectionNode = null;
    }
    
    // Resetear variables de conexión
    if (window.isConnecting) {
        window.isConnecting = false;
        window.connectionStart = null;
        
        // Eliminar línea de conexión temporal
        const tempLine = document.getElementById('temp-connection');
        if (tempLine) {
            tempLine.remove();
        }
    }
    
    // Deseleccionar todos los nodos
    deselectAllNodes();
    
    // LIMPIEZA ESPECÍFICA DEL LÁPIZ
    if (window.currentEditButton) {
        window.currentEditButton.remove();
        window.currentEditButton = null;
    }
    
    if (window.editButtonTimeout) {
        clearTimeout(window.editButtonTimeout);
        window.editButtonTimeout = null;
    }
    
    console.log('✅ Limpieza completada - No quedan elementos flotantes (incluido lápiz)');
}

function hideAllResizeHandles() {
    // Eliminar todos los handles de redimensionamiento del DOM
    const allHandles = document.querySelectorAll('.resize-handle');
    allHandles.forEach(handle => {
        if (handle.parentNode) {
            handle.remove();
        }
    });
    
    // También limpiar cualquier handle que pueda quedar con otras clases
    const otherHandles = document.querySelectorAll('[class*="resize"], [class*="handle"]');
    otherHandles.forEach(handle => {
        if (handle.parentNode && handle.style.position === 'fixed') {
            handle.remove();
        }
    });
    
    console.log('🔧 Todos los handles de redimensionamiento eliminados');
}

// ===================================
// SISTEMA DE MARCAS DE CONEXIÓN
// ===================================

function toggleConnectionMark(node) {
    // Alternar la propiedad de marca del nodo
    node.hasConnectionMark = !node.hasConnectionMark;
    
    if (node.hasConnectionMark) {
        // Activar marca: aplicar estilo azul
        if (node.element) {
            node.element.style.borderColor = '#007aff';
            node.element.style.boxShadow = '0 6px 20px rgba(0, 122, 255, 0.3)';
        }
        
        // Mostrar tooltip de conexión
        showConnectionTooltip(node);
        
        console.log('🔗 Marca de conexión activada para:', node.text);
    } else {
        // Desactivar marca: restaurar estilo original
        if (node.element) {
            node.element.style.borderColor = node.color;
            node.element.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
        }
        
        // Ocultar tooltip de conexión
        hideConnectionTooltip();
        
        console.log('❌ Marca de conexión desactivada para:', node.text);
    }
}

// ===================================
// SISTEMA DE CONEXIONES MEJORADO
// ===================================

function showConnectionTooltip(node) {
    // Eliminar tooltip existente si hay uno
    hideConnectionTooltip();
    
    // Crear tooltip de conexión
    const tooltip = document.createElement('div');
    tooltip.className = 'connection-tooltip';
    tooltip.innerHTML = `
        <div style="padding: 8px 12px; background: #007aff; color: white; border-radius: 8px; font-size: 12px; white-space: nowrap; box-shadow: 0 4px 12px rgba(0, 122, 255, 0.3);">
            CLICK TO CONNECT
        </div>
    `;
    
    // Calcular posición del tooltip (arriba del nodo)
    const rect = node.element.getBoundingClientRect();
    const tooltipX = rect.left + rect.width / 2 - 60;
    const tooltipY = rect.top - 40;
    
    tooltip.style.cssText = `
        position: fixed;
        left: ${tooltipX}px;
        top: ${tooltipY}px;
        z-index: 1001;
        opacity: 0;
        transform: translateY(-10px);
        transition: all 0.3s ease;
        pointer-events: none;
    `;
    
    document.body.appendChild(tooltip);
    
    // Animar entrada
    setTimeout(() => {
        tooltip.style.opacity = '1';
        tooltip.style.transform = 'translateY(0)';
    }, 50);
    
    // Auto-ocultar después de 3 segundos
    const tooltipTimeout = setTimeout(() => {
        hideConnectionTooltip();
    }, 3000);
    
    // Guardar referencias
    window.currentConnectionTooltip = tooltip;
    window.connectionTooltipTimeout = tooltipTimeout;
    
    console.log('💡 Tooltip de conexión mostrado para:', node.text);
}

function hideConnectionTooltip() {
    if (window.currentConnectionTooltip) {
        window.currentConnectionTooltip.style.opacity = '0';
        window.currentConnectionTooltip.style.transform = 'translateY(-10px)';
        
        setTimeout(() => {
            if (window.currentConnectionTooltip && window.currentConnectionTooltip.parentNode) {
                window.currentConnectionTooltip.remove();
            }
            window.currentConnectionTooltip = null;
        }, 300);
    }
    
    if (window.connectionTooltipTimeout) {
        clearTimeout(window.connectionTooltipTimeout);
        window.connectionTooltipTimeout = null;
    }
}

// ===================================
// EDICIÓN MEJORADA CON AUTO-SIZING
// ===================================

function makeEditable(textElement) {
    const originalText = textElement.textContent;
    const node = nodes.find(n => n.textElement === textElement);
    
    if (!node) return;
    
    textElement.contentEditable = true;
    textElement.style.backgroundColor = 'rgba(0, 122, 255, 0.1)';
    textElement.style.cursor = 'text';
    textElement.focus();
    
    const range = document.createRange();
    range.selectNodeContents(textElement);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    
    const saveChanges = () => {
        textElement.contentEditable = false;
        textElement.style.backgroundColor = 'transparent';
        textElement.style.cursor = 'pointer';
        
        const newText = textElement.textContent.trim();
        node.updateText(newText || originalText);
        textElement.textContent = node.text;
        
        // Limpiar timeout de resize
        if (resizeTimeout) {
            clearTimeout(resizeTimeout);
            resizeTimeout = null;
        }
        
        // MEJORA: Después de editar, seleccionar automáticamente el nodo
        // para facilitar conexiones inmediatas
        selectNode(node);
        
        // MOSTRAR BOTÓN DE EDICIÓN DESPUÉS DE TERMINAR
        showEditButton(node);
        
        // MEJORA: Aplicar marca de conexión SOLO si el usuario la tiene activada
        if (node.hasConnectionMark) {
            setTimeout(() => {
                if (node.element) {
                    node.element.style.borderColor = '#007aff';
                    node.element.style.boxShadow = '0 6px 20px rgba(0, 122, 255, 0.3)';
                    
                    // Mostrar tooltip de conexión
                    showConnectionTooltip(node);
                }
            }, 100);
        }
        
        console.log('✏️ Nodo editado:', node.text, '- Marca de conexión:', node.hasConnectionMark ? 'activada' : 'desactivada');
    };
    
    const cancelEdit = () => {
        textElement.contentEditable = false;
        textElement.style.backgroundColor = 'transparent';
        textElement.style.cursor = 'pointer';
        textElement.textContent = originalText;
        
        // Limpiar timeout de resize
        if (resizeTimeout) {
            clearTimeout(resizeTimeout);
            resizeTimeout = null;
        }
        
        // MOSTRAR BOTÓN DE EDICIÓN DESPUÉS DE CANCELAR
        showEditButton(node);
    };
    
    // Auto-resize mejorado con debouncing y soporte para saltos de línea
    const handleInput = () => {
        const newText = textElement.textContent.trim();
        if (newText !== node.text) {
            node.text = newText;
            
            // Cancelar timeout anterior
            if (resizeTimeout) {
                clearTimeout(resizeTimeout);
            }
            
            // Esperar 300ms antes de redimensionar (debouncing)
            resizeTimeout = setTimeout(() => {
                node.updateSize();
                resizeTimeout = null;
            }, 300);
        }
    };
    
    textElement.addEventListener('input', handleInput);
    textElement.addEventListener('blur', saveChanges, { once: true });
    
    textElement.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            // Permitir saltos de línea con Shift+Enter, sino crear salto normal
            if (!e.shiftKey) {
                e.preventDefault();
                // Insertar salto de línea manualmente
                const selection = window.getSelection();
                const range = selection.getRangeAt(0);
                const br = document.createElement('br');
                range.insertNode(br);
                range.setStartAfter(br);
                range.collapse(true);
                selection.removeAllRanges();
                selection.addRange(range);
                
                // Disparar evento input para auto-ajuste
                textElement.dispatchEvent(new Event('input'));
            }
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelEdit();
        }
    });
}

// ===================================
// BOTÓN DE EDICIÓN PERSISTENTE
// ===================================

function showEditButton(node) {
    // Eliminar botón de edición existente si hay uno
    hideEditButton();
    
    // Crear botón de edición flotante
    const editButton = document.createElement('button');
    editButton.innerHTML = '✏️';
    editButton.className = 'edit-button';
    editButton.style.cssText = `
        position: fixed;
        width: 32px;
        height: 32px;
        background: #007aff;
        border: 2px solid white;
        border-radius: 50%;
        cursor: pointer;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 999;
        box-shadow: 0 4px 12px rgba(0, 122, 255, 0.3);
        transition: all 0.2s ease;
        opacity: 0;
        transform: scale(0.8);
    `;
    
    // Calcular posición del botón (arriba a la derecha del nodo)
    const rect = node.element.getBoundingClientRect();
    const buttonX = rect.right + 10;
    const buttonY = rect.top - 10;
    
    editButton.style.left = buttonX + 'px';
    editButton.style.top = buttonY + 'px';
    
    // Eventos del botón
    editButton.addEventListener('mouseenter', () => {
        editButton.style.transform = 'scale(1.1)';
        editButton.style.background = '#0056cc';
    });
    
    editButton.addEventListener('mouseleave', () => {
        editButton.style.transform = 'scale(1)';
        editButton.style.background = '#007aff';
    });
    
    editButton.addEventListener('click', () => {
        makeEditable(node.textElement);
        hideEditButton();
    });
    
    // Añadir al DOM y animar entrada
    document.body.appendChild(editButton);
    
    // Animar entrada
    setTimeout(() => {
        editButton.style.opacity = '1';
        editButton.style.transform = 'scale(1)';
    }, 50);
    
    // Guardar referencia global
    window.currentEditButton = editButton;
    
    console.log('✏️ Botón de edición mostrado para:', node.text);
}

function hideEditButton() {
    if (window.currentEditButton) {
        window.currentEditButton.style.opacity = '0';
        window.currentEditButton.style.transform = 'scale(0.8)';
        
        setTimeout(() => {
            if (window.currentEditButton && window.currentEditButton.parentNode) {
                window.currentEditButton.remove();
            }
            window.currentEditButton = null;
        }, 200);
    }
}

// ===================================
// SELECCIÓN Y MENÚ MEJORADO
// ===================================

function selectNode(node) {
    deselectAllNodes();
    
    selectedNode = node;
    if (node.element) {
        node.element.style.borderColor = '#007aff';
        node.element.style.boxShadow = '0 6px 20px rgba(0, 122, 255, 0.3)';
        
        // PROBLEMA 2 SOLUCIONADO: Limpiar handles al deseleccionar
        node.hideResizeHandles();
    }
    
    // Ocultar tooltip de conexión al seleccionar otro nodo
    hideConnectionTooltip();
    
    // CREAR Y MOSTRAR HANDLES DE REDIMENSIONAMIENTO
    node.createResizeHandles();
    node.showResizeHandles();
    showNodeMenu(node);
}

function deselectAllNodes() {
    nodes.forEach(node => {
        if (node.element) {
            node.element.style.borderColor = node.color;
            node.element.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
            
            // PROBLEMA 2 SOLUCIONADO: Limpiar handles al deseleccionar
            node.hideResizeHandles();
        }
    });
    selectedNode = null;
    
    // Ocultar botón de edición al deseleccionar
    hideEditButton();
    
    // Ocultar tooltip de conexión al deseleccionar
    hideConnectionTooltip();
}

function showNodeMenu(node) {
    hideNodeMenu();
    
    const container = document.getElementById('canvasContainer');
    
    const menu = document.createElement('div');
    menu.className = 'node-menu';
    menu.style.cssText = `
        position: absolute;
        left: ${node.x + node.width / 2 - 80}px;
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
    
    const colorBtn = createMenuButton('🎨', () => {
        changeNodeColor(node);
        hideNodeMenu();
    });
    
    const imageBtn = createMenuButton('🖼️', () => {
        addNodeImage(node);
        hideNodeMenu();
    });
    
    // Nuevo botón de edición persistente
    const editBtn = createMenuButton('✏️', () => {
        makeEditable(node.textElement);
        hideNodeMenu();
    });
    
    // Nuevo botón para activar/desactivar marca de conexión
    const markBtn = createMenuButton('🔗', () => {
        toggleConnectionMark(node);
        hideNodeMenu();
    });
    
    const sizeBtn = createMenuButton('📐', () => {
        changeNodeSize(node);
        hideNodeMenu();
    });
    
    const deleteBtn = createMenuButton('🗑️', () => {
        deleteNode(node);
        hideNodeMenu();
    });
    
    menu.appendChild(colorBtn);
    menu.appendChild(imageBtn);
    menu.appendChild(editBtn);
    menu.appendChild(markBtn);
    menu.appendChild(sizeBtn);
    menu.appendChild(deleteBtn);
    container.appendChild(menu);
    
    nodeMenu = menu;
}

function createMenuButton(emoji, onClick) {
    const btn = document.createElement('button');
    btn.innerHTML = emoji;
    btn.title = getButtonTitle(emoji);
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

function getButtonTitle(emoji) {
    const titles = {
        '🎨': 'Cambiar color',
        '🖼️': 'Añadir imagen',
        '📐': 'Cambiar tamaño',
        '🗑️': 'Borrar nodo'
    };
    return titles[emoji] || '';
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

function changeNodeSize(node) {
    const sizes = [100, 120, 150, 180]; // Anchos predefinidos
    const currentIndex = sizes.indexOf(node.minWidth);
    const nextIndex = (currentIndex + 1) % sizes.length;
    
    node.minWidth = sizes[nextIndex];
    node.updateSize();
    
    console.log('📐 Tamaño cambiado a:', sizes[nextIndex] + 'px');
}

function addNodeImage(node) {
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
            node.updateImage(url, false);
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
    
    // PROBLEMA 2 SOLUCIONADO: Limpiar handles antes de borrar el nodo
    console.log('🧹 Limpiando handles del nodo a borrar:', node.id);
    node.removeResizeHandles();
    
    // Ocultar botón de edición al borrar nodo
    hideEditButton();
    
    connections = connections.filter(conn => {
        if (conn.from === node || conn.to === node) {
            if (conn.element) {
                conn.element.remove();
            }
            return false;
        }
        return true;
    });
    
    nodes = nodes.filter(n => n !== node);
    
    if (node.element) {
        node.element.remove();
    }
    
    // Limpiar selección si el nodo borrado estaba seleccionado
    if (selectedNode === node) {
        selectedNode = null;
        hideNodeMenu();
    }
    
    console.log('🗑️ Nodo eliminado con handles limpios:', node.text);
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
        nodeElement.style.boxShadow = '0 12px 40px rgba(0, 0, 0, 0.25)';
    }
}

function dragNode(e) {
    if (!selectedNode || !isDragging) return;
    
    const container = document.getElementById('canvasContainer');
    const rect = container.getBoundingClientRect();
    
    selectedNode.x = e.clientX - rect.left - selectedNode.width / 2;
    selectedNode.y = e.clientY - rect.top - selectedNode.height / 2;
    
    selectedNode.element.style.left = selectedNode.x + 'px';
    selectedNode.element.style.top = selectedNode.y + 'px';
    
    if (nodeMenu && selectedNode) {
        nodeMenu.style.left = (selectedNode.x + selectedNode.width / 2 - 80) + 'px';
        nodeMenu.style.top = (selectedNode.y - 50) + 'px';
    }
    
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
// CONEXIONES PRECISAS
// ===================================

function startConnection(fromNode) {
    isConnecting = true;
    connectionStart = fromNode;
    
    // Ocultar tooltip de conexión al iniciar una nueva conexión
    hideConnectionTooltip();
    
    // MOSTRAR INDICADOR VISUAL DE MODO CONEXIÓN
    showConnectionIndicator();
    
    console.log('🔗 Iniciando conexión desde:', fromNode.text);
}

function updateConnectionLine(e) {
    const existingLine = document.getElementById('temp-connection');
    if (existingLine) {
        existingLine.remove();
    }
    
    const fromPoint = connectionStart.getConnectionPoint({
        getCenter: () => ({ x: e.clientX, y: e.clientY })
    });
    
    const line = createConnectionLine(
        fromPoint,
        { x: e.clientX, y: e.clientY },
        'temp-connection'
    );
    
    document.getElementById('canvasContainer').appendChild(line);
}

function finishConnection(e) {
    isConnecting = false;
    
    // OCULTAR INDICADOR VISUAL DE MODO CONEXIÓN
    hideConnectionIndicator();
    
    const tempLine = document.getElementById('temp-connection');
    if (tempLine) {
        tempLine.remove();
    }
    
    const targetElement = document.elementFromPoint(e.clientX, e.clientY);
    const targetNodeElement = targetElement?.closest('.node-element');
    
    if (targetNodeElement) {
        // Se soltó sobre un nodo existente, conectar normalmente
        const toNode = nodes.find(n => n.element === targetNodeElement);
        if (toNode && toNode !== connectionStart) {
            createStickyConnection(connectionStart, toNode);
        }
    } else {
        // Se soltó en espacio vacío, crear nodo automáticamente
        const container = document.getElementById('canvasContainer');
        const rect = container.getBoundingClientRect();
        
        // Calcular posición para el nuevo nodo
        const x = e.clientX - rect.left - 60; // -60 para centrar el nodo
        const y = e.clientY - rect.top - 25;  // -25 para centrar el nodo
        
        // Crear nuevo nodo
        const newNode = createNodeDirect(x, y);
        
        // Conectar el nodo de origen con el nuevo nodo
        createStickyConnection(connectionStart, newNode);
        
        // Poner el nuevo nodo en modo edición automáticamente
        setTimeout(() => {
            if (newNode.textElement) {
                makeEditable(newNode.textElement);
            }
        }, 100);
        
        console.log('✨ Nodo creado automáticamente y conectado:', newNode.text);
    }
    
    connectionStart = null;
}

function createStickyConnection(fromNode, toNode) {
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
    
    const fromPoint = fromNode.getConnectionPoint(toNode);
    const toPoint = toNode.getConnectionPoint(fromNode);
    
    const line = createConnectionLine(fromPoint, toPoint, connection.id);
    
    document.getElementById('canvasContainer').appendChild(line);
    connection.element = line;
    
    console.log('🔗 Conexión precisa creada:', fromNode.text, '→', toNode.text);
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
    
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const curveFactor = Math.min(distance * 0.3, 100);
    
    const controlX1 = from.x + (dx > 0 ? curveFactor : -curveFactor);
    const controlY1 = from.y;
    const controlX2 = to.x + (dx > 0 ? -curveFactor : curveFactor);
    const controlY2 = to.y;
    
    const pathData = `M ${from.x} ${from.y} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${to.x} ${to.y}`;
    path.setAttribute('d', pathData);
    
    // Determinar el color basado en el nivel del nodo destino
    let targetNode = null;
    if (typeof to === 'object' && to.nodeId) {
        targetNode = nodes.find(n => n.id === to.nodeId);
    } else if (typeof to === 'object' && !to.x) {
        // Es un nodo, no coordenadas
        targetNode = to;
    }
    
    let connectionColor = CONNECTION_COLORS.default;
    if (targetNode) {
        const level = calculateNodeLevel(targetNode);
        connectionColor = getConnectionColor(level);
        console.log(`🎨 Conexión color ${connectionColor} para nodo ${targetNode.id} nivel ${level}`);
    }
    
    path.setAttribute('stroke', connectionColor);
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke-linecap', 'round');
    
    svg.appendChild(path);
    
    if (lineId) {
        svg.id = lineId;
    }
    
    return svg;
}

function updateConnections() {
    connections.forEach(conn => {
        if (conn.element) {
            conn.element.remove();
            
            const fromPoint = conn.from.getConnectionPoint(conn.to);
            const toPoint = conn.to.getConnectionPoint(conn.from);
            
            const newLine = createConnectionLine(fromPoint, toPoint, conn.id);
            document.getElementById('canvasContainer').appendChild(newLine);
            conn.element = newLine;
        }
    });
}

// ===================================
// RENDERIZADO
// ===================================

function renderNodes() {
    const container = document.getElementById('canvasContainer');
    const existingNodes = container.querySelectorAll('.node-element');
    existingNodes.forEach(node => node.remove());
    
    nodes.forEach(node => {
        if (!node.element) {
            createNodeElement(node);
        }
    });
    
    renderConnections();
}

function renderConnections() {
    const container = document.getElementById('canvasContainer');
    const existingLines = container.querySelectorAll('svg');
    existingLines.forEach(line => line.remove());
    
    connections.forEach(conn => {
        const fromPoint = conn.from.getConnectionPoint(conn.to);
        const toPoint = conn.to.getConnectionPoint(conn.from);
        
        const line = createConnectionLine(fromPoint, toPoint, conn.id);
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
    
    container.style.transition = 'box-shadow 0.5s ease';
    container.style.boxShadow = '0 0 50px rgba(76, 175, 80, 0.6)';
    
    setTimeout(() => {
        container.style.boxShadow = '';
    }, 500);
    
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

window.initMindmapEnhanced = initMindmapEnhanced;
