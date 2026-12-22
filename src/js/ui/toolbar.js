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

    // Fila de Deshacer / Rehacer
    const historyRow = document.createElement('div');
    historyRow.style.display = 'flex';
    historyRow.style.gap = '6px';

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
    toolbarSection.appendChild(historyRow);

    // Herramientas principales
    addToolBtn('select', 'Seleccionar / Mover');
    addToolBtn('draw', 'Dibujo Libre (D)');
    addToolBtn('eraser', 'Borrador');
    addToolBtn('danger', 'Marcador Peligro');
    addToolBtn('airplane', 'Trayectoria Avión');
    addToolBtn('rotation', 'Ruta de Rotación');

    // Desplegable de Figuras
    const figuresWrapper = document.createElement('div');
    figuresWrapper.style.position = 'relative';

    const btnFigures = document.createElement('button');
    btnFigures.textContent = 'Figuras ▼';
    btnFigures.style.width = '100%';

    const figuresDropdown = document.createElement('div');
    figuresDropdown.style.display = 'none';
    figuresDropdown.style.flexDirection = 'column';
    figuresDropdown.style.gap = '6px';
    figuresDropdown.style.marginTop = '6px';
    figuresDropdown.style.padding = '8px';
    figuresDropdown.style.background = 'rgba(18, 18, 18, 0.95)';
    figuresDropdown.style.border = '1px solid rgba(0, 255, 0, 0.3)';
    figuresDropdown.style.borderRadius = '6px';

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
    toolbarSection.appendChild(figuresWrapper);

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
