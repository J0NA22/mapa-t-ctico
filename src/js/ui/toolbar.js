import * as PIXI from 'pixi.js';

/**
 * Añade la funcionalidad de pantalla completa a la aplicación.
 */
export function setupFullscreen() {
    const btnFullscreen = document.createElement('button');
    btnFullscreen.textContent = '<>';
    btnFullscreen.title = 'Pantalla Completa';
    btnFullscreen.onclick = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };
    btnFullscreen.style.position = 'absolute';
    btnFullscreen.style.top = '8px';
    btnFullscreen.style.right = '8px';
    btnFullscreen.style.width = '32px';
    btnFullscreen.style.height = '32px';
    btnFullscreen.style.fontSize = '20px';
    btnFullscreen.style.background = '#1e1e1e';
    btnFullscreen.style.color = '#fff';
    btnFullscreen.style.border = 'none';
    btnFullscreen.style.borderRadius = '4px';
    btnFullscreen.style.cursor = 'pointer';
    document.getElementById('map-container').parentElement.style.position = 'relative';
    document.getElementById('map-container').parentElement.appendChild(btnFullscreen);
}

/**
 * Aplica el mismo tamaño a todos los botones principales del sidebar.
 */
function aplicarEstiloSidebar(btn) {
    Object.assign(btn.style, {
        boxSizing: 'border-box',
        width: '100%',
        height: '44px',
        minHeight: '44px',
        margin: '0',
        padding: '0 12px',
        fontSize: '15px',
        fontWeight: 'bold',
        textAlign: 'left'
    });
}

/**
 * Crea la barra de herramientas táctica unificada.
 */
