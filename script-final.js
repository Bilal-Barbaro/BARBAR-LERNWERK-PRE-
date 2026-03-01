/**
 * ===================================
   BARBAR LERNWERK - SPA FINAL LIMPIO
   ===================================
 * 
 * Sistema SPA simple sin errores de sintaxis
 */

// ===================================
// VARIABLES GLOBALES
// ===================================
let currentSection = 'home';

// ===================================
// CONTENIDO HTML PARA CADA SECCIÓN
// ===================================

const sectionContent = {
    home: `
        <div class="content-wrapper">
            <div class="dashboard-container">
                <!-- Header Minimalista del Dashboard -->
                <div class="dashboard-header">
                    <h1 class="dashboard-title">HOME</h1>
                </div>

                <!-- Estadísticas -->
                <div class="stats-container">
                    <div class="stat-card">
                        <div class="stat-number">67</div>
                        <div class="stat-label">Projekte Gesamt</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Letzte Aktualisierung</div>
                        <div class="stat-value" id="last-update-stat">12.10.2024</div>
                    </div>
                </div>

                <!-- Línea Divisoria -->
                <div class="divider"></div>

                <!-- Proyectos Recientes -->
                <div class="recent-projects">
                    <h2 class="section-title">Aktuelle Projekte</h2>
                    <div class="projects-grid">
                        <div class="project-card">
                            <h3 class="project-name">Web App Redesign</h3>
                            <span class="status-badge completed">ABGESCHLOSSEN</span>
                        </div>
                        
                        <div class="project-card">
                            <h3 class="project-name">Mobile Development</h3>
                            <span class="status-badge development">IN BEARBEITUNG</span>
                        </div>
                    
                        <div class="project-card">
                            <h3 class="project-name">Cloud Migration</h3>
                            <span class="status-badge development">IN BEARBEITUNG</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    
    fokus: `
        <div class="content-wrapper">
            <div class="focus-container">
                <div class="focus-header">
                    <h2 class="focus-title">Fokus</h2>
                </div>
                <div class="modes-grid">
                    <!-- Tarjeta MAPMODE -->
                    <div class="mode-card">
                        <div class="mode-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <circle cx="12" cy="12" r="2"></circle>
                                <circle cx="6" cy="6" r="1.5"></circle>
                                <circle cx="18" cy="6" r="1.5"></circle>
                                <circle cx="6" cy="18" r="1.5"></circle>
                                <circle cx="18" cy="18" r="1.5"></circle>
                                <line x1="10" y1="12" x2="7.5" y2="7.5"></line>
                                <line x1="14" y1="12" x2="16.5" y2="7.5"></line>
                                <line x1="10" y1="12" x2="7.5" y2="16.5"></line>
                                <line x1="14" y1="12" x2="16.5" y2="16.5"></line>
                            </svg>
                        </div>
                        <h3 class="mode-title">MAPMODE</h3>
                        <p class="mode-description">MINDMAP ERSTELLEN</p>
                        <button class="mode-btn" id="createMindmapBtn">
                            <span class="btn-icon">+</span>
                            <span class="btn-text">Neuen Mindmap</span>
                        </button>
                    </div>

                    <!-- Tarjeta FLASHMODE -->
                    <div class="mode-card">
                        <div class="mode-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                <rect x="7" y="8" width="10" height="6" rx="1" ry="1"></rect>
                                <line x1="8" y1="16" x2="16" y2="16"></line>
                                <line x1="8" y1="19" x2="14" y2="19"></line>
                            </svg>
                        </div>
                        <h3 class="mode-title">FLASHMODE</h3>
                        <p class="mode-description">FLASHCARDS ERSTELLEN</p>
                        <button class="mode-btn" id="createFlashcardBtn">
                            <span class="btn-icon">+</span>
                            <span class="btn-text">Neue Flashcards</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,
    
    ablage: `
        <div class="files-container">
            <!-- Header de Ablage -->
            <div class="files-header">
                <div class="files-title">
                    <h2>Ablage</h2>
                    <button class="add-project-btn" id="addProjectBtn">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        Nuevo Proyecto
                    </button>
                </div>
                <div class="files-controls">
                    <button class="sort-btn" id="sortByNameBtn" title="Ordenar A-Z">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M3 6h18"></path>
                            <path d="M7 12h10"></path>
                            <path d="M10 18h4"></path>
                        </svg>
                    </button>
                    <button class="sort-btn" id="sortByDateBtn" title="Ordenar por fecha">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 12"></polyline>
                        </svg>
                    </button>
                </div>
            </div>
            
            <!-- Lista de Proyectos -->
            <div class="projects-list" id="projectsList">
                <!-- Los proyectos se cargarán aquí dinámicamente -->
            </div>
            
            <!-- Estado vacío -->
            <div class="empty-projects" id="emptyProjects" style="display: none;">
                <div class="empty-projects-content">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                        <line x1="8" y1="11" x2="16" y2="11"></line>
                    </svg>
                    <h3>No hay proyectos</h3>
                    <p>Crea tu primer proyecto para empezar</p>
                </div>
            </div>
        </div>
    `,
    
    einstellungen: `
        <div class="content-wrapper">
            <div class="empty-container">
                <div class="empty-content">
                    <h2 class="empty-title">Einstellungen</h2>
                    <p class="empty-description">Einstellungspanel in Entwicklung</p>
                </div>
            </div>
        </div>
    `,
    
    mindmap: `
        <div class="content-wrapper">
            <div class="mindmap-editor">
                <!-- Header Dinámico del Editor -->
                <div class="editor-header">
                    <div class="editor-title">
                        <h2 class="map-title" id="mapTitle" contenteditable="true">MAPMODE - Mindmap Sin Título</h2>
                        <div class="status-selector">
                            <select id="mapStatus" class="status-dropdown">
                                <option value="in-progress">In Bearbeitung</option>
                                <option value="completed">Abgeschlossen</option>
                            </select>
                        </div>
                        <button class="save-mindmap-btn" id="saveMindmapBtn" title="Guardar en ABLAGE">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                                <polyline points="7 3 7 8 15 8"></polyline>
                            </svg>
                            <span>Guardar</span>
                        </button>
                        <button class="back-btn-apple" id="backToFokus">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M19 12H5"></path>
                                <polyline points="12 19 5 12 12 5"></polyline>
                            </svg>
                            <span>Zurück</span>
                        </button>
                    </div>
                </div>

                <!-- Canvas del Mapa Mental -->
                <div class="canvas-container" id="canvasContainer">
                    <svg class="mindmap-canvas" id="mindmapCanvas">
                        <!-- Definiciones para gradientes y filtros -->
                        <defs>
                            <filter id="dropShadow" x="-50%" y="-50%" width="200%" height="200%">
                                <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
                                <feOffset dx="0" dy="2" result="offsetblur"/>
                                <feFlood flood-color="#000000" flood-opacity="0.1"/>
                                <feComposite in2="offsetblur" operator="in"/>
                                <feMerge>
                                    <feMergeNode/>
                                    <feMergeNode in="SourceGraphic"/>
                                </feMerge>
                            </filter>
                            
                            <!-- Gradientes para diferentes ramas -->
                            <linearGradient id="branch1" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:#FF6B6B;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#FF8E53;stop-opacity:1" />
                            </linearGradient>
                            <linearGradient id="branch2" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:#4ECDC4;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#44A08D;stop-opacity:1" />
                            </linearGradient>
                            <linearGradient id="branch3" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:#6C5CE7;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#A29BFE;stop-opacity:1" />
                            </linearGradient>
                            <linearGradient id="branch4" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" style="stop-color:#FD79A8;stop-opacity:1" />
                                <stop offset="100%" style="stop-color:#FDCB6E;stop-opacity:1" />
                            </linearGradient>
                        </defs>
                        
                        <!-- Grupo para conexiones -->
                        <g class="connections" id="connections"></g>
                        
                        <!-- Grupo para nodos -->
                        <g class="nodes" id="nodes"></g>
                    </svg>
                </div>

                <!-- Botones Flotantes en Nodos (se crean dinámicamente) -->
                
                <!-- Toolbar Flotante (Mobile First) -->
                <div class="floating-toolbar" id="floatingToolbar">
                    <button class="toolbar-btn" id="addChildBtn" title="Nodo Hijo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="16"></line>
                            <line x1="8" y1="12" x2="16" y2="12"></line>
                        </svg>
                        <span>Hijo</span>
                    </button>
                    <button class="toolbar-btn" id="addSiblingBtn" title="Nodo Hermano">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="8" y1="12" x2="16" y2="12"></line>
                        </svg>
                        <span>Hermano</span>
                    </button>
                    <button class="toolbar-btn" id="editNodeBtn" title="Editar Nodo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        <span>Editar</span>
                    </button>
                    <button class="toolbar-btn" id="deleteNodeBtn" title="Borrar Nodo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                        <span>Borrar</span>
                    </button>
                </div>

                <!-- Controles de Zoom -->
                <div class="zoom-controls">
                    <button class="zoom-btn" id="zoomInBtn" title="Zoom In">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="11" y1="8" x2="11" y2="14"></line>
                            <line x1="8" y1="11" x2="14" y2="11"></line>
                        </svg>
                    </button>
                    <button class="zoom-btn" id="zoomOutBtn" title="Zoom Out">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="8" y1="11" x2="16" y2="11"></line>
                        </svg>
                    </button>
                    <button class="zoom-btn" id="resetZoomBtn" title="Resetear Zoom">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 1l22 22"></path>
                            <path d="M21 21H15"></path>
                            <line x1="15" y1="15" x2="21" y2="21"></line>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    `,
    
    flashcard: `
        <div class="content-wrapper">
            <div class="flashcard-editor">
                <!-- Header del Editor -->
                <div class="editor-header">
                    <div class="editor-title">
                        <h2>FLASHMODE - Flashcard Editor</h2>
                        <button class="back-btn-apple" id="backToFokusFromFlash">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M19 12H5"></path>
                                <polyline points="12 19 5 12 12 5"></polyline>
                            </svg>
                            <span>Zurück</span>
                        </button>
                    </div>
                </div>

                <!-- Contenido del Editor de Flashcards -->
                <div class="flashcard-container">
                    <div class="empty-container">
                        <div class="empty-content">
                            <h2 class="empty-title">Flashcard Editor</h2>
                            <p class="empty-description">Flashcard-Erstellung in Entwicklung</p>
                            <div class="flashcard-demo">
                                <div class="flashcard">
                                    <div class="flashcard-front">
                                        <h3>Frage</h3>
                                        <p>Was ist die Hauptstadt von Deutschland?</p>
                                    </div>
                                    <div class="flashcard-back">
                                        <h3>Antwort</h3>
                                        <p>Berlin</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
};

// ===================================
// FUNCIÓN PRINCIPAL DE NAVEGACIÓN
// ===================================

/**
 * Función simple de navegación - Muestra una sección
 * @param {string} sectionId - ID de la sección a mostrar
 */
function showSection(sectionId) {
    try {
        console.log('📍 Mostrando sección:', sectionId);
        
        // Verificar que la sección exista
        if (!sectionContent[sectionId]) {
            console.error('❌ Sección no existe:', sectionId);
            return;
        }
        
        // Obtener contenedor principal
        const mainContent = document.getElementById('main-content');
        if (!mainContent) {
            console.error('❌ Contenedor #main-content no encontrado');
            return;
        }
        
        // Limpiar y establecer nuevo contenido
        mainContent.innerHTML = sectionContent[sectionId];
        
        // Actualizar navegación activa
        updateActiveNavigation(sectionId);
        
        // Configurar eventos específicos
        setupSectionEvents(sectionId);
        
        // Guardar estado actual
        currentSection = sectionId;
        
        console.log('✅ Sección cargada:', sectionId);
        
    } catch (error) {
        console.error('❌ Error en showSection:', error);
    }
}

// ===================================
// FUNCIONES AUXILIARES
// ===================================

/**
 * Actualiza el botón de navegación activo
 * @param {string} activeSection - Sección activa
 */
function updateActiveNavigation(activeSection) {
    try {
        const navButtons = document.querySelectorAll('.nav-btn');
        
        navButtons.forEach(button => {
            button.classList.remove('active');
        });
        
        const activeButton = document.querySelector(`[data-section="${activeSection}"]`);
        if (activeButton) {
            activeButton.classList.add('active');
        }
        
    } catch (error) {
        console.error('❌ Error en updateActiveNavigation:', error);
    }
}

/**
 * Configura eventos específicos para cada sección
 * @param {string} section - ID de la sección
 */
function setupSectionEvents(section) {
    try {
        switch (section) {
            case 'fokus':
                setupFokusEvents();
                break;
            case 'mindmap':
                setupMindmapEvents();
                break;
            case 'flashcard':
                setupFlashcardEvents();
                break;
        }
    } catch (error) {
        console.error('❌ Error en setupSectionEvents:', error);
    }
}

/**
 * Configura eventos de la sección Fokus
 */
function setupFokusEvents() {
    try {
        // Botón MAPMODE
        const mindmapBtn = document.getElementById('createMindmapBtn');
        if (mindmapBtn) {
            mindmapBtn.addEventListener('click', function() {
                console.log('🧠 Abriendo Mindmap Editor...');
                showSection('mindmap');
            });
        }
        
        // Botón FLASHMODE
        const flashcardBtn = document.getElementById('createFlashcardBtn');
        if (flashcardBtn) {
            flashcardBtn.addEventListener('click', function() {
                console.log('📇 Abriendo Flashcard Editor...');
                showSection('flashcard');
            });
        }
        
    } catch (error) {
        console.error('❌ Error en setupFokusEvents:', error);
    }
}

/**
 * Configura eventos del editor de Mindmap
 */
function setupMindmapEvents() {
    try {
        // Botón volver
        const backBtn = document.getElementById('backToFokus');
        if (backBtn) {
            backBtn.addEventListener('click', function() {
                console.log('🔙 Volviendo a Fokus...');
                showSection('fokus');
            });
        }
        
        // Inicializar editor de mindmap enhanced
        if (typeof initMindmapEnhanced === 'function') {
            setTimeout(() => {
                initMindmapEnhanced();
            }, 100);
        }
        
    } catch (error) {
        console.error('❌ Error en setupMindmapEvents:', error);
    }
}

/**
 * Configura eventos del editor de Flashcards
 */
function setupFlashcardEvents() {
    try {
        // Botón volver
        const backBtn = document.getElementById('backToFokusFromFlash');
        if (backBtn) {
            backBtn.addEventListener('click', function() {
                console.log('🔙 Volviendo a Fokus...');
                showSection('fokus');
            });
        }
        
    } catch (error) {
        console.error('❌ Error en setupFlashcardEvents:', error);
    }
}

/**
 * Genera una fecha aleatoria
 */
function generateRandomDate() {
    try {
        setTimeout(() => {
            const lastUpdateElements = document.querySelectorAll('#last-update-stat');
            
            if (lastUpdateElements.length === 0) return;
            
            const now = new Date();
            const daysAgo = Math.floor(Math.random() * 30) + 1;
            const randomDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
            
            const options = { 
                day: '2-digit', 
                month: '2-digit', 
                year: 'numeric' 
            };
            
            const formattedDate = randomDate.toLocaleDateString('de-DE', options);
            
            lastUpdateElements.forEach(element => {
                element.textContent = formattedDate;
            });
            
        }, 100);
        
    } catch (error) {
        console.error('❌ Error en generateRandomDate:', error);
    }
}

// ===================================
// INICIALIZACIÓN
// ===================================

/**
 * Inicializa la aplicación
 */
function init() {
    console.log('🚀 Inicializando BARBAR LERNWERK...');
    
    // Configurar navegación
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(button => {
        const section = button.getAttribute('data-section');
        if (section) {
            button.addEventListener('click', () => {
                showSection(section);
            });
        }
    });
    
    // Cargar sección por defecto
    showSection('home');
    
    // Generar fecha
    generateRandomDate();
    
    console.log('✅ Aplicación inicializada');
}

// Iniciar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);
