/**
 * ===================================
   BARBAR LERNWERK - SPA PRINCIPAL (LIMPIO)
   ===================================
 * 
 * Sistema de navegación robusto con delegación de eventos
 * y renderizado dinámico sin errores
 */

// ===================================
// VARIABLES GLOBALES
// ===================================
let currentSection = 'home';

// ===================================
// INICIALIZACIÓN PRINCIPAL
// ===================================

/**
 * Función principal de inicialización
 */
function init() {
    console.log('🚀 Inicializando BARBAR LERNWERK...');
    
    // Cargar sección por defecto
    showSection('home');
    
    // Configurar delegación de eventos
    setupEventDelegation();
    
    // Generar fecha aleatoria
    generateRandomDate();
    
    console.log('✅ Aplicación inicializada correctamente');
}

// ===================================
// SISTEMA DE NAVEGACIÓN PRINCIPAL
// ===================================

/**
 * Muestra una sección específica con switch limpio
 * @param {string} sectionId - ID de la sección a mostrar
 */
function showSection(sectionId) {
    try {
        console.log(`🎯 Renderizando sección: ${sectionId}`);
        
        // Ocultar todas las secciones
        hideAllSections();
        
        // Switch limpio para renderizado
        switch (sectionId) {
            case 'home':
                renderHomeSection();
                break;
                
            case 'fokus':
                initFokusMenu();
                break;
                
            case 'ablage':
                renderAblageSection();
                break;
                
            case 'einstellungen':
                renderEinstellungenSection();
                break;
                
            default:
                console.warn(`⚠️ Sección desconocida: ${sectionId}`);
                renderDefaultSection(sectionId);
                break;
        }
        
        // Actualizar navegación activa
        updateActiveNavigation(sectionId);
        
        // Guardar estado
        currentSection = sectionId;
        
    } catch (error) {
        console.error(`❌ Error en showSection(${sectionId}):`, error);
    }
}

/**
 * Oculta todas las secciones de contenido
 */
function hideAllSections() {
    try {
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            if (section && section.style) {
                section.style.display = 'none';
            }
        });
    } catch (error) {
        console.error('❌ Error en hideAllSections:', error);
    }
}

/**
 * Actualiza el botón de navegación activo
 */
function updateActiveNavigation(sectionId) {
    try {
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(button => {
            button.classList.remove('active');
        });
        
        const activeButton = document.querySelector(`[data-section="${sectionId}"]`);
        if (activeButton) {
            activeButton.classList.add('active');
        }
    } catch (error) {
        console.error('❌ Error en updateActiveNavigation:', error);
    }
}

// ===================================
// FUNCIONES DE RENDERIZADO
// ===================================

/**
 * Renderiza la sección de inicio (home)
 */
function renderHomeSection() {
    try {
        const homeSection = document.getElementById('start');
        if (homeSection) {
            homeSection.style.display = 'block';
            console.log('🏠 Sección Home renderizada');
        }
    } catch (error) {
        console.error('❌ Error en renderHomeSection:', error);
    }
}

/**
 * Inicializa el menú Fokus con las tarjetas
 */
function initFokusMenu() {
    try {
        const focusSection = document.getElementById('focus');
        if (focusSection) {
            focusSection.style.display = 'block';
            console.log('🎯 Menú Fokus renderizado');
        }
    } catch (error) {
        console.error('❌ Error en initFokusMenu:', error);
    }
}

/**
 * Renderiza la sección de archivos (ablage)
 */
function renderAblageSection() {
    try {
        const filesSection = document.getElementById('files');
        if (filesSection) {
            filesSection.style.display = 'block';
            console.log('📁 Sección Ablage renderizada');
        }
    } catch (error) {
        console.error('❌ Error en renderAblageSection:', error);
    }
}

/**
 * Renderiza la sección de configuración (einstellungen)
 */
function renderEinstellungenSection() {
    try {
        const settingsSection = document.getElementById('settings');
        if (settingsSection) {
            settingsSection.style.display = 'block';
            console.log('⚙️ Sección Einstellungen renderizada');
        }
    } catch (error) {
        console.error('❌ Error en renderEinstellungenSection:', error);
    }
}

/**
 * Renderiza una sección por defecto
 */
function renderDefaultSection(sectionId) {
    try {
        const section = document.getElementById(sectionId);
        if (section) {
            section.style.display = 'block';
            console.log(`✅ Sección ${sectionId} renderizada por defecto`);
        }
    } catch (error) {
        console.error('❌ Error en renderDefaultSection:', error);
    }
}

// ===================================
// DELEGACIÓN DE EVENTOS
// ===================================

/**
 * Configura la delegación de eventos para toda la aplicación
 */
function setupEventDelegation() {
    try {
        // Event listener principal en el body
        document.body.addEventListener('click', handleGlobalClick);
        console.log('✅ Delegación de eventos configurada');
    } catch (error) {
        console.error('❌ Error en setupEventDelegation:', error);
    }
}

/**
 * Maneja todos los clics globales con delegación de eventos
 * @param {Event} e - Evento de clic
 */
