// ===================================
// SCRIPT DE RESTAURACIÓN DE BACKUP
// ===================================

// Este script sirve para restaurar el backup si algo se rompe
// NO EJECUTAR A MENOS QUE SEA NECESARIO

function restoreBackup() {
    if (confirm('⚠️ ¿Estás seguro de que quieres restaurar el backup?\n\nEsto reemplazará todos los archivos actuales con la versión del backup.')) {
        console.log('🔄 Iniciando restauración del backup...');
        
        // Lista de archivos que necesitan ser restaurados
        const files = [
            'index.html',
            'styles.css',
            'script-final.js',
            'script.js',
            'script-spa.js',
            'script-clean.js',
            'mindmap-enhanced.js',
            'mindmap-pro.js',
            'mindmap-interactive.js',
            'mindmap-editor.js',
            'mindmap-engine.js',
            'ablage-system.js'
        ];
        
        let restored = 0;
        let errors = [];
        
        files.forEach(file => {
            fetch(`./BARBAR-PRE-BACKUP/${file}`)
                .then(response => {
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    return response.text();
                })
                .then(content => {
                    // Crear blob y descargar
                    const blob = new Blob([content], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = file;
                    a.style.display = 'none';
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    
                    restored++;
                    console.log(`✅ ${file} restaurado`);
                    
                    if (restored === files.length) {
                        alert(`✅ ¡Restauración completada!\n\nSe han descargado ${restored} archivos.\nReemplaza los archivos actuales con los descargados.`);
                    }
                })
                .catch(error => {
                    errors.push(`${file}: ${error.message}`);
                    console.error(`❌ Error restaurando ${file}:`, error);
                });
        });
        
        if (errors.length > 0) {
            setTimeout(() => {
                alert(`❌ Errores en la restauración:\n\n${errors.join('\n')}`);
            }, 2000);
        }
    }
}

// Función para limpiar localStorage (si es necesario)
function clearLocalStorage() {
    if (confirm('🗑️ ¿Estás seguro de que quieres limpiar todo el localStorage?\n\nEsto eliminará todos los datos guardados.')) {
        localStorage.clear();
        console.log('🗑️ localStorage limpiado');
        alert('✅ localStorage limpiado. Recarga la página.');
    }
}

// Función para ver el estado actual del localStorage
function checkLocalStorage() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        data[key] = localStorage.getItem(key);
    }
    
    console.log('📊 Estado actual del localStorage:', data);
    
    // Mostrar en una alerta para fácil visualización
    const prettyData = JSON.stringify(data, null, 2);
    alert(`📊 Contenido del localStorage:\n\n${prettyData}`);
}

// Crear controles de emergencia (solo visible si se añade ?emergency=true a la URL)
if (window.location.search.includes('emergency=true')) {
    const emergencyPanel = document.createElement('div');
    emergencyPanel.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: #ff4444;
        color: white;
        padding: 15px;
        border-radius: 8px;
        z-index: 99999;
        font-family: monospace;
        font-size: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    
    emergencyPanel.innerHTML = `
        <h4>🚨 EMERGENCY PANEL</h4>
        <button onclick="restoreBackup()" style="margin: 2px; padding: 5px; background: #fff; color: #000; border: none; cursor: pointer;">🔄 Restore Backup</button><br>
        <button onclick="clearLocalStorage()" style="margin: 2px; padding: 5px; background: #fff; color: #000; border: none; cursor: pointer;">🗑️ Clear Storage</button><br>
        <button onclick="checkLocalStorage()" style="margin: 2px; padding: 5px; background: #fff; color: #000; border: none; cursor: pointer;">📊 Check Storage</button>
    `;
    
    document.body.appendChild(emergencyPanel);
    
    console.log('🚨 Emergency Panel activado. Añade ?emergency=true a la URL para verlo.');
}

console.log('🛡️ Script de restauración cargado. Añade ?emergency=true a la URL para acceder al panel de emergencia.');
