// ===================================
// BASE DE DATOS LOCALSTORAGE - DESDE CERO
// ===================================

class LocalStorageDB {
    constructor() {
        this.dbName = 'barbar_lernwerk_db';
        this.version = '1.0.0';
        this.init();
    }

    init() {
        console.log('🗄️ Inicializando base de datos LocalStorage...');
        
        // Inicializar estructura de la base de datos
        this.initDatabase();
        
        // Verificar integridad
        this.verifyIntegrity();
        
        console.log('✅ Base de datos inicializada correctamente');
    }

    initDatabase() {
        // Estructura completa de la base de datos
        const dbStructure = {
            version: this.version,
            created: new Date().toISOString(),
            lastModified: new Date().toISOString(),
            projects: [],
            settings: {
                theme: 'default',
                language: 'de',
                autoSave: true
            },
            stats: {
                totalProjects: 0,
                totalMindmaps: 0,
                totalFlashcards: 0
            }
        };

        // Solo crear si no existe
        if (!localStorage.getItem(this.dbName)) {
            localStorage.setItem(this.dbName, JSON.stringify(dbStructure));
            console.log('📝 Estructura de base de datos creada');
        } else {
            console.log('📁 Base de datos existente encontrada');
        }
    }

    verifyIntegrity() {
        try {
            const db = this.getDatabase();
            
            // Verificar estructura mínima
            if (!db.projects) db.projects = [];
            if (!db.settings) db.settings = {};
            if (!db.stats) db.stats = { totalProjects: 0, totalMindmaps: 0, totalFlashcards: 0 };
            
            // Actualizar estadísticas
            db.stats.totalProjects = db.projects.length;
            db.stats.totalMindmaps = db.projects.filter(p => p.type === 'mindmap').length;
            db.stats.totalFlashcards = db.projects.filter(p => p.type === 'flashcard').length;
            
            db.lastModified = new Date().toISOString();
            
            this.saveDatabase(db);
            console.log('🔍 Integridad verificada y actualizada');
            
        } catch (error) {
            console.error('❌ Error en verificación de integridad:', error);
            this.initDatabase(); // Recrear si hay error
        }
    }

    getDatabase() {
        try {
            return JSON.parse(localStorage.getItem(this.dbName) || '{}');
        } catch (error) {
            console.error('❌ Error obteniendo base de datos:', error);
            return { projects: [], settings: {}, stats: {} };
        }
    }

    saveDatabase(db) {
        try {
            localStorage.setItem(this.dbName, JSON.stringify(db));
            return true;
        } catch (error) {
            console.error('❌ Error guardando base de datos:', error);
            return false;
        }
    }

    // ===================================
    // MÉTODOS DE PROYECTOS
    // ===================================

    addProject(projectData) {
        const db = this.getDatabase();
        
        const project = {
            id: Date.now().toString(),
            title: projectData.title || 'Sin Título',
            description: projectData.description || '',
            type: projectData.type || 'other',
            status: projectData.status || 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            ...projectData
        };

        db.projects.unshift(project);
        db.lastModified = new Date().toISOString();
        
        // Actualizar estadísticas
        db.stats.totalProjects = db.projects.length;
        db.stats.totalMindmaps = db.projects.filter(p => p.type === 'mindmap').length;
        db.stats.totalFlashcards = db.projects.filter(p => p.type === 'flashcard').length;

        const saved = this.saveDatabase(db);
        
        if (saved) {
            console.log('✅ Proyecto añadido:', project.title);
            return project;
        } else {
            throw new Error('Error al guardar proyecto');
        }
    }

