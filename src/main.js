import { MapEngine } from './js/core/map-engine.js';
import { loadObjects } from './js/objects/object-loader.js';
import { LayerManager } from './js/core/layer-manager.js';
import { HistoryManager } from './js/core/history-manager.js';
import { createSidebar } from './js/ui/sidebar.js';
import { createZonesPanel } from './js/ui/zones-panel.js';
import { DrawingTool } from './js/tools/drawing.js';
import { TacticalTools } from './js/tools/tactical-features.js';
import { ShapeTools } from './js/tools/shapes.js';
import { ZonesTool } from './js/tools/zones.js';
import { AirplaneTool } from './js/tools/airplane.js';
import { RotationTool } from './js/tools/rotation.js';
import { SelectionTool } from './js/tools/selection.js';
import { createToolbar } from './js/ui/toolbar.js';
import { setupFullscreen } from './js/ui/controls.js';
import { ProjectStorage } from './js/core/storage.js';

const engine = new MapEngine('map-container');
const layerManager = new LayerManager();
const historyManager = new HistoryManager();
const projectStorage = new ProjectStorage();

// Desactivar menú contextual en el mapa para usar clic derecho en rutas/dibujo
document.getElementById('map-container').addEventListener('contextmenu', (e) => e.preventDefault());

window.isTacticalToolActive = false;

engine.loadMap('map_assets/PC_minimap_bermuda.png').then(async (sprite) => {
    const drawingTool = new DrawingTool(engine.world, historyManager);
    const shapeTools = new ShapeTools(engine.world, historyManager);
    const zonesTool = new ZonesTool(engine.world, sprite.width, sprite.height, historyManager);
    const airplaneTool = new AirplaneTool(engine.world, historyManager);
    const rotationTool = new RotationTool(engine.world, historyManager);
    const selectionTool = new SelectionTool(engine.world, historyManager, zonesTool);
    const tacticalTools = new TacticalTools(drawingTool, engine.world, engine.app, sprite);

    shapeTools.bindEvents(engine.app.stage, engine.world);
    zonesTool.bindEvents(engine.app.stage, engine.world);
    airplaneTool.bindEvents(engine.app.stage, engine.world);
    rotationTool.bindEvents(engine.app.stage, engine.world);
    selectionTool.bindEvents(engine.app.stage, engine.world);

    const { deactivateForZone } = createToolbar({
        drawingTool,
        tacticalTools,
        shapeTools,
        airplaneTool,
        rotationTool,
        selectionTool,
        zonesTool,
        historyManager
    });

    createZonesPanel(zonesTool, deactivateForZone);
    setupFullscreen();

    // Controles de zoom en la barra derecha
    const toolbarSection = document.getElementById('toolbar-section');

    const btnZoomIn = document.createElement('button');
    btnZoomIn.textContent = '+';
    btnZoomIn.title = 'Zoom In';
    btnZoomIn.className = 'zoom-btn';
    btnZoomIn.onclick = () => {
        const currentScale = engine.world.scale.x;
        engine.world.scale.set(Math.min(currentScale * 1.25, 5));
    };

    const btnZoomOut = document.createElement('button');
    btnZoomOut.textContent = '-';
    btnZoomOut.title = 'Zoom Out';
    btnZoomOut.className = 'zoom-btn';
    btnZoomOut.onclick = () => {
        const currentScale = engine.world.scale.x;
        engine.world.scale.set(Math.max(currentScale / 1.25, 0.2));
    };

    const btnResetView = document.createElement('button');
    btnResetView.textContent = 'Restablecer vista';
    btnResetView.title = 'Restablecer vista';
    btnResetView.className = 'zoom-btn';
    btnResetView.onclick = () => {
        const scale = Math.min(
            engine.app.screen.width / sprite.width,
            engine.app.screen.height / sprite.height
        );
        engine.world.scale.set(scale);
        engine.world.x = (engine.app.screen.width - sprite.width * scale) / 2;
        engine.world.y = (engine.app.screen.height - sprite.height * scale) / 2;
    };

    toolbarSection.appendChild(btnZoomIn);
    toolbarSection.appendChild(btnZoomOut);
    toolbarSection.appendChild(btnResetView);

    // Cargar objetos JSON y registrar capas de objetos + capas tácticas
    const { categoryContainers, objectCounts } = await loadObjects(engine.app, engine.world, sprite.width, sprite.height);

    categoryContainers.forEach((container, name) => layerManager.addLayer(name, container));
    layerManager.addLayer('dibujos', drawingTool.layer);
    layerManager.addLayer('figuras', shapeTools.layer);
    layerManager.addLayer('peligro', shapeTools.dangerLayer);
    layerManager.addLayer('avión', airplaneTool.layer);
    layerManager.addLayer('zonas', zonesTool.layer);
    layerManager.addLayer('rotación', rotationTool.layer);

    const allLayersForSidebar = new Map(categoryContainers);
    allLayersForSidebar.set('dibujos', drawingTool.layer);
    allLayersForSidebar.set('figuras', shapeTools.layer);
    allLayersForSidebar.set('peligro', shapeTools.dangerLayer);
    allLayersForSidebar.set('avión', airplaneTool.layer);
    allLayersForSidebar.set('zonas', zonesTool.layer);
    allLayersForSidebar.set('rotación', rotationTool.layer);

    createSidebar(layerManager, allLayersForSidebar, objectCounts);

    layerManager.setOnToggleCallback(() => {
        projectStorage.saveProject(engine, layerManager);
    });

    let isDrawing = false;
    window.addEventListener('toggle-drawing', (e) => {
        isDrawing = e.detail;
    });

    engine.app.stage.on('pointerdown', (e) => {
        if (e.target && e.target !== engine.world && !engine.world.contains(e.target)) return;
        if (isDrawing && e.button === 0) {
            const pos = e.data.getLocalPosition(engine.world);
            drawingTool.startDrawing(pos.x, pos.y);
        }
    });
    engine.app.stage.on('pointermove', (e) => {
        if (!isDrawing) return;
        if (e.target && e.target !== engine.world && !engine.world.contains(e.target)) return;
        const pos = e.data.getLocalPosition(engine.world);
        drawingTool.draw(pos.x, pos.y);
    });
    engine.app.stage.on('pointerup', () => {
        drawingTool.stopDrawing();
        projectStorage.saveProject(engine, layerManager);
    });
});
