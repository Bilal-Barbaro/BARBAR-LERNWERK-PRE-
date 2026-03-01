// ===================================
// SISTEMA ABLAGE - DESDE CERO CON BASE DE DATOS
// ===================================

class AblageManager {
    constructor() {
        this.db = window.barbarDB;
        this.currentSort = 'updatedAt';
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        console.log('📁 AblageManager inicializado');
        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        // Botón de añadir proyecto
        const addBtn = document.getElementById('addProjectBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.showAddProjectDialog());
        }

        // Botones de ordenamiento
        const sortByNameBtn = document.getElementById('sortByNameBtn');
        const sortByDateBtn = document.getElementById('sortByDateBtn');
        
        if (sortByNameBtn) {
            sortByNameBtn.addEventListener('click', () => this.sortProjects('title'));
        }
        
        if (sortByDateBtn) {
            sortByDateBtn.addEventListener('click', () => this.sortProjects('updatedAt'));
        }

        // Filtros (si los añadimos después)
        this.setupFilters();
    }

    setupFilters() {
        // Podemos añadir filtros por tipo más tarde
        const filterAll = document.getElementById('filterAll');
        const filterMindmaps = document.getElementById('filterMindmaps');
        const filterFlashcards = document.getElementById('filterFlashcards');
        
        if (filterAll) filterAll.addEventListener('click', () => this.filterProjects('all'));
        if (filterMindmaps) filterMindmaps.addEventListener('click', () => this.filterProjects('mindmap'));
        if (filterFlashcards) filterFlashcards.addEventListener('click', () => this.filterProjects('flashcard'));
    }

    render() {
        const projectsList = document.getElementById('projectsList');
        const emptyState = document.getElementById('emptyProjects');
        
        if (!projectsList) return;

        // Obtener proyectos
        let projects = this.getProjectsForDisplay();
        
        if (projects.length === 0) {
            projectsList.style.display = 'none';
            emptyState.style.display = 'flex';
        } else {
            projectsList.style.display = 'grid';
            emptyState.style.display = 'none';
            
            // Renderizar proyectos
            projectsList.innerHTML = projects.map(project => this.createProjectCard(project)).join('');
            
            // Añadir animación
            this.animateCards();
        }
        
        console.log('📊 Renderizados', projects.length, 'proyectos');
    }

    getProjectsForDisplay() {
        let projects = this.db.getAllProjects();
        
        // Aplicar filtro
        if (this.currentFilter !== 'all') {
            projects = projects.filter(p => p.type === this.currentFilter);
        }
        
        // Aplicar ordenamiento
        projects = this.sortProjectsArray(projects, this.currentSort);
        
        return projects;
    }

    sortProjectsArray(projects, sortBy) {
        this.currentSort = sortBy;
        
        return [...projects].sort((a, b) => {
            switch (sortBy) {
                case 'title':
                    return a.title.localeCompare(b.title, 'es', { sensitivity: 'base' });
                case 'createdAt':
                    return new Date(b.createdAt) - new Date(a.createdAt);
                case 'updatedAt':
                default:
                    return new Date(b.updatedAt) - new Date(a.updatedAt);
            }
        });
    }

    filterProjects(filter) {
        this.currentFilter = filter;
        this.render();
        console.log('🔍 Filtrado por:', filter);
    }

    sortProjects(sortBy) {
        this.currentSort = sortBy;
        this.render();
        console.log('📊 Ordenado por:', sortBy);
    }

    createProjectCard(project) {
        const createdDate = new Date(project.createdAt);
        const updatedDate = new Date(project.updatedAt);
        const typeLabel = this.getTypeLabel(project.type);
        const typeClass = project.type || 'other';
        
        // Estado del proyecto
        const statusText = project.statusText || (project.status === 'completed' ? 'Terminado' : 'En progreso');
        const statusClass = project.status === 'completed' ? 'completed' : 'in-progress';
        
        return `
            <div class="project-card" data-project-id="${project.id}">
                <div class="project-card-header">
                    <h3 class="project-title">${this.escapeHtml(project.title)}</h3>
                    <div class="project-meta">
                        <span class="project-status ${statusClass}">${statusText}</span>
                        <span class="project-date" title="Creado: ${createdDate.toLocaleString('es-ES')}">
                            ${this.formatDate(createdDate)}
                        </span>
                    </div>
                </div>
                
                ${project.type ? `<div class="project-type ${typeClass}">${typeLabel}</div>` : ''}
                
                ${project.description ? `<p class="project-description">${this.escapeHtml(project.description)}</p>` : ''}
                
                <div class="project-stats">
                    <span class="stat-item">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 12"></polyline>
                        </svg>
                        ${project.nodeCount || 0} nodos
                    </span>
                    ${project.connectionCount > 0 ? `
                        <span class="stat-item">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M16 8l2 2m0 0l2 2m-2-2l-2-2m2 2l2 2M3 12l6.5 6.5L13 14"></path>
                            </svg>
                            ${project.connectionCount} conexiones
                        </span>
                    ` : ''}
                </div>
                
                <div class="project-actions">
                    <button class="project-action-btn edit" onclick="ablageManager.editProject('${project.id}')" title="Editar">
                        ✏️ Editar
                    </button>
                    <button class="project-action-btn view" onclick="ablageManager.viewProject('${project.id}')" title="Ver">
                        👁️ Ver
                    </button>
                    <button class="project-action-btn delete" onclick="ablageManager.deleteProject('${project.id}')" title="Eliminar">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `;
    }

