// ===================================
// SISTEMA DE GUARDADO MINDMAP - DESDE CERO
// ===================================

class MindmapSaver {
    constructor() {
        this.db = window.barbarDB;
        this.init();
    }

    init() {
        console.log('💾 MindmapSaver inicializado con base de datos LocalStorage');
        this.setupSaveButton();
    }

    setupSaveButton() {
        // Esperar a que el DOM esté listo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupButton());
        } else {
            this.setupButton();
        }
    }

    setupButton() {
        const saveBtn = document.getElementById('saveMindmapBtn');
        
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveMindmap());
            console.log('✅ Botón de guardar configurado');
        } else {
            // Si no existe, esperar y reintentar
            setTimeout(() => this.setupButton(), 1000);
        }
    }

    async saveMindmap() {
        const saveBtn = document.getElementById('saveMindmapBtn');
        
        try {
            console.log('💾 Iniciando guardado de mindmap...');
            
            // 1. Animación de guardando
            this.setButtonState(saveBtn, 'saving');
            
            // 2. Obtener datos del mindmap
            const mindmapData = this.collectMindmapData();
            console.log('📊 Datos del mindmap:', mindmapData);
            
            // 3. Verificar si ya existe
            const existingProject = this.findExistingProject(mindmapData.title);
            
            // 4. Guardar o actualizar
            let savedProject;
            if (existingProject) {
                savedProject = await this.updateProject(existingProject.id, mindmapData);
                this.showNotification('Mindmap actualizado correctamente', 'success');
            } else {
                savedProject = await this.createProject(mindmapData);
                this.showNotification('Mindmap guardado correctamente', 'success');
            }
            
            // 5. Actualizar UI
            this.setButtonState(saveBtn, 'success');
            this.updateUI(savedProject);
            
            console.log('✅ Mindmap guardado exitosamente:', savedProject.title);
            
        } catch (error) {
            console.error('❌ Error guardando mindmap:', error);
            this.setButtonState(saveBtn, 'error');
            this.showNotification(`Error: ${error.message}`, 'error');
        }
    }

    collectMindmapData() {
        // Obtener título
        const titleElement = document.getElementById('mapTitle');
        const title = titleElement ? titleElement.textContent.trim() : 'Mindmap Sin Título';
        
        // Obtener estado del selector
        const statusElement = document.getElementById('mapStatus');
        const status = statusElement ? statusElement.value : 'in-progress';
        
        // Traducir estado a español
        const statusText = status === 'completed' ? 'Terminado' : 'En progreso';
        
        // Obtener nodos (método robusto)
        const nodes = this.collectNodes();
        
        // Obtener conexiones
        const connections = this.collectConnections();
        
        // Datos completos del proyecto
        return {
            title: title,
            description: `Mindmap ${statusText.toLowerCase()} con ${nodes.length} nodo${nodes.length !== 1 ? 's' : ''}`,
            type: 'mindmap',
            status: status,
            statusText: statusText,
            nodeCount: nodes.length,
            connectionCount: connections.length,
            createdAt: new Date().toISOString(),
            mindmapData: {
                title: title,
                status: status,
                statusText: statusText,
                nodes: nodes,
                connections: connections,
                canvasSize: this.getCanvasSize(),
                savedAt: new Date().toISOString()
            }
        };
    }

    collectNodes() {
        let nodes = [];
        
        // Método 1: Variables globales (si existen)
        if (typeof window.nodes !== 'undefined' && Array.isArray(window.nodes)) {
            nodes = window.nodes.map(node => ({
                id: node.id,
                text: node.text,
                x: node.x,
                y: node.y,
                width: node.width || 120,
                height: node.height || 50,
                color: node.color || '#4A90E2'
            }));
            console.log('✅ Nodos desde variables globales:', nodes.length);
            return nodes;
        }
        
        // Método 2: DOM elements
        const nodeElements = document.querySelectorAll('.node-element');
        if (nodeElements.length > 0) {
            const container = document.getElementById('canvasContainer');
            const containerRect = container.getBoundingClientRect();
            
            nodes = Array.from(nodeElements).map(el => {
                const textEl = el.querySelector('.node-text');
                const rect = el.getBoundingClientRect();
                
                return {
                    id: el.id,
                    text: textEl ? textEl.textContent.trim() : '',
                    x: Math.round(rect.left - containerRect.left),
                    y: Math.round(rect.top - containerRect.top),
                    width: Math.round(rect.width),
                    height: Math.round(rect.height)
                };
            });
            console.log('✅ Nodos desde DOM:', nodes.length);
            return nodes;
        }
        
        // Método 3: Crear nodo básico
        console.log('⚠️ No se encontraron nodos, creando nodo básico');
        nodes = [{
            id: 'main_' + Date.now(),
            text: 'Idea Principal',
            x: 400,
            y: 300,
            width: 120,
            height: 50,
            color: '#4A90E2'
        }];
        
        return nodes;
    }

    collectConnections() {
        let connections = [];
        
        // Método 1: Variables globales
        if (typeof window.connections !== 'undefined' && Array.isArray(window.connections)) {
            connections = window.connections.map(conn => ({
                from: conn.from,
                to: conn.to,
                color: conn.color || '#4A90E2'
            }));
            console.log('✅ Conexiones desde variables globales:', connections.length);
            return connections;
        }
        
        // Método 2: SVG elements
        const svgLines = document.querySelectorAll('#mindmapCanvas line');
        if (svgLines.length > 0) {
            connections = Array.from(svgLines).map(line => ({
                from: line.getAttribute('data-from'),
                to: line.getAttribute('data-to'),
                color: line.getAttribute('stroke') || '#4A90E2'
            })).filter(conn => conn.from && conn.to);
            console.log('✅ Conexiones desde SVG:', connections.length);
            return connections;
        }
        
        console.log('ℹ️ No se encontraron conexiones');
        return connections;
    }

    getCanvasSize() {
        const canvas = document.getElementById('canvasContainer');
        if (canvas) {
            return {
                width: canvas.offsetWidth,
                height: canvas.offsetHeight
            };
        }
        return { width: 800, height: 600 };
    }

    generateDescription(nodeCount, connectionCount) {
        let description = `Mindmap con ${nodeCount} nodo${nodeCount !== 1 ? 's' : ''}`;
        
        if (connectionCount > 0) {
            description += ` y ${connectionCount} conexión${connectionCount !== 1 ? 'es' : ''}`;
        }
        
        description += `. Creado el ${new Date().toLocaleDateString('es-ES')}`;
        
        return description;
    }

    findExistingProject(title) {
        const projects = this.db.getAllProjects();
        return projects.find(p => p.type === 'mindmap' && p.title === title);
    }

    async createProject(mindmapData) {
        return this.db.addProject(mindmapData);
    }

    async updateProject(projectId, mindmapData) {
        return this.db.updateProject(projectId, mindmapData);
    }

    setButtonState(button, state) {
        button.className = 'save-mindmap-btn';
        
        switch (state) {
            case 'saving':
                button.classList.add('saving');
                button.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2v4m0 12v4M8 8l4-4 4 4M8 16l4 4 4-4"></path>
                    </svg>
                    <span>Guardando...</span>
                `;
                break;
                
            case 'success':
                button.classList.add('saved');
                button.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <span>Guardado</span>
                `;
                
                // Restaurar después de 2 segundos
                setTimeout(() => {
                    this.resetButton(button);
                }, 2000);
                break;
                
            case 'error':
                button.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <span>Error</span>
                `;
                
                // Restaurar después de 3 segundos
                setTimeout(() => {
                    this.resetButton(button);
                }, 3000);
                break;
        }
    }

    resetButton(button) {
        button.className = 'save-mindmap-btn';
        button.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                <polyline points="7 3 7 8 15 8"></polyline>
            </svg>
            <span>Guardar</span>
        `;
    }

    updateUI(savedProject) {
        // Actualizar ProjectManager si existe
        if (window.projectManager) {
            window.projectManager.projects = this.db.getAllProjects();
            window.projectManager.renderProjects();
            console.log('🔄 UI actualizada');
        }
    }

    showNotification(message, type = 'info') {
        // Crear notificación
        const notification = document.createElement('div');
        notification.className = `mindmap-notification ${type}`;
        notification.textContent = message;
        
        // Estilos
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-weight: 600;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            animation: slideInRight 0.3s ease-out;
            max-width: 300px;
        `;

        document.body.appendChild(notification);

        // Remover después de 3 segundos
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// ===================================
// INICIALIZACIÓN
// ===================================

// Esperar a que la base de datos esté lista
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.barbarDB) {
            window.mindmapSaver = new MindmapSaver();
            console.log('🎯 Sistema de guardado de mindmap listo');
        } else {
            console.error('❌ Base de datos no disponible');
        }
    }, 1000);
});

// También inicializar cuando se navega a mindmap
const originalRenderSection = window.renderSection;
if (typeof originalRenderSection === 'function') {
    window.renderSection = function(sectionId) {
        originalRenderSection.call(this, sectionId);
        
        if (sectionId === 'mindmap') {
            setTimeout(() => {
                if (!window.mindmapSaver && window.barbarDB) {
                    window.mindmapSaver = new MindmapSaver();
                }
            }, 500);
        }
    };
}

// Añadir animaciones CSS si no existen
if (!document.querySelector('#mindmap-saver-styles')) {
    const style = document.createElement('style');
    style.id = 'mindmap-saver-styles';
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}
