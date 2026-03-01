// ===================================
// SISTEMA DE PROYECTOS ABLAGE
// ===================================

class ProjectManager {
    constructor() {
        this.projects = this.loadProjects();
        this.currentSort = 'name'; // 'name' o 'date'
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderProjects();
        console.log('📁 ProjectManager inicializado con', this.projects.length, 'proyectos');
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
            sortByNameBtn.addEventListener('click', () => this.sortProjects('name'));
        }
        
        if (sortByDateBtn) {
            sortByDateBtn.addEventListener('click', () => this.sortProjects('date'));
        }
    }

    // ===================================
    // GESTIÓN DE LOCALSTORAGE
    // ===================================

    loadProjects() {
        try {
            const stored = localStorage.getItem('ablage_projects');
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('❌ Error cargando proyectos:', error);
            return [];
        }
    }

    saveProjects() {
        try {
            localStorage.setItem('ablage_projects', JSON.stringify(this.projects));
            console.log('💾 Proyectos guardados en localStorage');
        } catch (error) {
            console.error('❌ Error guardando proyectos:', error);
        }
    }

    // ===================================
    // CRUD DE PROYECTOS
    // ===================================

    addProject(projectData) {
        const project = {
            id: Date.now().toString(),
            title: projectData.title || 'Nuevo Proyecto',
            description: projectData.description || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            type: projectData.type || 'mindmap', // 'mindmap', 'flashcard', 'other'
            ...projectData
        };

        this.projects.unshift(project); // Añadir al principio
        this.saveProjects();
        this.renderProjects();
        
        console.log('✅ Proyecto añadido:', project);
        return project;
    }

    updateProject(projectId, updates) {
        const index = this.projects.findIndex(p => p.id === projectId);
        if (index !== -1) {
            this.projects[index] = {
                ...this.projects[index],
                ...updates,
                updatedAt: new Date().toISOString()
            };
            this.saveProjects();
            this.renderProjects();
            console.log('✏️ Proyecto actualizado:', this.projects[index]);
        }
    }

    deleteProject(projectId) {
        if (confirm('¿Estás seguro de que quieres eliminar este proyecto?')) {
            this.projects = this.projects.filter(p => p.id !== projectId);
            this.saveProjects();
            this.renderProjects();
            console.log('🗑️ Proyecto eliminado:', projectId);
        }
    }

    // ===================================
    // RENDERIZADO
    // ===================================

    renderProjects() {
        const projectsList = document.getElementById('projectsList');
        const emptyState = document.getElementById('emptyProjects');
        
        if (!projectsList) return;

        if (this.projects.length === 0) {
            projectsList.style.display = 'none';
            emptyState.style.display = 'flex';
            return;
        }

        projectsList.style.display = 'grid';
        emptyState.style.display = 'none';

        // Ordenar proyectos según el criterio actual
        const sortedProjects = this.getSortedProjects();

        // Renderizar cada proyecto
        projectsList.innerHTML = sortedProjects.map(project => this.createProjectCard(project)).join('');
    }

    createProjectCard(project) {
        const createdDate = new Date(project.createdAt);
        const updatedDate = new Date(project.updatedAt);
        
        return `
            <div class="project-card" data-project-id="${project.id}">
                <div class="project-card-header">
                    <h3 class="project-title">${this.escapeHtml(project.title)}</h3>
                    <span class="project-date" title="Última modificación: ${updatedDate.toLocaleString('es-ES')}">
                        ${this.formatDate(updatedDate)}
                    </span>
                </div>
                
                ${project.type ? `<div class="project-type ${project.type}">${this.getProjectTypeLabel(project.type)}</div>` : ''}
                
                ${project.description ? `<p class="project-description">${this.escapeHtml(project.description)}</p>` : ''}
                
                <div class="project-actions">
                    <button class="project-action-btn edit" onclick="projectManager.editProject('${project.id}')" title="Editar">
                        ✏️ Editar
                    </button>
                    <button class="project-action-btn delete" onclick="projectManager.deleteProject('${project.id}')" title="Eliminar">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `;
    }

    getProjectTypeLabel(type) {
        const labels = {
            'mindmap': 'Mindmap',
            'flashcard': 'Flashcards',
            'other': 'Otro'
        };
        return labels[type] || 'Otro';
    }

    // ===================================
    // ORDENAMIENTO
    // ===================================

    sortProjects(sortBy) {
        this.currentSort = sortBy;
        this.renderProjects();
        console.log('📊 Proyectos ordenados por:', sortBy);
    }

    getSortedProjects() {
        const sorted = [...this.projects];
        
        if (this.currentSort === 'name') {
            return sorted.sort((a, b) => a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }));
        } else if (this.currentSort === 'date') {
            return sorted.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        }
        
        return sorted;
    }

    // ===================================
    // DIÁLOGOS
    // ===================================

    showAddProjectDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'project-dialog-overlay';
        dialog.innerHTML = `
            <div class="project-dialog">
                <div class="dialog-header">
                    <h3>Nuevo Proyecto</h3>
                    <button class="dialog-close" onclick="this.closest('.project-dialog-overlay').remove()">✕</button>
                </div>
                <div class="dialog-content">
                    <div class="form-group">
                        <label for="projectTitle">Título del Proyecto</label>
                        <input type="text" id="projectTitle" placeholder="Mi Proyecto" maxlength="50">
                    </div>
                    <div class="form-group">
                        <label for="projectDescription">Descripción</label>
                        <textarea id="projectDescription" placeholder="Descripción del proyecto..." rows="3" maxlength="200"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="projectType">Tipo</label>
                        <select id="projectType">
                            <option value="mindmap">Mindmap</option>
                            <option value="flashcard">Flashcards</option>
                            <option value="other">Otro</option>
                        </select>
                    </div>
                </div>
                <div class="dialog-actions">
                    <button class="dialog-btn cancel" onclick="this.closest('.project-dialog-overlay').remove()">Cancelar</button>
                    <button class="dialog-btn primary" onclick="projectManager.handleAddProject()">Crear Proyecto</button>
                </div>
            </div>
        `;

        // Añadir estilos del diálogo
        const style = document.createElement('style');
        style.textContent = `
            .project-dialog-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
            }
            
            .project-dialog {
                background: white;
                border-radius: 16px;
                padding: 0;
                width: 90%;
                max-width: 500px;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.15);
            }
            
            .dialog-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px 20px 0;
                border-bottom: 1px solid #e5e7eb;
            }
            
            .dialog-header h3 {
                margin: 0;
                color: #1f2937;
                font-size: 1.3rem;
            }
            
            .dialog-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: #6b7280;
                padding: 4px;
                border-radius: 4px;
                transition: all 0.2s ease;
            }
            
            .dialog-close:hover {
                background: #fee;
                color: #ef4444;
            }
            
            .dialog-content {
                padding: 20px;
            }
            
            .form-group {
                margin-bottom: 16px;
            }
            
            .form-group label {
                display: block;
                margin-bottom: 6px;
                font-weight: 600;
                color: #374151;
            }
            
            .form-group input,
            .form-group textarea,
            .form-group select {
                width: 100%;
                padding: 10px;
                border: 1px solid #d1d5db;
                border-radius: 6px;
                font-size: 0.9rem;
                transition: border-color 0.2s ease;
            }
            
            .form-group input:focus,
            .form-group textarea:focus,
            .form-group select:focus {
                outline: none;
                border-color: #ff8c42;
                box-shadow: 0 0 0 3px rgba(255, 140, 66, 0.1);
            }
            
            .dialog-actions {
                display: flex;
                gap: 12px;
                justify-content: flex-end;
                padding: 20px;
                border-top: 1px solid #e5e7eb;
            }
            
            .dialog-btn {
                padding: 10px 20px;
                border: none;
                border-radius: 6px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .dialog-btn.cancel {
                background: #f3f4f6;
                color: #6b7280;
            }
            
            .dialog-btn.cancel:hover {
                background: #e5e7eb;
            }
            
            .dialog-btn.primary {
                background: #ff8c42;
                color: white;
            }
            
            .dialog-btn.primary:hover {
                background: #ff6b1a;
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(dialog);

        // Enfocar el primer input
        setTimeout(() => {
            const titleInput = document.getElementById('projectTitle');
            if (titleInput) {
                titleInput.focus();
            }
        }, 100);
    }

    handleAddProject() {
        const title = document.getElementById('projectTitle')?.value.trim();
        const description = document.getElementById('projectDescription')?.value.trim();
        const type = document.getElementById('projectType')?.value;

        if (!title) {
            alert('El título del proyecto es obligatorio');
            return;
        }

        this.addProject({ title, description, type });
        
        // Cerrar diálogo
        document.querySelector('.project-dialog-overlay')?.remove();
    }

    editProject(projectId) {
        const project = this.projects.find(p => p.id === projectId);
        if (!project) return;

        const dialog = document.createElement('div');
        dialog.className = 'project-dialog-overlay';
        dialog.innerHTML = `
            <div class="project-dialog">
                <div class="dialog-header">
                    <h3>Editar Proyecto</h3>
                    <button class="dialog-close" onclick="this.closest('.project-dialog-overlay').remove()">✕</button>
                </div>
                <div class="dialog-content">
                    <div class="form-group">
                        <label for="editProjectTitle">Título del Proyecto</label>
                        <input type="text" id="editProjectTitle" value="${this.escapeHtml(project.title)}" maxlength="50">
                    </div>
                    <div class="form-group">
                        <label for="editProjectDescription">Descripción</label>
                        <textarea id="editProjectDescription" rows="3" maxlength="200">${this.escapeHtml(project.description || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label for="editProjectType">Tipo</label>
                        <select id="editProjectType">
                            <option value="mindmap" ${project.type === 'mindmap' ? 'selected' : ''}>Mindmap</option>
                            <option value="flashcard" ${project.type === 'flashcard' ? 'selected' : ''}>Flashcards</option>
                            <option value="other" ${project.type === 'other' ? 'selected' : ''}>Otro</option>
                        </select>
                    </div>
                </div>
                <div class="dialog-actions">
                    <button class="dialog-btn cancel" onclick="this.closest('.project-dialog-overlay').remove()">Cancelar</button>
                    <button class="dialog-btn primary" onclick="projectManager.handleEditProject('${projectId}')">Guardar Cambios</button>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        setTimeout(() => {
            document.getElementById('editProjectTitle')?.focus();
        }, 100);
    }

    handleEditProject(projectId) {
        const title = document.getElementById('editProjectTitle')?.value.trim();
        const description = document.getElementById('editProjectDescription')?.value.trim();
        const type = document.getElementById('editProjectType')?.value;

        if (!title) {
            alert('El título del proyecto es obligatorio');
            return;
        }

        this.updateProject(projectId, { title, description, type });
        
        document.querySelector('.project-dialog-overlay')?.remove();
    }

    // ===================================
    // UTILIDADES
    // ===================================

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
}

// ===================================
// INICIALIZACIÓN
// ===================================

let projectManager;

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    // Solo inicializar si estamos en la sección ABLAGE
    if (window.location.hash === '#files' || document.getElementById('files')) {
        projectManager = new ProjectManager();
    }
});

// También inicializar cuando se navega a ABLAGE
const originalRenderSection = window.renderSection;
if (typeof originalRenderSection === 'function') {
    window.renderSection = function(sectionId) {
        originalRenderSection.call(this, sectionId);
        
        if (sectionId === 'files') {
            if (!projectManager) {
                projectManager = new ProjectManager();
            } else {
                projectManager.renderProjects();
            }
        }
    };
}
