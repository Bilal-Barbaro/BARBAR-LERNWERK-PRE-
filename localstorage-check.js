// ===================================
// VERIFICADOR DE LOCALSTORAGE
// ===================================

// Función para verificar el estado del localStorage
function checkLocalStorageStatus() {
    console.log('🔍 Verificando estado del localStorage...');
    
    // Verificar si localStorage está disponible
    if (typeof Storage === "undefined") {
        console.error('❌ localStorage no está disponible en este navegador');
        return false;
    }
    
    console.log('✅ localStorage está disponible');
    
    // Revisar claves existentes
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const value = localStorage.getItem(key);
        keys.push({ key, value });
        console.log(`📋 Clave: ${key}, Valor: ${value}`);
    }
    
    // Verificar específicamente el sistema ABLAGE
    const ablageData = localStorage.getItem('ablage_projects');
    if (ablageData) {
        try {
            const projects = JSON.parse(ablageData);
            console.log('✅ Sistema ABLAGE encontrado con', projects.length, 'proyectos');
            console.log('📁 Proyectos:', projects);
        } catch (error) {
            console.error('❌ Error parseando datos de ABLAGE:', error);
        }
    } else {
        console.log('ℹ️ No hay datos de ABLAGE en localStorage aún');
    }
    
    // Verificar otros datos posibles
    const otherKeys = keys.filter(k => k.key !== 'ablage_projects');
    if (otherKeys.length > 0) {
        console.log('📊 Otras claves encontradas:', otherKeys);
    } else {
        console.log('ℹ️ No hay otras claves en localStorage');
    }
    
    return {
        available: true,
        totalKeys: localStorage.length,
        keys: keys,
        hasAblageData: !!ablageData
    };
}

// Función para probar el localStorage
function testLocalStorage() {
    console.log('🧪 Probando localStorage...');
    
    try {
        // Probar escritura
        const testKey = 'test_' + Date.now();
        const testValue = 'localStorage funciona correctamente';
        localStorage.setItem(testKey, testValue);
        
        // Probar lectura
        const retrieved = localStorage.getItem(testKey);
        
        if (retrieved === testValue) {
            console.log('✅ Prueba de escritura/lectura exitosa');
            
            // Limpiar
            localStorage.removeItem(testKey);
            return true;
        } else {
            console.error('❌ La prueba de lectura falló');
            return false;
        }
    } catch (error) {
        console.error('❌ Error en la prueba de localStorage:', error);
        return false;
    }
}

// Ejecutar verificación al cargar
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Iniciando verificación de localStorage...');
    
    const status = checkLocalStorageStatus();
    const testResult = testLocalStorage();
    
    // Mostrar resumen en consola
    console.log('📊 RESUMEN DE LOCALSTORAGE:');
    console.log('📍 Disponible:', status.available);
    console.log('🔑 Total de claves:', status.totalKeys);
    console.log('📁 Datos ABLAGE:', status.hasAblageData ? 'Sí' : 'No');
    console.log('✅ Prueba funcional:', testResult ? 'Sí' : 'No');
    
    // Crear panel visual de estado
    const statusPanel = document.createElement('div');
    statusPanel.style.cssText = `
        position: fixed;
        top: 10px;
        left: 10px;
        background: #2ecc71;
        color: white;
        padding: 10px 15px;
        border-radius: 8px;
        font-family: monospace;
        font-size: 12px;
        z-index: 9999;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    
    statusPanel.innerHTML = `
        <div>📊 LOCALSTORAGE STATUS</div>
        <div>🔑 Claves: ${status.totalKeys}</div>
        <div>📁 ABLAGE: ${status.hasAblageData ? '✅' : '❌'}</div>
        <div>✅ Test: ${testResult ? '✅' : '❌'}</div>
    `;
    
    document.body.appendChild(statusPanel);
    
    // Ocultar panel después de 5 segundos
    setTimeout(() => {
        if (statusPanel.parentNode) {
            statusPanel.remove();
        }
    }, 5000);
    
    console.log('🎉 Verificación completada. Panel visible por 5 segundos.');
});

// Exportar funciones para uso manual
window.checkLocalStorage = checkLocalStorageStatus;
window.testLocalStorage = testLocalStorage;
