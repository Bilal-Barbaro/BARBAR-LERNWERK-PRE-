/**
 * ===================================
 * SISTEMA DE NAVEGACIÓN - BARBAR LERNWERK
 * ===================================
 * 
 * Este script maneja toda la lógica de navegación de la SPA,
 * incluyendo el cambio de secciones y la gestión de estados.
 */

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    
    //**
 * ===================================
   BARBAR LERNWERK - SPA PRINCIPAL
   ===================================
 * 
 * Sistema de navegación robusto con manejo seguro de errores
 * y renderizado dinámico de contenido
 */

// ===================================
// VARIABLES GLOBALES
// ===================================
let currentSection = 'start';
let mindmapEditor = null;

// ===================================
// INICIALIZACIÓN SEGURA
// ===================================

/**
 * Inicializa la aplicación cuando el DOM está completamente cargado
 */
function initializeApp() {
    try {
        console.log('🚀 Inicializando BARBAR LERNWERK...');
        
        // Configurar navegación principal
        setupNavigationListeners();
        
        // Configurar sección inicial
        showSection('start');
        
        // Generar fecha aleatoria
        generateRandomDate();
        
        console.log('✅ Aplicación inicializada correctamente');
    } catch (error) {
        console.error('❌ Error crítico en initializeApp:', error);
        console.error('Archivo: script.js - Línea de error:', error.stack);
    }
}

// ===================================
// SISTEMA DE NAVEGACIÓN ROBUSTO
// ===================================

/**
 * Configura los event listeners para los botones de navegación
 */
function setupNavigationListeners() {
    try {
        const navButtons = document.querySelectorAll('.nav-btn');
        
        if (!navButtons || navButtons.length === 0) {
            console.error('❌ No se encontraron botones de navegación');
            return;
        }
        
        navButtons.forEach(button => {
            const sectionId = button.getAttribute('data-section');
            
            if (!sectionId) {
                console.warn('⚠️ Botón sin data-section:', button);
                return;
            }
            
            button.addEventListener('click', () => {
                console.log(`📍 Navegando a: ${sectionId}`);
                showSection(sectionId);
            });
        });
        
        console.log('✅ Navegación configurada correctamente');
    } catch (error) {
        console.error('❌ Error en setupNavigationListeners:', error);
        console.error('Archivo: script.js - Línea de error:', error.stack);
    }
}

/**
 * Muestra una sección específica con estructura switch robusta
 * @param {string} sectionId - ID de la sección a mostrar
 */
