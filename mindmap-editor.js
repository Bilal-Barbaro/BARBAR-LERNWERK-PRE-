/**
 * ===================================
   MINDMAP EDITOR - SISTEMA PROFESIONAL
   ===================================
 * 
 * Editor de mapas mentales interactivo con funcionalidades avanzadas:
 * - Canvas infinito con cuadrícula de puntos
 * - Nodos editables con drag & drop
 * - Conexiones Bézier curvadas
 * - Atajos de teclado completos
 * - Auto-save y exportación
 */

class MindmapEditor {
    constructor() {
        this.canvas = null;
        this.nodesGroup = null;
        this.connectionsGroup = null;
        this.selectedNode = null;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.zoom = 1;
        this.pan = { x: 0, y: 0 };
        
        // Estructura de datos JSON para el árbol
        this.mindmapData = {
            id: 'root',
            text: 'Hauptthema',
            x: 0,
            y: 0,
            level: 0,
            children: []
        };
        
        // Colores pastel para ramas principales
        this.branchColors = [
            'rgba(255, 182, 193, 0.9)', // Pastel pink
            'rgba(255, 218, 185, 0.9)', // Pastel orange
            'rgba(221, 160, 221, 0.9)', // Pastel purple
            'rgba(152, 251, 152, 0.9)', // Pastel green
            'rgba(135, 206, 250, 0.9)', // Pastel blue
            'rgba(255, 255, 224, 0.9)'  // Pastel yellow
        ];
        
        this.nodeIdCounter = 1;
        this.autoSaveTimer = null;
        
        this.init();
    }
    
    /**
     * Inicialización del editor
     */
    init() {
        console.log('🧠 Inicializando Mindmap Editor...');
        
        // Obtener referencias DOM
        this.canvas = document.getElementById('mindmapCanvas');
        this.nodesGroup = document.getElementById('nodes');
        this.connectionsGroup = document.getElementById('connections');
        
        if (!this.canvas || !this.nodesGroup || !this.connectionsGroup) {
            console.error('❌ Elementos del editor no encontrados');
            return;
        }
        
        // Configurar eventos
        this.setupCanvasEvents();
        this.setupKeyboardEvents();
        this.setupMenuEvents();
        
        // Crear nodo raíz
        this.createRootNode();
        
        // Centrar vista en el nodo raíz
        this.centerView();
        
        // Iniciar auto-save
        this.startAutoSave();
        
        console.log('✅ Mindmap Editor inicializado');
    }
    
    /**
     * Crear el nodo raíz del mapa mental
     */
    createRootNode() {
        const rootNode = this.createNodeElement(this.mindmapData);
        this.nodesGroup.appendChild(rootNode);
    }
    
    /**
     * Crear elemento SVG para un nodo
     */
    createNodeElement(nodeData) {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', `mindmap-node ${nodeData.level === 0 ? 'root' : 'level-' + (nodeData.level % 5)}`);
        g.setAttribute('data-id', nodeData.id);
        g.setAttribute('transform', `translate(${nodeData.x}, ${nodeData.y})`);
        
        // Fondo del nodo
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', '-60');
        rect.setAttribute('y', '-20');
        rect.setAttribute('width', '120');
        rect.setAttribute('height', '40');
        rect.setAttribute('rx', '12');
        rect.setAttribute('ry', '12');
        g.appendChild(rect);
        
        // Texto del nodo
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('class', 'node-text');
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'middle');
        text.textContent = nodeData.text;
        g.appendChild(text);
        
        // Eventos del nodo
        this.setupNodeEvents(g, nodeData);
        