    getTypeLabel(type) {
        const labels = {
            'mindmap': 'Mindmap',
            'flashcard': 'Flashcards',
            'other': 'Otro'
        };
        return labels[type] || 'Otro';
    }

    formatDate(date) {
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            return 'Hoy';
        } else if (days === 1) {
            return 'Ayer';
        } else if (days < 7) {
            return `Hace ${days} días`;
        } else if (days < 30) {
            const weeks = Math.floor(days / 7);
            return `Hace ${weeks} semana${weeks !== 1 ? 's' : ''}`;
        } else {
            return date.toLocaleDateString('es-ES', { 
                day: 'numeric', 
                month: 'short', 
                year: 'numeric' 
            });
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    animateCards() {
        const cards = document.querySelectorAll('.project-card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                card.style.transition = 'all 0.3s ease-out';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    // ===================================
    // ACCIONES DE PROYECTOS
    // ===================================

    showAddProjectDialog() {
        const dialog = this.createDialog('add');
        document.body.appendChild(dialog);
        
        // Enfocar primer input
        setTimeout(() => {
            dialog.querySelector('#projectTitle')?.focus();
        }, 100);
    }

    editProject(projectId) {
        try {
            const project = this.db.getProject(projectId);
            const dialog = this.createDialog('edit', project);
            document.body.appendChild(dialog);
            
            setTimeout(() => {
                dialog.querySelector('#editProjectTitle')?.focus();
            }, 100);
        } catch (error) {
            this.showNotification('Error al editar proyecto', 'error');
        }
    }

    viewProject(projectId) {
        try {
            const project = this.db.getProject(projectId);
            
            if (project.type === 'mindmap') {
                // Navegar al mindmap
                window.renderSection('mindmap');
                
                // Cargar datos del mindmap si existen
                if (project.mindmapData) {
                    this.loadMindmapData(project.mindmapData);
                }
            } else {
                this.showNotification(`Proyecto ${project.type} no tiene visualizador`, 'info');
            }
        } catch (error) {
            this.showNotification('Error al ver proyecto', 'error');
        }
    }

    loadMindmapData(mindmapData) {
        // Aquí podríamos cargar los datos del mindmap guardados
        // Por ahora, solo mostramos el título
        const titleElement = document.getElementById('mapTitle');
        if (titleElement && mindmapData.title) {
            titleElement.textContent = mindmapData.title;
        }
        
        console.log('📥 Datos del mindmap cargados:', mindmapData);
    }

    deleteProject(projectId) {
        if (confirm('¿Estás seguro de que quieres eliminar este proyecto?')) {
            try {
                const deletedProject = this.db.deleteProject(projectId);
                this.render();
                this.showNotification(`Proyecto "${deletedProject.title}" eliminado`, 'success');
            } catch (error) {
                this.showNotification('Error al eliminar proyecto', 'error');
            }
        }
    }

    handleAddProject() {
        const title = document.getElementById('projectTitle')?.value.trim();
        const description = document.getElementById('projectDescription')?.value.trim();
        const type = document.getElementById('projectType')?.value;
        const status = document.getElementById('projectStatus')?.value || 'in-progress';

        if (!title) {
            this.showNotification('El título es obligatorio', 'error');
            return;
        }

        try {
            const statusText = status === 'completed' ? 'Terminado' : 'En progreso';
            
            const project = this.db.addProject({
                title: title,
                description: description || `Mindmap ${statusText.toLowerCase()}`,
                type: type,
                status: status,
                statusText: statusText,
                nodeCount: 0,
                connectionCount: 0
            });
            
            this.render();
            this.closeDialog();
            this.showNotification(`Proyecto "${title}" creado`, 'success');
            
        } catch (error) {
            this.showNotification('Error al crear proyecto', 'error');
        }
    }

    handleEditProject(projectId) {
        const title = document.getElementById('editProjectTitle')?.value.trim();
        const description = document.getElementById('editProjectDescription')?.value.trim();
        const type = document.getElementById('editProjectType')?.value;
        const status = document.getElementById('editProjectStatus')?.value;

        if (!title) {
            this.showNotification('El título es obligatorio', 'error');
            return;
        }

        try {
            const statusText = status === 'completed' ? 'Terminado' : 'En progreso';
            
            const updatedProject = this.db.updateProject(projectId, {
                title: title,
                description: description || `Mindmap ${statusText.toLowerCase()}`,
                type: type,
                status: status,
                statusText: statusText
            });
            
            this.render();
            this.closeDialog();
            this.showNotification(`Proyecto "${title}" actualizado`, 'success');
            
        } catch (error) {
            this.showNotification('Error al actualizar proyecto', 'error');
        }
    }

    closeDialog() {
        const dialog = document.querySelector('.project-dialog-overlay');
        if (dialog) {
            dialog.remove();
        }
    }

    // ===================================
    // DIÁLOGOS
    // ===================================

    createDialog(mode, project = null) {
        const isEdit = mode === 'edit';
        const title = isEdit ? 'Editar Proyecto' : 'Nuevo Proyecto';
        const projectId = isEdit ? project.id : '';
        const projectTitle = isEdit ? project.title : '';
        const projectDescription = isEdit ? project.description : '';
        const projectType = isEdit ? project.type : 'mindmap';
        const projectStatus = isEdit ? (project.status || 'in-progress') : 'in-progress';

        const dialog = document.createElement('div');
        dialog.className = 'project-dialog-overlay';
        dialog.innerHTML = `
            <div class="project-dialog">
                <div class="dialog-header">
                    <h3>${title}</h3>
                    <button class="dialog-close" onclick="ablageManager.closeDialog()">✕</button>
                </div>
                <div class="dialog-content">
                    <div class="form-group">
                        <label for="${isEdit ? 'editProjectTitle' : 'projectTitle'}">Título del Proyecto</label>
                        <input type="text" id="${isEdit ? 'editProjectTitle' : 'projectTitle'}" 
                               value="${this.escapeHtml(projectTitle)}" 
                               placeholder="Mi Proyecto" maxlength="50">
                    </div>
                    <div class="form-group">
                        <label for="${isEdit ? 'editProjectDescription' : 'projectDescription'}">Descripción</label>
                        <textarea id="${isEdit ? 'editProjectDescription' : 'projectDescription'}" 
                                  rows="3" maxlength="200" 
                                  placeholder="Descripción del proyecto...">${this.escapeHtml(projectDescription)}</textarea>
                    </div>
                    <div class="form-group">
                        <label for="${isEdit ? 'editProjectType' : 'projectType'}">Tipo</label>
                        <select id="${isEdit ? 'editProjectType' : 'projectType'}">
                            <option value="mindmap" ${projectType === 'mindmap' ? 'selected' : ''}>Mindmap</option>
                            <option value="flashcard" ${projectType === 'flashcard' ? 'selected' : ''}>Flashcards</option>
                            <option value="other" ${projectType === 'other' ? 'selected' : ''}>Otro</option>
                        </select>
                    </div>
                    ${projectType === 'mindmap' ? `
                        <div class="form-group">
                            <label for="${isEdit ? 'editProjectStatus' : 'projectStatus'}">Estado</label>
                            <select id="${isEdit ? 'editProjectStatus' : 'projectStatus'}">
                                <option value="in-progress" ${projectStatus === 'in-progress' ? 'selected' : ''}>En progreso</option>
                                <option value="completed" ${projectStatus === 'completed' ? 'selected' : ''}>Terminado</option>
                            </select>
                        </div>
                    ` : ''}
                </div>
                <div class="dialog-actions">
                    <button class="dialog-btn cancel" onclick="ablageManager.closeDialog()">Cancelar</button>
                    <button class="dialog-btn primary" onclick="ablageManager.handle${isEdit ? 'Edit' : 'Add'}Project('${projectId}')">
                        ${isEdit ? 'Guardar Cambios' : 'Crear Proyecto'}
                    </button>
                </div>
            </div>
        `;

        return dialog;
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `ablage-notification ${type}`;
        notification.textContent = message;
        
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

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// ===================================
// INICIALIZACIÓN GLOBAL
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (window.barbarDB) {
            window.ablageManager = new AblageManager();
            console.log('📁 Sistema ABLAGE listo');
        } else {
            console.error('❌ Base de datos no disponible para ABLAGE');
        }
    }, 1000);
});

// También inicializar cuando se navega a ABLAGE
const originalRenderSection = window.renderSection;
if (typeof originalRenderSection === 'function') {
    window.renderSection = function(sectionId) {
        originalRenderSection.call(this, sectionId);
        
        if (sectionId === 'ablage') {
            setTimeout(() => {
                if (!window.ablageManager && window.barbarDB) {
                    window.ablageManager = new AblageManager();
                } else if (window.ablageManager) {
                    window.ablageManager.render();
                }
            }, 500);
        }
    };
}