function handleGlobalClick(e) {
    try {
        const target = e.target;
        
        // Navegación principal
        if (target.classList.contains('nav-btn')) {
            const sectionId = target.getAttribute('data-section');
            if (sectionId) {
                console.log(`📍 Navegando a: ${sectionId}`);
                showSection(sectionId);
            }
            return;
        }
        
        // Botón MAPMODE
        if (target.id === 'createMindmapBtn' || target.closest('#createMindmapBtn')) {
            handleMindmapClick();
            return;
        }
        
        // Botón FLASHMODE
        if (target.id === 'createFlashcardBtn' || target.closest('#createFlashcardBtn')) {
            handleFlashcardClick();
            return;
        }
        
        // Botón volver desde Mindmap
        if (target.id === 'backToFokus' || target.closest('#backToFokus')) {
            handleMindmapBack();
            return;
        }
        
        // Botón volver desde Flashcards
        if (target.id === 'backToFokusFromFlash' || target.closest('#backToFokusFromFlash')) {
            handleFlashcardBack();
            return;
        }
        
    } catch (error) {
        console.error('❌ Error en handleGlobalClick:', error);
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
        console.log('🧠 Cambiando a modo: MAPMODE');
        
        // Animación de feedback
        animateButton('createMindmapBtn');
        
        // Cambiar a editor después de animación
        setTimeout(() => {
            switchToMindmapEditor();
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
        console.log('📇 Cambiando a modo: FLASHMODE');
        
        // Animación de feedback
        animateButton('createFlashcardBtn');
        
        // Cambiar a editor después de animación
        setTimeout(() => {
            switchToFlashcardEditor();
        }, 200);
        
    } catch (error) {
        console.error('❌ Error en handleFlashcardClick:', error);
    }
}

/**
 * Maneja el clic en el botón volver de Mindmap
 */
function handleMindmapBack() {
    try {
        console.log('🔙 Volviendo a menú Fokus desde Mindmap');
        
        // Ocultar editor de mindmap
        const mindmapSection = document.getElementById('mindmap-editor');
        if (mindmapSection) {
            mindmapSection.style.display = 'none';
        }
        
        // Mostrar menú Fokus
        showSection('fokus');
        
    } catch (error) {
        console.error('❌ Error en handleMindmapBack:', error);
    }
}

/**
 * Maneja el clic en el botón volver de Flashcards
 */
function handleFlashcardBack() {
    try {
        console.log('🔙 Volviendo a menú Fokus desde Flashcards');
        
        // Ocultar editor de flashcards
        const flashcardSection = document.getElementById('flashcard-editor');
        if (flashcardSection) {
            flashcardSection.style.display = 'none';
        }
        
        // Mostrar menú Fokus
        showSection('fokus');
        
    } catch (error) {
        console.error('❌ Error en handleFlashcardBack:', error);
    }
}

// ===================================
// FUNCIONES DE CAMBIO DE EDITOR
// ===================================

/**
 * Cambia a la vista del editor de Mindmap
 */
function switchToMindmapEditor() {
    try {
        console.log('🚀 Iniciando Mindmap Editor...');
        
        // Ocultar menú Fokus
        const focusSection = document.getElementById('focus');
        if (focusSection) {
            focusSection.style.display = 'none';
        }
        
        // Mostrar editor de mindmap
        const mindmapSection = document.getElementById('mindmap-editor');
        if (mindmapSection) {
            mindmapSection.style.display = 'block';
            
            // Inicializar el editor si está disponible
            if (typeof startMindmapEditor === 'function') {
                startMindmapEditor();
            } else {
                console.warn('⚠️ Función startMindmapEditor no disponible');
            }
        } else {
            console.error('❌ Sección mindmap-editor no encontrada');
        }
        
    } catch (error) {
        console.error('❌ Error en switchToMindmapEditor:', error);
    }
}

/**
 * Cambia a la vista del editor de Flashcards
 */
function switchToFlashcardEditor() {
    try {
        console.log('📇 Iniciando Flashcard Editor...');
        
        // Ocultar menú Fokus
        const focusSection = document.getElementById('focus');
        if (focusSection) {
            focusSection.style.display = 'none';
        }
        
        // Mostrar editor de flashcards
        const flashcardSection = document.getElementById('flashcard-editor');
        if (flashcardSection) {
            flashcardSection.style.display = 'block';
        } else {
            console.error('❌ Sección flashcard-editor no encontrada');
        }
        
    } catch (error) {
        console.error('❌ Error en switchToFlashcardEditor:', error);
    }
}

// ===================================
// FUNCIONES AUXILIARES
// ===================================

/**
 * Animación de feedback para botones
 * @param {string} buttonId - ID del botón a animar
 */
function animateButton(buttonId) {
    try {
        const button = document.getElementById(buttonId);
        if (!button) return;
        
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

/**
 * Genera una fecha aleatoria para la última actualización
 */
function generateRandomDate() {
    try {
        const lastUpdateElement = document.getElementById('last-update');
        if (!lastUpdateElement) return;
        
        const now = new Date();
        const daysAgo = Math.floor(Math.random() * 30) + 1;
        const randomDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
        
        const options = { 
            day: '2-digit', 
            month: '2-digit', 
            year: 'numeric' 
        };
        
        lastUpdateElement.textContent = randomDate.toLocaleDateString('de-DE', options);
        console.log('📅 Fecha de actualización generada');
        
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