        return g;
    }
    
    /**
     * Configurar eventos para un nodo (usando Pointer Events para touch compatibility)
     */
    setupNodeEvents(nodeElement, nodeData) {
        // Pointer events para compatibilidad touch/mouse
        const handlePointerDown = (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.selectNode(nodeData.id);
            
            // Iniciar drag con pointer
            if (e.pointerType === 'mouse' || e.pointerType === 'pen' || e.pointerType === 'touch') {
                this.startDragging(e, nodeData);
            }
        };
        
        const handlePointerUp = (e) => {
            if (this.isDragging) {
                this.endDragging(e);
            }
        };
        
        // Click/Touch para seleccionar
        nodeElement.addEventListener('pointerdown', handlePointerDown);
        
        // Doble clic/tap para editar
        nodeElement.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            this.editNode(nodeData.id);
        });
        
        // Touch events específicos
        nodeElement.addEventListener('touchstart', (e) => {
            e.stopPropagation();
            this.selectNode(nodeData.id);
        }, { passive: true });
        
        // Prevenir menú contextual en touch
        nodeElement.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    /**
     * Seleccionar un nodo
     */
    selectNode(nodeId) {
        // Quitar selección anterior
        if (this.selectedNode) {
            const prevElement = document.querySelector(`[data-id="${this.selectedNode}"]`);
            if (prevElement) {
                prevElement.classList.remove('selected');
            }
        }
        
        // Seleccionar nuevo nodo
        this.selectedNode = nodeId;
        const nodeElement = document.querySelector(`[data-id="${nodeId}"]`);
        if (nodeElement) {
            nodeElement.classList.add('selected');
        }
        
        console.log(`📍 Nodo seleccionado: ${nodeId}`);
    }
    
    /**
     * Editar texto de un nodo
     */
    editNode(nodeId) {
        const nodeElement = document.querySelector(`[data-id="${nodeId}"]`);
        const textElement = nodeElement.querySelector('.node-text');
        const nodeData = this.findNode(nodeId);
        
        if (!nodeData) return;
        
        // Crear input para edición
        const input = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
        input.setAttribute('x', '-50');
        input.setAttribute('y', '-15');
        input.setAttribute('width', '100');
        input.setAttribute('height', '30');
        
        const inputField = document.createElement('input');
        inputField.type = 'text';
        inputField.className = 'node-input';
        inputField.value = nodeData.text;
        
        input.appendChild(inputField);
        nodeElement.appendChild(input);
        
        // Ocultar texto temporalmente
        textElement.style.display = 'none';
        
        // Enfocar y seleccionar texto
        inputField.focus();
        inputField.select();
        
        // Eventos para guardar/cancelar
        const saveEdit = () => {
            const newText = inputField.value.trim();
            if (newText) {
                nodeData.text = newText;
                textElement.textContent = newText;
                this.triggerAutoSave();
            }
            
            textElement.style.display = '';
            nodeElement.removeChild(input);
            nodeElement.classList.remove('editing');
        };
        
        const cancelEdit = () => {
            textElement.style.display = '';
            nodeElement.removeChild(input);
            nodeElement.classList.remove('editing');
        };
        
        inputField.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveEdit();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                cancelEdit();
            }
        });
        
        inputField.addEventListener('blur', saveEdit);
        
        nodeElement.classList.add('editing');
        console.log(`✏️ Editando nodo: ${nodeId}`);
    }
    
    /**
     * Iniciar drag & drop
     */
    startDragging(e, nodeData) {
        this.isDragging = true;
        this.draggedNode = nodeData;
        
        const rect = this.canvas.getBoundingClientRect();
        this.dragOffset = {
            x: (e.clientX - rect.left) / this.zoom - nodeData.x,
            y: (e.clientY - rect.top) / this.zoom - nodeData.y
        };
        
        this.canvas.classList.add('dragging');
    
    // Doble clic/tap para editar
    nodeElement.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        this.editNode(nodeData.id);
    });
    
    // Touch events específicos
    nodeElement.addEventListener('touchstart', (e) => {
        e.stopPropagation();
        this.selectNode(nodeData.id);
    }, { passive: true });
    
    // Prevenir menú contextual en touch
    nodeElement.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });
}

/**
 * Seleccionar un nodo
 */