    updateProject(projectId, updates) {
        const db = this.getDatabase();
        const index = db.projects.findIndex(p => p.id === projectId);
        
        if (index === -1) {
            throw new Error('Proyecto no encontrado');
        }

        db.projects[index] = {
            ...db.projects[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };

        db.lastModified = new Date().toISOString();
        
        // Actualizar estadísticas
        db.stats.totalMindmaps = db.projects.filter(p => p.type === 'mindmap').length;
        db.stats.totalFlashcards = db.projects.filter(p => p.type === 'flashcard').length;

        const saved = this.saveDatabase(db);
        
        if (saved) {
            console.log('✅ Proyecto actualizado:', db.projects[index].title);
            return db.projects[index];
        } else {
            throw new Error('Error al actualizar proyecto');
        }
    }

    deleteProject(projectId) {
        const db = this.getDatabase();
        const index = db.projects.findIndex(p => p.id === projectId);
        
        if (index === -1) {
            throw new Error('Proyecto no encontrado');
        }

        const deletedProject = db.projects.splice(index, 1)[0];
        db.lastModified = new Date().toISOString();
        
        // Actualizar estadísticas
        db.stats.totalProjects = db.projects.length;
        db.stats.totalMindmaps = db.projects.filter(p => p.type === 'mindmap').length;
        db.stats.totalFlashcards = db.projects.filter(p => p.type === 'flashcard').length;

        const saved = this.saveDatabase(db);
        
        if (saved) {
            console.log('🗑️ Proyecto eliminado:', deletedProject.title);
            return deletedProject;
        } else {
            throw new Error('Error al eliminar proyecto');
        }
    }

    getProject(projectId) {
        const db = this.getDatabase();
        const project = db.projects.find(p => p.id === projectId);
        
        if (!project) {
            throw new Error('Proyecto no encontrado');
        }
        
        return project;
    }

    getAllProjects() {
        const db = this.getDatabase();
        return db.projects;
    }

    getProjectsByType(type) {
        const db = this.getDatabase();
        return db.projects.filter(p => p.type === type);
    }

    // ===================================
    // MÉTODOS DE BÚSQUEDA Y ORDENAMIENTO
    // ===================================

    searchProjects(query) {
        const db = this.getDatabase();
        const searchTerm = query.toLowerCase();
        
        return db.projects.filter(project => 
            project.title.toLowerCase().includes(searchTerm) ||
            project.description.toLowerCase().includes(searchTerm)
        );
    }

    sortProjects(sortBy = 'updatedAt') {
        const db = this.getDatabase();
        
        return [...db.projects].sort((a, b) => {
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

    // ===================================
    // MÉTODOS DE ESTADÍSTICAS
    // ===================================

    getStats() {
        const db = this.getDatabase();
        return db.stats;
    }

    exportData() {
        const db = this.getDatabase();
        return {
            ...db,
            exportedAt: new Date().toISOString()
        };
    }

    importData(data) {
        try {
            // Validar estructura
            if (!data.projects || !Array.isArray(data.projects)) {
                throw new Error('Datos inválidos');
            }

            // Hacer backup de datos actuales
            const backup = this.exportData();
            localStorage.setItem(`${this.dbName}_backup_${Date.now()}`, JSON.stringify(backup));

            // Importar nuevos datos
            const newDb = {
                version: this.version,
                created: data.created || new Date().toISOString(),
                lastModified: new Date().toISOString(),
                projects: data.projects,
                settings: data.settings || {},
                stats: data.stats || {}
            };

            const saved = this.saveDatabase(newDb);
            
            if (saved) {
                console.log('📥 Datos importados correctamente');
                this.verifyIntegrity();
                return true;
            } else {
                throw new Error('Error al importar datos');
            }

        } catch (error) {
            console.error('❌ Error importando datos:', error);
            return false;
        }
    }

    // ===================================
    // MÉTODOS DE MANTENIMIENTO
    // ===================================

    clearAll() {
        if (confirm('⚠️ ¿Estás seguro de que quieres eliminar todos los datos? Esta acción no se puede deshacer.')) {
            localStorage.removeItem(this.dbName);
            this.initDatabase();
            console.log('🗑️ Todos los datos eliminados');
            return true;
        }
        return false;
    }

    getBackups() {
        const backups = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(`${this.dbName}_backup_`)) {
                backups.push(key);
            }
        }
        return backups.sort().reverse();
    }

    restoreBackup(backupKey) {
        try {
            const backupData = localStorage.getItem(backupKey);
            if (!backupData) {
                throw new Error('Backup no encontrado');
            }

            const data = JSON.parse(backupData);
            return this.importData(data);

        } catch (error) {
            console.error('❌ Error restaurando backup:', error);
            return false;
        }
    }
}

// ===================================
// INICIALIZACIÓN GLOBAL
// ===================================

// Crear instancia global de la base de datos
window.barbarDB = new LocalStorageDB();

// Hacer disponible globalmente
window.getProjects = () => window.barbarDB.getAllProjects();
window.addProject = (data) => window.barbarDB.addProject(data);
window.updateProject = (id, data) => window.barbarDB.updateProject(id, data);
window.deleteProject = (id) => window.barbarDB.deleteProject(id);

console.log('🎯 Base de datos LocalStorage lista para usar');