function showSection(sectionId) {
    try {
        console.log(`🎯 Renderizando sección: ${sectionId}`);
        
        // Ocultar todas las secciones
        hideAllSections();
        
        // Estructura switch clara para renderizado
        switch (sectionId) {
            case 'start':
                renderStartSection();
                break;
                
            case 'focus':
                renderFokusMenu();
                break;
                
            case 'files':
                renderFilesSection();
                break;
                
            case 'settings':
                renderSettingsSection();
                break;
                
            default:
                console.warn(`⚠️ Sección desconocida: ${sectionId}`);
                renderDefaultSection(sectionId);
                break;
        }
        
        // Actualizar navegación activa
        updateActiveNavigation(sectionId);
        
        // Guardar estado actual
        currentSection = sectionId;
        
    } catch (error) {
        console.error(`❌ Error crítico en showSection(${sectionId}):`, error);
        console.error('Archivo: script.js - Línea de error:', error.stack);
        
        // Fallback: mostrar sección por defecto
        renderDefaultSection(sectionId);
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
        
        console.log('👁️ Todas las secciones ocultas');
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
 * Renderiza la sección de inicio
 */
function renderStartSection() {
    try {
        const startSection = document.getElementById('start');
        
        if (!startSection) {
            console.error('❌ Sección start no encontrada');
            return;
        }
        
        startSection.style.display = 'block';
        console.log('🏠 Sección Start renderizada');
        
    } catch (error) {
        console.error('❌ Error en renderStartSection:', error);
    }
}

/**
 * Renderiza el menú de Fokus con las dos tarjetas
 */
function renderFokusMenu() {
    try {
        const focusSection = document.getElementById('focus');
        
        if (!focusSection) {
            console.error('❌ Sección focus no encontrada');
            return;
        }
        
        focusSection.style.display = 'block';
        
        // Vincular eventos de los botones después de mostrar la sección
        setTimeout(() => {
            setupFokusButtons();
        }, 100);
        
        console.log('🎯 Menú Fokus renderizado');
        
    } catch (error) {
        console.error('❌ Error en renderFokusMenu:', error);
        console.error('Archivo: script.js - Línea de error:', error.stack);
    }
}

/**
 * Configura los botones del menú Fokus
 */
function setupFokusButtons() {
    try {
        // Botón MAPMODE
        const mindmapBtn = document.getElementById('createMindmapBtn');
        if (mindmapBtn) {
            mindmapBtn.addEventListener('click', handleMindmapClick);
            console.log('✅ Botón Mindmap configurado');
        } else {
            console.error('❌ Botón createMindmapBtn no encontrado');
        }
        
        // Botón FLASHMODE
        const flashcardBtn = document.getElementById('createFlashcardBtn');
        if (flashcardBtn) {
            flashcardBtn.addEventListener('click', handleFlashcardClick);
            console.log('✅ Botón Flashcard configurado');
        } else {
            console.error('❌ Botón createFlashcardBtn no encontrado');
        }
        
    } catch (error) {
        console.error('❌ Error en setupFokusButtons:', error);
    }
}

/**
 * Maneja el clic en el botón de Mindmap
 */
function handleMindmapClick() {
    try {
        console.log('🧠 Cambiando a modo: MAPMODE');
        
        // Animación de feedback
        animateButton(this);
        
        // Cambiar a editor de mindmap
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
        animateButton(this);
        
        // Cambiar a editor de flashcards
        setTimeout(() => {
            switchToFlashcardEditor();
        }, 200);
        
    } catch (error) {
        console.error('❌ Error en handleFlashcardClick:', error);
    }
}

/**
 * Animación de feedback para botones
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

/**
 * Renderiza la sección de archivos
 */
function renderFilesSection() {
    try {
        const filesSection = document.getElementById('files');
        
        if (!filesSection) {
            console.error('❌ Sección files no encontrada');
            return;
        }
        
        filesSection.style.display = 'block';
        console.log('📁 Sección Files renderizada');
        
    } catch (error) {
        console.error('❌ Error en renderFilesSection:', error);
    }
}

/**
 * Renderiza la sección de configuración
 */
function renderSettingsSection() {
    try {
        const settingsSection = document.getElementById('settings');
        
        if (!settingsSection) {
            console.error('❌ Sección settings no encontrada');
            return;
        }
        
        settingsSection.style.display = 'block';
        console.log('⚙️ Sección Settings renderizada');
        
    } catch (error) {
        console.error('❌ Error en renderSettingsSection:', error);
    }
}

/**
 * Renderiza una sección por defecto para secciones desconocidas
 */
function renderDefaultSection(sectionId) {
    try {
        console.log(`🔍 Creando sección por defecto para: ${sectionId}`);
        
        // Buscar si existe una sección con ese ID
        const section = document.getElementById(sectionId);
        
        if (section) {
            section.style.display = 'block';
            console.log(`✅ Sección ${sectionId} encontrada y mostrada`);
        } else {
            console.error(`❌ Sección ${sectionId} no existe en el DOM`);
        }
        
    } catch (error) {
        console.error('❌ Error en renderDefaultSection:', error);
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
        } else {
            console.error('❌ Sección mindmap-editor no encontrada');
            return;
        }
        
        // Inicializar el editor si está disponible
        if (typeof startMindmapEditor === 'function') {
            startMindmapEditor();
        } else {
            console.warn('⚠️ Función startMindmapEditor no disponible');
        }
        
        // Configurar botón de volver
        setupMindmapBackButton();
        
    } catch (error) {
        console.error('❌ Error en switchToMindmapEditor:', error);
        console.error('Archivo: script.js - Línea de error:', error.stack);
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
            return;
        }
        
        // Configurar botón de volver
        setupFlashcardBackButton();
        
    } catch (error) {
        console.error('❌ Error en switchToFlashcardEditor:', error);
        console.error('Archivo: script.js - Línea de error:', error.stack);
    }
}

/**
 * Configura el botón de volver del editor de Mindmap
 */