selectNode(nodeId) {
    // Quitar selección anterior
    if (this.selectedNode) {
        const prevElement = document.querySelector(`[data-id="${this.selectedNode}"]`);
        if (prevElement) {
            prevElement.classList.remove('selected');
        }
    }
    
    // Seleccionar nuevo nodo
    this.selectedNode = nodeId;
    const nodeElement = document.querySelector(`[data-id="${nodeId}"]`);
    if (nodeElement) {
        nodeElement.classList.add('selected');
    }
    
    console.log(`📍 Nodo seleccionado: ${nodeId}`);
}

/**
 * Editar texto de un nodo
 */
editNode(nodeId) {
    const nodeElement = document.querySelector(`[data-id="${nodeId}"]`);
    const textElement = nodeElement.querySelector('.node-text');
    const nodeData = this.findNode(nodeId);
    
    if (!nodeData) return;
    
    // Crear input para edición
    const input = document.createElementNS('http://www.w3.org/2000/svg', 'foreignObject');
    input.setAttribute('x', '-50');
    input.setAttribute('y', '-15');
    input.setAttribute('width', '100');
    input.setAttribute('height', '30');
    
    const inputField = document.createElement('input');
    inputField.type = 'text';
    inputField.className = 'node-input';
    inputField.value = nodeData.text;
    
    input.appendChild(inputField);
    nodeElement.appendChild(input);
    
    // Ocultar texto temporalmente
    textElement.style.display = 'none';
    
    // Enfocar y seleccionar texto
    inputField.focus();
    inputField.select();
    
    // Eventos para guardar/cancelar
    const saveEdit = () => {
        const newText = inputField.value.trim();
        if (newText) {
            nodeData.text = newText;
            textElement.textContent = newText;
            this.triggerAutoSave();
        }
        
        textElement.style.display = '';
        nodeElement.removeChild(input);
        nodeElement.classList.remove('editing');
    };
    
    const cancelEdit = () => {
        textElement.style.display = '';
        nodeElement.removeChild(input);
        nodeElement.classList.remove('editing');
    };
    
    inputField.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveEdit();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelEdit();
        }
    });
    
    inputField.addEventListener('blur', saveEdit);
    
    nodeElement.classList.add('editing');
    console.log(`✏️ Editando nodo: ${nodeId}`);
}

/**
 * Iniciar drag & drop (mejorado para touch)
 */
startDragging(e, nodeData) {
    this.isDragging = true;
    this.draggedNode = nodeData;
    
    const rect = this.canvas.getBoundingClientRect();
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
    
    this.dragOffset = {
        x: (clientX - rect.left) / this.zoom - nodeData.x,
        y: (clientY - rect.top) / this.zoom - nodeData.y
    };
    
    // Cambiar cursor visual
    this.canvas.style.cursor = 'grabbing';
    document.body.style.cursor = 'grabbing';
    
    console.log(`🎯 Iniciando drag del nodo: ${nodeData.id}`);
}

/**
 * Termininar drag & drop
 */
endDragging(e) {
    if (!this.isDragging) return;
    
    this.isDragging = false;
    this.draggedNode = null;
    
    // Restaurar cursor
    this.canvas.style.cursor = 'grab';
    document.body.style.cursor = '';
    
    this.triggerAutoSave();
    console.log('🎯 Drag finalizado');
}

/**
 * Configurar eventos del canvas (Pointer Events para touch compatibility)
 */
setupCanvasEvents() {
    // Pointer move para drag
    this.canvas.addEventListener('pointermove', (e) => {
        if (this.isDragging && this.draggedNode) {
            const rect = this.canvas.getBoundingClientRect();
            const x = (e.clientX - rect.left) / this.zoom - this.dragOffset.x;
            const y = (e.clientY - rect.top) / this.zoom - this.dragOffset.y;
            
            this.moveNode(this.draggedNode.id, x, y);
        }
    });
    
    // Pointer up para terminar drag
    this.canvas.addEventListener('pointerup', (e) => {
        if (this.isDragging) {
            this.endDragging(e);
        }
    });
    
    // Pointer cancel (importante para touch)
    this.canvas.addEventListener('pointercancel', (e) => {
        if (this.isDragging) {
            this.endDragging(e);
        }
    });
    
    // Click en canvas para deseleccionar
    this.canvas.addEventListener('click', (e) => {
        if (e.target === this.canvas) {
            this.selectNode(null);
        }
    });
    
    // Prevenir scroll en touch devices
    this.canvas.addEventListener('touchmove', (e) => {
        if (this.isDragging) {
            e.preventDefault();
        }
    }, { passive: false });
}

