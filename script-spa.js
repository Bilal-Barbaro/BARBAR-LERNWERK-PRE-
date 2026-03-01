/**
 * ===================================
   BARBAR LERNWERK - SPA SIMPLE Y LIMPIO
   ===================================
 * 
 * Sistema SPA con contenedor único y navegación limpia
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
        <div class="content-wrapper">
            <div class="empty-container">
                <div class="empty-content">
                    <h2 class="empty-title">Ablage</h2>
                    <p class="empty-description">Dateiverwaltung in Entwicklung</p>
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
    `
};

// ===================================
// INICIALIZACIÓN
// ===================================

/**
 * Inicializa la aplicación SPA
 */
function init() {
    console.log('🚀 Inicializando BARBAR LERNWERK SPA...');
    
    // Cargar sección por defecto
    navigateTo('home');
    
    // Configurar eventos de navegación
    setupNavigation();
    
    // Generar fecha aleatoria
    generateRandomDate();
    
    console.log('✅ SPA inicializado correctamente');
}

// ===================================
// SISTEMA DE NAVEGACIÓN ÚNICO
// ===================================

/**
 * Función principal de navegación - Limpia el contenedor y carga nuevo contenido
 * @param {string} section - ID de la sección a cargar
 */
function navigateTo(section) {
    try {
        console.log(`📍 Navegando a: ${section}`);
        
        // Verificar que la sección exista
        if (!sectionContent[section]) {
            console.error(`❌ Sección '${section}' no existe`);
            return;
        }
        
        // Limpiar contenedor principal
        const mainContent = document.getElementById('main-content');
        if (!mainContent) {
            console.error('❌ Contenedor principal #main-content no encontrado');
            return;
        }
        
        // Inyectar nuevo contenido
        mainContent.innerHTML = sectionContent[section];
        
        // Actualizar navegación activa
        updateActiveNavigation(section);
        
        // Configurar eventos específicos de la sección
        setupSectionEvents(section);
        
        // Guardar estado actual
        currentSection = section;
        
        console.log(`✅ Sección ${section} cargada correctamente`);
        
    } catch (error) {
        console.error(`❌ Error en navigateTo(${section}):`, error);
    }
}

/**
 * Configura los eventos de navegación principal
 */
function setupNavigation() {
    try {
        const navButtons = document.querySelectorAll('.nav-btn');
        
        navButtons.forEach(button => {
            const section = button.getAttribute('data-section');
            if (section) {
                button.addEventListener('click', () => {
                    navigateTo(section);
                });
            }
        });
        
        console.log('✅ Navegación configurada');
    } catch (error) {
        console.error('❌ Error en setupNavigation:', error);
    }
}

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
            case 'home':
                // Eventos específicos del home si los hay
                break;
        }
    } catch (error) {
        console.error(`❌ Error en setupSectionEvents(${section}):`, error);
    }
}

/**
 * Configura eventos específicos de la sección Fokus
 */
function setupFokusEvents() {
    try {
        // Botón MAPMODE
        const mindmapBtn = document.getElementById('createMindmapBtn');
        if (mindmapBtn) {
            mindmapBtn.addEventListener('click', handleMindmapClick);
        }
        
        // Botón FLASHMODE
        const flashcardBtn = document.getElementById('createFlashcardBtn');
        if (flashcardBtn) {
            flashcardBtn.addEventListener('click', handleFlashcardClick);
        }
        
        console.log('✅ Eventos de Fokus configurados');
    } catch (error) {
        console.error('❌ Error en setupFokusEvents:', error);
    }
}

// ===================================
// MANEJADORES DE EVENTOS
// ===================================

/**
 * Maneja el clic en el botón de Mindmap
 */
function handleMindmapClick() {
    try {
        console.log('🧠 Iniciando editor de Mindmap...');
        
        // Animación de feedback
        animateButton(this);
        
        // Aquí se podría abrir el editor de mindmap
        setTimeout(() => {
            console.log('✅ Mindmap editor iniciado');
        }, 200);
        
    } catch (error) {
        console.error('❌ Error en handleMindmapClick:', error);
    }
}

/**
 * Maneja el clic en el botón de Flashcard
 */
function handleFlashcardClick() {
    try {
        console.log('📇 Iniciando editor de Flashcards...');
        
        // Animación de feedback
        animateButton(this);
        
        // Aquí se podría abrir el editor de flashcards
        setTimeout(() => {
            console.log('✅ Flashcard editor iniciado');
        }, 200);
        
    } catch (error) {
        console.error('❌ Error en handleFlashcardClick:', error);
    }
}

/**
 * Animación de feedback para botones
 * @param {HTMLElement} button - Botón a animar
 */
function animateButton(button) {
    if (!button) return;
    
    try {
        button.style.transform = 'scale(0.95)';
        button.style.boxShadow = '0 0 20px rgba(0, 212, 255, 0.4)';
        
        setTimeout(() => {
            button.style.transform = '';
            button.style.boxShadow = '';
        }, 200);
        
    } catch (error) {
        console.error('❌ Error en animateButton:', error);
    }
}

// ===================================
// FUNCIONES AUXILIARES
// ===================================

/**
 * Genera una fecha aleatoria para la última actualización
 */
function generateRandomDate() {
    try {
        setTimeout(() => {
            const lastUpdateElements = document.querySelectorAll('#last-update, #last-update-stat');
            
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
            
            console.log('📅 Fecha de actualización generada');
        }, 100);
        
    } catch (error) {
        console.error('❌ Error en generateRandomDate:', error);
    }
}

// ===================================
// INICIO DE LA APLICACIÓN
// ===================================

// Iniciar cuando la ventana esté completamente cargada
window.onload = init;

// También iniciar si el DOM ya está listo (fallback)
if (document.readyState === 'complete') {
    init();
}
