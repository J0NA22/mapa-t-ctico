const TOOL_LABELS = {
    select: 'Seleccionar / Mover',
    draw: 'Dibujo libre',
    line: 'Línea',
    arrow: 'Flecha',
    rect: 'Rectángulo',
    circle: 'Círculo',
    eraser: 'Borrador',
    airplane: 'Trayectoria avión',
    danger: 'Marcador peligro',
    rotation: 'Ruta de rotación'
};

const TOOLS_WITH_STYLE = new Set(['draw', 'line', 'arrow', 'rect', 'circle', 'rotation']);

/**
 * Conecta la barra lateral izquierda (.leftbar) y el popover de ajustes (#toolPop)
 * con todas las herramientas tácticas del proyecto.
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
    const toolButtons = Array.from(document.querySelectorAll('.rail-btn[data-tool]'));
    const pop = document.getElementById('toolPop');
    const popTitle = document.getElementById('popTitle');
    const popClose = document.getElementById('popClose');
    const thicknessInput = document.getElementById('thickness');
    const thicknessValue = document.getElementById('thicknessValue');
    const customColorInput = document.getElementById('customColor');
    const swatches = Array.from(document.querySelectorAll('.color-swatch'));

    let activeToolName = null;

    const applyColor = (hex) => {
        shapeTools.setColor(hex);
        drawingTool.setColor(hex);
        rotationTool.setColor(hex);
    };

    const applyThickness = (val) => {
        thicknessValue.textContent = `${val} px`;
        shapeTools.setThickness(val);
        drawingTool.setThickness(val);
        rotationTool.setThickness(val);
    };

    // Sincronizar valores iniciales
    applyColor(customColorInput.value);
    applyThickness(thicknessInput.value);

    const setActiveTool = (name) => {
        // Desactivar herramientas previas
        drawingTool.stopDrawing();
        window.dispatchEvent(new CustomEvent('toggle-drawing', { detail: false }));
        shapeTools.setActiveTool(null);
        airplaneTool.setActive(false);
        rotationTool.setActive(false);
        selectionTool.setMode(null);
        if (name !== 'zone') {
            zonesTool.cancelPlacing();
        }

        activeToolName = activeToolName === name ? null : name;
        window.isTacticalToolActive = !!activeToolName;

        toolButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === activeToolName);
        });

        // Mostrar popover de ajustes solo para herramientas con grosor/color
        if (activeToolName && TOOLS_WITH_STYLE.has(activeToolName)) {
            popTitle.textContent = TOOL_LABELS[activeToolName] || activeToolName;
            pop.classList.add('open');
        } else {
            pop.classList.remove('open');
        }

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

    const deactivateForZone = (activating) => {
        if (activating) {
            drawingTool.stopDrawing();
            window.dispatchEvent(new CustomEvent('toggle-drawing', { detail: false }));
            shapeTools.setActiveTool(null);
            airplaneTool.setActive(false);
            rotationTool.setActive(false);
            selectionTool.setMode(null);
            toolButtons.forEach(btn => btn.classList.remove('active'));
            pop.classList.remove('open');
            activeToolName = 'zone';
            window.isTacticalToolActive = true;
        } else if (activeToolName === 'zone') {
            activeToolName = null;
            window.isTacticalToolActive = false;
        }
    };

    toolButtons.forEach(btn => {
        btn.addEventListener('click', () => setActiveTool(btn.dataset.tool));
    });

    popClose.addEventListener('click', () => {
        pop.classList.remove('open');
    });

    thicknessInput.addEventListener('input', (e) => applyThickness(e.target.value));

    swatches.forEach(s => {
        s.addEventListener('click', () => {
            swatches.forEach(x => x.classList.remove('chosen'));
            s.classList.add('chosen');
            customColorInput.value = s.dataset.color;
            applyColor(s.dataset.color);
        });
    });

    customColorInput.addEventListener('input', (e) => {
        swatches.forEach(x => x.classList.remove('chosen'));
        applyColor(e.target.value);
    });

    // Botones de acción inferior en .leftbar
    const btnUndo = document.getElementById('undo');
    const btnRedo = document.getElementById('redo');
    const btnClear = document.getElementById('clear');
    const btnExport = document.getElementById('export');

    const syncHistoryBtns = () => {
        if (btnUndo) btnUndo.disabled = !historyManager.canUndo();
        if (btnRedo) btnRedo.disabled = !historyManager.canRedo();
    };
    historyManager.onChange(syncHistoryBtns);
    syncHistoryBtns();

    btnUndo?.addEventListener('click', () => historyManager.undo());
    btnRedo?.addEventListener('click', () => historyManager.redo());
    btnClear?.addEventListener('click', () => {
        drawingTool.clear();
        shapeTools.clear();
        airplaneTool.clear();
        rotationTool.clear();
        zonesTool.clear();
        historyManager.clear();
        activeToolName = null;
        window.isTacticalToolActive = false;
        toolButtons.forEach(btn => btn.classList.remove('active'));
        pop.classList.remove('open');
    });
    btnExport?.addEventListener('click', () => tacticalTools.exportToPNG());

    // Atajos de teclado
    window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
            e.preventDefault();
            if (e.shiftKey) historyManager.redo();
            else historyManager.undo();
        } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
            e.preventDefault();
            historyManager.redo();
        } else if ((e.key === 'd' || e.key === 'D') && !e.ctrlKey && !e.metaKey) {
            setActiveTool('draw');
        }
    });

    return { deactivateForZone };
}