/**
 * Mover un nodo a nuevas coordenadas
 */
moveNode(nodeId, x, y) {
    const nodeElement = document.querySelector(`[data-id="${nodeId}"]`);
    const nodeData = this.findNode(nodeId);
    
    if (nodeElement && nodeData) {
        nodeData.x = x;
        nodeData.y = y;
        nodeElement.setAttribute('transform', `translate(${x}, ${y})`);
        
        // Actualizar conexiones
        this.updateConnections();
    }
}

/**
 * Configurar atajos de teclado
 */
setupKeyboardEvents() {
    document.addEventListener('keydown', (e) => {
        // Solo procesar si estamos en el editor
        if (!this.canvas || document.activeElement.tagName === 'INPUT') return;
        
        switch (e.key) {
            case 'Tab':
                e.preventDefault();
                if (this.selectedNode) {
                    this.createChildNode(this.selectedNode);
                }
                break;
                
            case 'Enter':
                e.preventDefault();
                if (this.selectedNode) {
                    this.createSiblingNode(this.selectedNode);
                }
                break;
                
            case 'Delete':
                e.preventDefault();
                if (this.selectedNode) {
                    this.deleteNode(this.selectedNode);
                }
                break;
        }
    });
}

/**
 * Configurar eventos del menú flotante y toolbar
 */