export function createToolbar({
    drawingTool,
    tacticalTools,
    shapeTools,
    airplaneTool,
    rotationTool,
    selectionTool,
    zonesTool,
    historyManager
}) {
    const toolbarSection = document.getElementById('toolbar-section');
    toolbarSection.innerHTML = '';

    // Sin relleno lateral, para que tenga el mismo ancho que las secciones de arriba
    Object.assign(toolbarSection.style, {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        padding: '0',
        margin: '0'
    });

    let activeToolName = null;
    const toolButtons = {};

    const updateActiveState = (name) => {
        // Desactivar todas las herramientas antes de activar la nueva
        drawingTool.stopDrawing();
        window.dispatchEvent(new CustomEvent('toggle-drawing', { detail: false }));
        shapeTools.setActiveTool(null);
        airplaneTool.setActive(false);
        rotationTool.setActive(false);
        selectionTool.setMode(null);
        if (name !== 'zone') {
            zonesTool.cancelPlacing();
        }

        if (activeToolName === name) {
            activeToolName = null;
        } else {
            activeToolName = name;
        }

        window.isTacticalToolActive = !!activeToolName;

        Object.entries(toolButtons).forEach(([key, btn]) => {
            btn.style.background = key === activeToolName ? '#0055ff' : '#2a2a2a';
        });

        if (activeToolName === 'select') {
            selectionTool.setMode('select');
        } else if (activeToolName === 'eraser') {
            selectionTool.setMode('eraser');
        } else if (activeToolName === 'draw') {
            window.dispatchEvent(new CustomEvent('toggle-drawing', { detail: true }));
        } else if (activeToolName === 'danger') {
            shapeTools.setActiveTool('danger');
        } else if (activeToolName === 'airplane') {
            airplaneTool.setActive(true);
        } else if (activeToolName === 'rotation') {
            rotationTool.setActive(true);
        } else if (['line', 'arrow', 'rect', 'circle'].includes(activeToolName)) {
            shapeTools.setActiveTool(activeToolName);
        }
    };

    // Permitir que Zonas desactive otras herramientas al activarse
    const deactivateForZone = (activating) => {
        if (activating) {
            activeToolName = 'zone';
            updateActiveState('zone');
            // updateActiveState toggles if same name, so ensure 'zone' stays active
            activeToolName = 'zone';
            window.isTacticalToolActive = true;
        } else {
            activeToolName = null;
            window.isTacticalToolActive = false;
        }
    };

    const addToolBtn = (id, label) => {
        const btn = document.createElement('button');
        btn.textContent = label;
        btn.onclick = () => updateActiveState(id);
        toolButtons[id] = btn;
        toolbarSection.appendChild(btn);
        return btn;
    };

    // --- BOTONES DE CONTROL EN PARTE SUPERIOR DERECHA DEL MAPA ---
    const mapContainer = document.getElementById('map-container');
    const mapWrapper = mapContainer.parentElement;
    mapWrapper.style.position = 'relative';
    mapWrapper.style.width = '100%';
    mapWrapper.style.height = '100%';

    // Botón Zoom In (+)
    const btnZoomIn = document.createElement('button');
    btnZoomIn.textContent = '+';
    btnZoomIn.title = 'Zoom In';
    btnZoomIn.style.position = 'absolute';
    btnZoomIn.style.top = '8px';
    btnZoomIn.style.right = '48px';
    btnZoomIn.style.width = '32px';
    btnZoomIn.style.height = '32px';
    btnZoomIn.style.fontSize = '16px';
    btnZoomIn.style.fontWeight = 'bold';
    btnZoomIn.style.background = '#1e1e1e';
    btnZoomIn.style.color = '#fff';
    btnZoomIn.style.border = 'none';
    btnZoomIn.style.borderRadius = '4px';
    btnZoomIn.style.cursor = 'pointer';
    btnZoomIn.style.display = 'flex';
    btnZoomIn.style.alignItems = 'center';
    btnZoomIn.style.justifyContent = 'center';
    mapWrapper.appendChild(btnZoomIn);

    // Botón Zoom Out (-)
    const btnZoomOut = document.createElement('button');
    btnZoomOut.textContent = '-';
    btnZoomOut.title = 'Zoom Out';
    btnZoomOut.style.position = 'absolute';
    btnZoomOut.style.top = '8px';
    btnZoomOut.style.right = '16px';
    btnZoomOut.style.width = '32px';
    btnZoomOut.style.height = '32px';
    btnZoomOut.style.fontSize = '16px';
    btnZoomOut.style.fontWeight = 'bold';
    btnZoomOut.style.background = '#1e1e1e';
    btnZoomOut.style.color = '#fff';
    btnZoomOut.style.border = 'none';
    btnZoomOut.style.borderRadius = '4px';
    btnZoomOut.style.cursor = 'pointer';
    btnZoomOut.style.display = 'flex';
    btnZoomOut.style.alignItems = 'center';
    btnZoomOut.style.justifyContent = 'center';
    mapWrapper.appendChild(btnZoomOut);

    // Botón Pantalla Completa (<>)
    const btnFullscreen = document.createElement('button');
    btnFullscreen.textContent = '<>';
    btnFullscreen.title = 'Pantalla Completa';
    btnFullscreen.style.position = 'absolute';
    btnFullscreen.style.top = '8px';
    btnFullscreen.style.right = '-40px';
    btnFullscreen.style.width = '32px';
    btnFullscreen.style.height = '32px';
    btnFullscreen.style.fontSize = '16px';
    btnFullscreen.style.background = '#1e1e1e';
    btnFullscreen.style.color = '#fff';
    btnFullscreen.style.border = 'none';
    btnFullscreen.style.borderRadius = '4px';
    btnFullscreen.style.cursor = 'pointer';
    btnFullscreen.style.display = 'flex';
    btnFullscreen.style.alignItems = 'center';
    btnFullscreen.style.justifyContent = 'center';
    mapWrapper.appendChild(btnFullscreen);

    btnFullscreen.onclick = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };

    // --- FILA DE DESHACER / REHACER ---
    const historyRow = document.createElement('div');
    historyRow.style.display = 'flex';
    historyRow.style.gap = '6px';
    historyRow.style.width = '100%';

    const btnUndo = document.createElement('button');
    btnUndo.textContent = '↶ Deshacer';
    btnUndo.style.flex = '1';
    btnUndo.onclick = () => historyManager.undo();

    const btnRedo = document.createElement('button');
    btnRedo.textContent = '↷ Rehacer';
    btnRedo.style.flex = '1';
    btnRedo.onclick = () => historyManager.redo();

    const syncHistoryBtns = () => {
        btnUndo.disabled = !historyManager.canUndo();
        btnRedo.disabled = !historyManager.canRedo();
        btnUndo.style.opacity = btnUndo.disabled ? '0.45' : '1';
        btnRedo.style.opacity = btnRedo.disabled ? '0.45' : '1';
    };
    historyManager.onChange(syncHistoryBtns);
    syncHistoryBtns();

    historyRow.appendChild(btnUndo);
    historyRow.appendChild(btnRedo);

    // --- CONTROLES FIGURAS (debajo del botón de figuras en sidebar) ---
    // Se crea la sección de figuras en createSidebar, aquí solo referenciamos

    // Herramientas principales (orden solicitado)
    addToolBtn('airplane', 'Trayectoria Avión');
    addToolBtn('danger', 'Marcador Peligro');
    addToolBtn('rotation', 'Ruta de Rotación');

    // Desplegable de Figuras (en su propia sección del sidebar, debajo de Zonas)
    const figuresSection = document.getElementById('figures-section');
    const figuresWrapper = document.createElement('div');

    const btnFigures = document.createElement('button');
    btnFigures.textContent = 'Figuras ▼';
    btnFigures.style.fontWeight = 'bold';
    btnFigures.style.background = '#1e1e1e';
    btnFigures.style.color = '#fff';
    btnFigures.style.width = '100%';
    btnFigures.style.textAlign = 'left';
    btnFigures.style.padding = '10px';
    btnFigures.className = 'sidebar-dropdown-btn';

    const figuresDropdown = document.createElement('div');
    figuresDropdown.style.display = 'none';
    figuresDropdown.style.flexDirection = 'column';
    figuresDropdown.style.gap = '6px';
    figuresDropdown.style.marginTop = '8px';

    let dropdownOpen = false;
    btnFigures.onclick = () => {
        dropdownOpen = !dropdownOpen;
        figuresDropdown.style.display = dropdownOpen ? 'flex' : 'none';
        btnFigures.textContent = dropdownOpen ? 'Figuras ▲' : 'Figuras ▼';
    };

    const shapeToolsList = [
        { id: 'line', label: 'Línea' },
        { id: 'arrow', label: 'Flecha' },
        { id: 'rect', label: 'Rectángulo' },
        { id: 'circle', label: 'Círculo' }
    ];

    shapeToolsList.forEach(t => {
        const sBtn = document.createElement('button');
        sBtn.textContent = t.label;
        sBtn.style.width = '100%';
        sBtn.onclick = () => updateActiveState(t.id);
        toolButtons[t.id] = sBtn;
        figuresDropdown.appendChild(sBtn);
    });

    // Controles de estilo (Grosor ampliado hasta 60 y Color)
    const hr = document.createElement('hr');
    hr.style.borderColor = 'rgba(255,255,255,0.1)';
    hr.style.margin = '4px 0';
    figuresDropdown.appendChild(hr);

    const lblThick = document.createElement('label');
    lblThick.textContent = 'Grosor: 4px';
    lblThick.style.fontSize = '0.8rem';

    const inThick = document.createElement('input');
    inThick.type = 'range';
    inThick.min = '1';
    inThick.max = '60';
    inThick.value = '4';
    inThick.oninput = (e) => {
        const val = e.target.value;
        lblThick.textContent = `Grosor: ${val}px`;
        shapeTools.setThickness(val);
        drawingTool.setThickness(val);
        rotationTool.setThickness(val);
    };
    figuresDropdown.appendChild(lblThick);
    figuresDropdown.appendChild(inThick);

    const lblColor = document.createElement('label');
    lblColor.textContent = 'Color:';
    lblColor.style.fontSize = '0.8rem';

    const inColor = document.createElement('input');
    inColor.type = 'color';
    inColor.value = '#ffffff';
    inColor.oninput = (e) => {
        shapeTools.setColor(e.target.value);
        drawingTool.setColor(e.target.value);
        rotationTool.setColor(e.target.value);
    };
    figuresDropdown.appendChild(lblColor);
    figuresDropdown.appendChild(inColor);

    figuresWrapper.appendChild(btnFigures);
    figuresWrapper.appendChild(figuresDropdown);
    figuresSection.appendChild(figuresWrapper);

    // Limpiar y Exportar
    const btnClear = document.createElement('button');
    btnClear.textContent = 'Limpiar Todo';
    btnClear.onclick = () => {
        drawingTool.clear();
        shapeTools.clear();
        airplaneTool.clear();
        rotationTool.clear();
        zonesTool.clear();
        historyManager.clear();
    };
    toolbarSection.appendChild(btnClear);

    const btnExport = document.createElement('button');
    btnExport.textContent = 'Exportar PNG';
    btnExport.onclick = () => tacticalTools.exportToPNG();
    toolbarSection.appendChild(btnExport);

    // "Restablecer vista" y "Pantalla Completa" se crean fuera de esta función.
    // Se espera un ciclo para que existan, se mueven en orden y al final
    // se coloca la fila de Deshacer / Rehacer.
    setTimeout(() => {
        const botones = Array.from(document.querySelectorAll('button'));

        ['restablecer vista', 'pantalla completa'].forEach(texto => {
            const btn = botones.find(b => b.textContent.trim().toLowerCase() === texto);
            if (btn) toolbarSection.appendChild(btn);
            else console.warn(`No se encontró el botón "${texto}"`);
        });

        toolbarSection.appendChild(historyRow);

        document
            .querySelectorAll('#toolbar-section button, .sidebar-dropdown-btn')
            .forEach(aplicarEstiloSidebar);

        // Deshacer y Rehacer comparten la fila, con el texto centrado
        [btnUndo, btnRedo].forEach(b => (b.style.textAlign = 'center'));
    }, 0);

    // Atajos de teclado (Ctrl+Z, Ctrl+Y, D)
    window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
            e.preventDefault();
            if (e.shiftKey) historyManager.redo();
            else historyManager.undo();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
            e.preventDefault();
            historyManager.redo();
        } else if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey) {
            updateActiveState('draw');
        }
    });

    return { deactivateForZone };
}