function setupMindmapBackButton() {
    try {
        const backBtn = document.getElementById('backToFokus');
    
    /**
     * Actualiza el estado visual de los botones de navegación
     * @param {string} activeSectionId - ID de la sección activa
     */
    function updateActiveButton(activeSectionId) {
        navButtons.forEach(button => {
            const buttonSection = button.getAttribute('data-section');
            
            if (buttonSection === activeSectionId) {
                // Marcar botón como activo
                button.classList.add('active');
                
                // Pequeña animación de retroalimentación
                animateButton(button);
            } else {
                // Quitar estado activo
                button.classList.remove('active');
            }
        });
    }
    
    /**
     * Aplica una pequeña animación al botón activo
     * @param {HTMLElement} button - Elemento del botón a animar
     */
    function animateButton(button) {
        // Añadir clase temporal para animación
        button.style.transform = 'scale(0.95)';
        
        // Restaurar escala después de un corto tiempo
        setTimeout(() => {
            button.style.transform = '';
        }, 150);
    }
    
    // ===================================
    // FUNCIONES UTILITARIAS
    // ===================================
    
    /**
     * Verifica si una sección existe en el DOM
     * @param {string} sectionId - ID de la sección a verificar
     * @returns {boolean} - True si la sección existe
     */
    function sectionExists(sectionId) {
        return document.getElementById(sectionId) !== null;
    }
    
    /**
     * Genera una fecha aleatoria para la última actualización
     * Crea una fecha entre los últimos 30 días
     */
    function updateRandomDate() {
        if (!lastUpdateElement) return;
        
        // Fecha actual
        const now = new Date();
        
        // Generar días aleatorios hacia atrás (0-30 días)
        const daysAgo = Math.floor(Math.random() * 30);
        const randomDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
        
        // Formatear fecha en formato DD/MM/YYYY
        const day = String(randomDate.getDate()).padStart(2, '0');
        const month = String(randomDate.getMonth() + 1).padStart(2, '0');
        const year = randomDate.getFullYear();
        
        const formattedDate = `${day}/${month}/${year}`;
        
        // Actualizar elemento en el DOM
        lastUpdateElement.textContent = formattedDate;
        
        console.log(`📅 Fecha de última actualización: ${formattedDate}`);
    }
    
    /**
     * Maneja cambios en el tamaño de la ventana
     * Útil para ajustes responsivos si son necesarios
     */
    function handleResize() {
        // Obtener el ancho actual de la ventana
        const windowWidth = window.innerWidth;
        
        // Log para debugging de responsividad
        if (windowWidth <= 768) {
            console.log('📱 Modo móvil activado');
        } else if (windowWidth <= 1024) {
            console.log('📱 Modo tablet activado');
        } else {
            console.log('💻 Modo desktop activado');
        }
    }
    
    /**
     * Maneja el estado de la aplicación cuando se cambia de pestaña
     * Implementa Page Visibility API para mejor rendimiento
     */
    function handleVisibilityChange() {
        if (document.hidden) {
            console.log('🔒 Aplicación en segundo plano');
            // Pausar animaciones o procesos pesados aquí
        } else {
            console.log('👁️ Aplicación en primer plano');
            // Reanudar procesos si es necesario
        }
    }
    
    // ===================================
    // EVENT LISTENERS GLOBALES
    // ===================================
    
    // Listener para cambios en el tamaño de la ventana
    window.addEventListener('resize', handleResize);
    
    // Listener para cambios de visibilidad de la página
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Prevenir navegación accidental con teclas
    document.addEventListener('keydown', function(event) {
        // Prevenir backspace en navegación
        if (event.key === 'Backspace' && event.target.tagName !== 'INPUT') {
            event.preventDefault();
        }
    });
    
    // ===================================
    // API PÚBLICA (para uso futuro)
    // ===================================
    
    // Exponer funciones públicas para uso externo si es necesario
    window.BarbarLernwerk = {
        navigateTo: navigateToSection,
        getCurrentSection: () => currentSection,
        refreshDate: updateRandomDate
    };
    
    // ===================================
    // INICIALIZAR APLICACIÓN
    // ===================================
    
    // Iniciar la aplicación cuando todo esté listo
    initializeApp();
    
    // Mensaje de bienvenida en la consola
    console.log('%c🎨 BARBAR LERNWERK', 'font-size: 20px; font-weight: bold; color: #1a3a52;');
    console.log('%cSingle Page Application con estética Apple', 'font-size: 12px; color: #666;');
    console.log('Usa BarbarLernwerk.navigateTo("seccion") para navegar programáticamente');
});

/**
 * ===================================
 * COMENTARIOS ADICIONALES PARA APRENDIZAJE
 * ===================================
 * 
 * SINTAXIS JAVASCRIPT UTILIZADA:
 * 
 * 1. **Arrow Functions**: () => {} - Funciones cortas con this léxico
 * 2. **Template Literals**: `` - Cadenas con interpolación de variables
 * 3. **Destructuring**: const {a, b} = obj - Extraer propiedades de objetos
 * 4. **Spread Operator**: ...array - Expandir elementos
 * 5. **Async/Await**: Para operaciones asíncronas (futuro uso)
 * 6. **Modules**: import/export (cuando se migre a módulos)
 * 
 * CONCEPTOS DOM:
 * 
 * 1. **querySelectorAll**: Selecciona múltiples elementos
 * 2. **addEventListener**: Registra eventos en elementos
 * 3. **classList**: Manipula clases CSS
 * 4. **dataset**: Accede a atributos data-*
 * 5. **DOMContentLoaded**: Evento que se dispara cuando el DOM está listo
 * 
 * BUENAS PRÁCTICAS:
 * 
 * 1. **Funciones puras**: Sin efectos secundarios cuando es posible
 * 2. **Nombres descriptivos**: Funciones y variables claras
 * 3. **Comentarios JSDoc**: Documentación de funciones
 * 4. **Manejo de errores**: Validaciones y try/catch
 * 5. **Performance**: Evitar manipulaciones innecesarias del DOM
 */