setupMenuEvents() {
    // Toolbar mobile
    document.getElementById('addChildBtn')?.addEventListener('click', () => {
        if (this.selectedNode) {
            this.createChildNode(this.selectedNode);
        }
    });
    
    document.getElementById('addSiblingBtn')?.addEventListener('click', () => {
        if (this.selectedNode) {
            this.createSiblingNode(this.selectedNode);
        }
    });
    
    document.getElementById('editNodeBtn')?.addEventListener('click', () => {
        if (this.selectedNode) {
            this.editNode(this.selectedNode);
        }
    });
    
    document.getElementById('deleteNodeBtn')?.addEventListener('click', () => {
        if (this.selectedNode) {
            this.deleteNode(this.selectedNode);
        }
    });
    
    // Zoom in
    document.getElementById('zoomInBtn')?.addEventListener('click', () => {
        this.zoom = Math.min(this.zoom * 1.2, 3);
        this.updateTransform();
    });
    
    // Zoom out
    document.getElementById('zoomOutBtn')?.addEventListener('click', () => {
        this.zoom = Math.max(this.zoom / 1.2, 0.3);
        this.updateTransform();
    });
    
    // Exportar a PNG
    document.getElementById('exportBtn')?.addEventListener('click', () => {
        this.exportToPNG();
    });
    
    // Botón de volver
    document.getElementById('backToFokus')?.addEventListener('click', () => {
        this.exitEditor();
    });
}
                    e.preventDefault();
                    if (this.selectedNode) {
                        this.createChildNode(this.selectedNode);
                    }
                    break;
                    
                case 'Enter':
                    e.preventDefault();
                    if (this.selectedNode) {
                        this.createSiblingNode(this.selectedNode);
                    }
                    break;
                    
                case 'Delete':
                    e.preventDefault();
                    if (this.selectedNode) {
                        this.deleteNode(this.selectedNode);
                    }
                    break;
            }
        });
    }
    
    /**
     * Crear nodo hijo
     */
    createChildNode(parentId) {
        const parent = this.findNode(parentId);
        if (!parent) return;
        
        const childNode = {
            id: 'node-' + this.nodeIdCounter++,
            text: 'Neue Idee',
            x: parent.x + 150,
            y: parent.y + (parent.children.length * 50),
            level: parent.level + 1,
            parent: parentId,
            children: []
        };
        
        parent.children.push(childNode);
        
        // Crear elemento visual
        const nodeElement = this.createNodeElement(childNode);
        nodeElement.classList.add('new');
        this.nodesGroup.appendChild(nodeElement);
        
        // Crear conexión
        this.createConnection(parent, childNode);
        
        // Seleccionar nuevo nodo
        this.selectNode(childNode.id);
        
        // Editar inmediatamente
        setTimeout(() => this.editNode(childNode.id), 100);
        
        this.triggerAutoSave();
        console.log(`🌱 Nodo hijo creado: ${childNode.id}`);
    }
    
    /**
     * Crear nodo hermano
     */
    createSiblingNode(nodeId) {
        const node = this.findNode(nodeId);
        if (!node || !node.parent) return;
        
        const parent = this.findNode(node.parent);
        const siblingNode = {
            id: 'node-' + this.nodeIdCounter++,
            text: 'Neue Idee',
            x: node.x,
            y: node.y + 60,
            level: node.level,
            parent: node.parent,
            children: []
        };
        
        parent.children.push(siblingNode);
        
        // Crear elemento visual
        const nodeElement = this.createNodeElement(siblingNode);
        nodeElement.classList.add('new');
        this.nodesGroup.appendChild(nodeElement);
        
        // Crear conexión
        this.createConnection(parent, siblingNode);
        
        // Seleccionar nuevo nodo
        this.selectNode(siblingNode.id);
        
        // Editar inmediatamente
        setTimeout(() => this.editNode(siblingNode.id), 100);
        
        this.triggerAutoSave();
        console.log(`🤝 Nodo hermano creado: ${siblingNode.id}`);
    }
    
    /**
     * Eliminar un nodo y sus hijos
     */
    deleteNode(nodeId) {
        const node = this.findNode(nodeId);
        if (!node || node.level === 0) return; // No eliminar raíz
        
        // Eliminar del padre
        if (node.parent) {
            const parent = this.findNode(node.parent);
            if (parent) {
                parent.children = parent.children.filter(child => child.id !== nodeId);
            }
        }
        
        // Eliminar elemento visual y conexiones
        const nodeElement = document.querySelector(`[data-id="${nodeId}"]`);
        if (nodeElement) {
            nodeElement.remove();
        }
        
        // Eliminar conexiones relacionadas
        this.removeConnections(nodeId);
        
        // Eliminar hijos recursivamente
        this.deleteNodeChildren(nodeId);
        
        // Deseleccionar
        this.selectNode(null);
        
        this.triggerAutoSave();
        console.log(`🗑️ Nodo eliminado: ${nodeId}`);
    }
    
    /**
     * Eliminar hijos de un nodo recursivamente
     */
    deleteNodeChildren(parentId) {
        const parent = this.findNode(parentId);
        if (!parent || !parent.children) return;
        
        parent.children.forEach(child => {
            // Eliminar elemento visual
            const childElement = document.querySelector(`[data-id="${child.id}"]`);
            if (childElement) {
                childElement.remove();
            }
            
            // Eliminar conexiones
            this.removeConnections(child.id);
            
            // Recursión para hijos del hijo
            this.deleteNodeChildren(child.id);
        });
        
        parent.children = [];
    }
    
    /**
     * Crear conexión Bézier entre nodos
     */
    createConnection(parentNode, childNode) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', `mindmap-connection level-${childNode.level % 5} new`);
        path.setAttribute('data-parent', parentNode.id);
        path.setAttribute('data-child', childNode.id);
        
        this.updateConnectionPath(path, parentNode, childNode);
        this.connectionsGroup.appendChild(path);
    }
    
    /**
     * Actualizar ruta de conexión Bézier
     */
    updateConnectionPath(path, parentNode, childNode) {
        const dx = childNode.x - parentNode.x;
        const dy = childNode.y - parentNode.y;
        
        // Puntos de control para curva Bézier suave
        const controlX1 = parentNode.x + dx * 0.5;
        const controlY1 = parentNode.y;
        const controlX2 = childNode.x - dx * 0.5;
        const controlY2 = childNode.y;
        
        const pathData = `M ${parentNode.x} ${parentNode.y} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${childNode.x} ${childNode.y}`;
        path.setAttribute('d', pathData);
    }
    
    /**
     * Eliminar conexiones de un nodo
     */
    removeConnections(nodeId) {
        const connections = this.connectionsGroup.querySelectorAll(`[data-child="${nodeId}"], [data-parent="${nodeId}"]`);
        connections.forEach(conn => conn.remove());
    }
    
    /**
     * Configurar eventos del menú flotante
     */
    setupMenuEvents() {
        // Zoom in
        document.getElementById('zoomInBtn')?.addEventListener('click', () => {
            this.zoom = Math.min(this.zoom * 1.2, 3);
            this.updateTransform();
        });
        
        // Zoom out
        document.getElementById('zoomOutBtn')?.addEventListener('click', () => {
            this.zoom = Math.max(this.zoom / 1.2, 0.3);
            this.updateTransform();
        });
        
        // Exportar a PNG
        document.getElementById('exportBtn')?.addEventListener('click', () => {
            this.exportToPNG();
        });
        
        // Botón de volver
        document.getElementById('backToFokus')?.addEventListener('click', () => {
            this.exitEditor();
        });
    }
    
    /**
     * Salir del editor
     */
    exitEditor() {
        console.log('👋 Saliendo del editor...');
        
        // Ocultar editor y mostrar vista original
        document.getElementById('mindmap-editor').style.display = 'none';
        document.getElementById('focus').style.display = 'block';
        
        // Limpiar estado
        this.selectedNode = null;
        this.isDragging = false;
    }
    
    /**
     * Encontrar nodo por ID
     */
    findNode(nodeId, node = this.mindmapData) {
        if (node.id === nodeId) return node;
        
        for (const child of node.children || []) {
            const found = this.findNode(nodeId, child);
            if (found) return found;
        }
        
        return null;
    }
    
    /**
     * Iniciar auto-save
     */
    startAutoSave() {
        this.autoSaveTimer = setInterval(() => {
            this.saveToLocalStorage();
        }, 5000); // Guardar cada 5 segundos
    }
    
    /**
     * Disparar auto-save manual
     */
    triggerAutoSave() {
        clearTimeout(this.autoSaveTimer);
        this.autoSaveTimer = setTimeout(() => {
            this.saveToLocalStorage();
        }, 1000);
    }
    
    /**
     * Guardar en localStorage
     */
    saveToLocalStorage() {
        try {
            localStorage.setItem('mindmap-data', JSON.stringify(this.mindmapData));
            console.log('💾 Auto-save completado');
        } catch (error) {
            console.error('❌ Error al guardar:', error);
        }
    }
    
    /**
     * Cargar desde localStorage
     */
    loadFromLocalStorage() {
        try {
            const saved = localStorage.getItem('mindmap-data');
            if (saved) {
                this.mindmapData = JSON.parse(saved);
                console.log('📂 Datos cargados desde localStorage');
                return true;
            }
        } catch (error) {
            console.error('❌ Error al cargar:', error);
        }
        return false;
    }
}

// ===================================
// INTEGRACIÓN CON EL SISTEMA PRINCIPAL
// ===================================

// Variable global para la instancia del editor
let mindmapEditor = null;

// Función para iniciar el editor
function startMindmapEditor() {
    console.log('🚀 Iniciando Mindmap Editor...');
    
    // Ocultar vista de modos y mostrar editor
    document.getElementById('focus').style.display = 'none';
    document.getElementById('mindmap-editor').style.display = 'block';
    
    // Crear instancia del editor
    if (!mindmapEditor) {
        mindmapEditor = new MindmapEditor();
    } else {
        // Reiniciar si ya existe
        mindmapEditor.init();
    }
}

// Exportar para uso global
window.startMindmapEditor = startMindmapEditor;
