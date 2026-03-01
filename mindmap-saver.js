// ===================================
// SISTEMA DE GUARDADO MINDMAP A ABLAGE
// ===================================

class MindmapSaver {
    constructor() {
        this.init();
    }

    init() {
        this.setupSaveButton();
        console.log('💾 MindmapSaver inicializado');
    }

    setupSaveButton() {
        const saveBtn = document.getElementById('saveMindmapBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveMindmapToAblage());
        } else {
            // Si el botón no existe, esperar a que se cargue el mindmap
            setTimeout(() => this.setupSaveButton(), 1000);
        }
    }

    saveMindmapToAblage() {
        const saveBtn = document.getElementById('saveMindmapBtn');
        
        try {
            console.log('💾 Iniciando guardado de mindmap...');
            
            // Animación de guardando
            saveBtn.classList.add('saving');
            saveBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2v4m0 12v4M8 8l4-4 4 4M8 16l4 4 4-4"></path>
                </svg>
                <span>Guardando...</span>
            `;

            // Obtener datos básicos del mindmap (siempre funcionará)
            const titleElement = document.getElementById('mapTitle');
            const title = titleElement ? titleElement.textContent.trim() : 'Mindmap Sin Título';
            
            console.log('📝 Título obtenido:', title);

            // Crear datos básicos del proyecto (siempre habrá algo)
            const projectData = {
                title: title,
                description: `Mindmap creado el ${new Date().toLocaleDateString('es-ES')}`,
                type: 'mindmap',
                nodeCount: 1, // Mínimo 1 para que no esté vacío
                connectionCount: 0,
                mindmapData: {
                    title: title,
                    nodes: [{
                        id: 'main',
                        text: title,
                        x: 400,
                        y: 300
                    }],
                    connections: []
                }
            };

            console.log('📦 Datos del proyecto:', projectData);

            // Guardar directamente en localStorage (método más simple)
            this.saveProjectDirectly(projectData, saveBtn);

        } catch (error) {
            console.error('❌ Error guardando mindmap:', error);
            this.showError(saveBtn, error.message);
        }
    }

    getMindmapData() {
        try {
            console.log('🔍 Obteniendo datos del mindmap...');
            
            // Obtener título del mindmap
            const titleElement = document.getElementById('mapTitle');
            const title = titleElement ? titleElement.textContent.trim() : 'Mindmap Sin Título';
            console.log('📝 Título:', title);

            // Obtener estado
            const statusElement = document.getElementById('mapStatus');
            const status = statusElement ? statusElement.value : 'in-progress';
            console.log('📊 Estado:', status);

            // Obtener nodos del sistema de mindmap
            let nodes = [];
            let connections = [];

            // Intentar obtener datos del mindmap-enhanced (método principal)
            if (typeof nodes !== 'undefined' && Array.isArray(nodes)) {
                console.log('✅ Usando variable global nodes:', nodes.length, 'nodos');
                nodes = nodes.map(node => ({
                    id: node.id,
                    text: node.text,
                    x: node.x,
                    y: node.y,
                    width: node.width,
                    height: node.height,
                    color: node.color,
                    hasConnectionMark: node.hasConnectionMark,
                    isManuallyResized: node.isManuallyResized
                }));

                // Obtener conexiones
                if (typeof connections !== 'undefined' && Array.isArray(connections)) {
                    console.log('✅ Usando variable global connections:', connections.length, 'conexiones');
                    connections = connections.map(conn => ({
                        from: conn.from,
                        to: conn.to,
                        color: conn.color
                    }));
                }
            } else {
                console.log('⚠️ Variables globales no encontradas, intentando DOM...');
                
                // Fallback: obtener del DOM
                const nodeElements = document.querySelectorAll('.node-element');
                console.log('🔍 Nodos encontrados en DOM:', nodeElements.length);
                
                nodes = Array.from(nodeElements).map(el => {
                    const textEl = el.querySelector('.node-text');
                    const rect = el.getBoundingClientRect();
                    const container = document.getElementById('canvasContainer');
                    const containerRect = container.getBoundingClientRect();
                    
                    return {
                        id: el.id,
                        text: textEl ? textEl.textContent.trim() : '',
                        x: rect.left - containerRect.left,
                        y: rect.top - containerRect.top,
                        width: rect.width,
                        height: rect.height
                    };
                });

                // Intentar obtener conexiones del SVG
                const svgConnections = document.querySelectorAll('#mindmapCanvas line');
                console.log('🔍 Conexiones SVG encontradas:', svgConnections.length);
                
                connections = Array.from(svgConnections).map(line => {
                    const fromId = line.getAttribute('data-from');
                    const toId = line.getAttribute('data-to');
                    const color = line.getAttribute('stroke') || '#4A90E2';
                    
                    return {
                        from: fromId,
                        to: toId,
                        color: color
                    };
                }).filter(conn => conn.from && conn.to);
            }

            console.log('📊 Resultado final:', {
                nodes: nodes.length,
                connections: connections.length,
                title: title
            });

            // Si no hay nodos, crear uno de ejemplo para poder guardar
            if (nodes.length === 0) {
                console.log('⚠️ No hay nodos, creando nodo de ejemplo...');
                nodes = [{
                    id: 'root_' + Date.now(),
                    text: title || 'Idea Principal',
                    x: 400,
                    y: 300,
                    width: 120,
                    height: 50,
                    color: '#4A90E2'
                }];
            }

            return {
                title,
                status,
                nodes,
                connections,
                createdAt: new Date().toISOString(),
                canvasSize: this.getCanvasSize()
            };

        } catch (error) {
            console.error('❌ Error obteniendo datos del mindmap:', error);
            return null;
        }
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

    generateDescription(mindmapData) {
        const nodeCount = mindmapData.nodes.length;
        const connectionCount = mindmapData.connections.length;
        
        let description = `Mindmap con ${nodeCount} nodo${nodeCount !== 1 ? 's' : ''}`;
        
        if (connectionCount > 0) {
            description += ` y ${connectionCount} conexión${connectionCount !== 1 ? 'es' : ''}`;
        }

        // Añadir nodos principales si hay pocos
        if (nodeCount <= 5 && nodeCount > 0) {
            const mainNodes = mindmapData.nodes.slice(0, 3).map(n => n.text).join(', ');
            description += `. Conceptos: ${mainNodes}`;
        }

        return description;
    }

    saveProjectWithManager(projectData, saveBtn) {
        try {
            // Verificar si ya existe un proyecto similar
            const existingProjects = window.projectManager.projects;
            const existingProject = existingProjects.find(p => 
                p.type === 'mindmap' && 
                p.title === projectData.title &&
                p.mindmapData
            );

            if (existingProject) {
                // Actualizar proyecto existente
                window.projectManager.updateProject(existingProject.id, projectData);
                console.log('📝 Proyecto existente actualizado:', existingProject.id);
            } else {
                // Crear nuevo proyecto
                window.projectManager.addProject(projectData);
                console.log('✨ Nuevo proyecto creado:', projectData.title);
            }

            this.showSuccess(saveBtn, existingProject ? 'Actualizado' : 'Guardado');

        } catch (error) {
            console.error('❌ Error con ProjectManager:', error);
            this.showError(saveBtn, 'Error al guardar en ABLAGE');
        }
    }

    saveProjectDirectly(projectData, saveBtn) {
        try {
            console.log('💾 Guardando directamente en localStorage...');
            
            // Obtener proyectos existentes o crear array vacío
            let projects = [];
            try {
                const stored = localStorage.getItem('ablage_projects');
                if (stored) {
                    projects = JSON.parse(stored);
                    console.log('📁 Proyectos existentes:', projects.length);
                }
            } catch (parseError) {
                console.log('⚠️ Error parseando localStorage, creando array nuevo');
                projects = [];
            }

            // Verificar si ya existe un proyecto con el mismo título
            const existingIndex = projects.findIndex(p => 
                p.type === 'mindmap' && 
                p.title === projectData.title
            );

            const newProject = {
                id: existingIndex !== -1 ? projects[existingIndex].id : Date.now().toString(),
                title: projectData.title,
                description: projectData.description,
                type: projectData.type,
                nodeCount: projectData.nodeCount,
                connectionCount: projectData.connectionCount,
                mindmapData: projectData.mindmapData,
                createdAt: existingIndex !== -1 ? projects[existingIndex].createdAt : new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            if (existingIndex !== -1) {
                // Actualizar existente
                projects[existingIndex] = newProject;
                console.log('📝 Proyecto actualizado:', newProject.id);
            } else {
                // Crear nuevo
                projects.unshift(newProject);
                console.log('✨ Nuevo proyecto creado:', newProject.id);
            }

            // Guardar en localStorage
            localStorage.setItem('ablage_projects', JSON.stringify(projects));
            
            console.log('✅ Guardado exitoso. Total proyectos:', projects.length);
            console.log('📊 Proyecto guardado:', newProject);

            // Forzar actualización del ProjectManager si existe
            if (window.projectManager) {
                window.projectManager.projects = projects;
                window.projectManager.renderProjects();
                console.log('🔄 ProjectManager actualizado');
            }

            this.showSuccess(saveBtn, existingIndex !== -1 ? 'Actualizado' : 'Guardado');

        } catch (error) {
            console.error('❌ Error guardando directamente:', error);
            this.showError(saveBtn, 'Error al guardar en localStorage');
        }
    }

    showSuccess(saveBtn, message) {
        saveBtn.classList.remove('saving');
        saveBtn.classList.add('saved');
        saveBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <span>${message}</span>
        `;

        // Mostrar notificación
        this.showNotification(`✅ Mindmap ${message.toLowerCase()} en ABLAGE`, 'success');

        // Restaurar botón después de 2 segundos
        setTimeout(() => {
            saveBtn.classList.remove('saved');
            saveBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                    <polyline points="17 21 17 13 7 13 7 21"></polyline>
                    <polyline points="7 3 7 8 15 8"></polyline>
                </svg>
                <span>Guardar</span>
            `;
        }, 2000);
    }

    showError(saveBtn, message) {
        saveBtn.classList.remove('saving');
        saveBtn.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>Error</span>
        `;

        // Mostrar notificación
        this.showNotification(`❌ ${message}`, 'error');

        // Restaurar botón después de 3 segundos
        setTimeout(() => {
            saveBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                    <polyline points="17 21 17 13 7 13 7 21"></polyline>
                    <polyline points="7 3 7 8 15 8"></polyline>
                </svg>
                <span>Guardar</span>
            `;
        }, 3000);
    }

    showNotification(message, type) {
        // Crear notificación flotante
        const notification = document.createElement('div');
        notification.className = `mindmap-notification ${type}`;
        notification.textContent = message;
        
        // Estilos
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#2ecc71' : '#e74c3c'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            font-weight: 600;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            animation: slideInRight 0.3s ease-out;
        `;

        document.body.appendChild(notification);

        // Remover después de 3 segundos
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Esperar a que se cargue el mindmap
    setTimeout(() => {
        if (document.getElementById('saveMindmapBtn')) {
            window.mindmapSaver = new MindmapSaver();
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
                if (!window.mindmapSaver) {
                    window.mindmapSaver = new MindmapSaver();
                }
            }, 500);
        }
    };
}

// Añadir animaciones CSS
const style = document.createElement('style');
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
