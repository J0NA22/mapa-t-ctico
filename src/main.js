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

// Configuración de mapas: imagen + JSON de puntos por mapa
const MAPS = {
    'Bermuda': { image: 'map_assets/PC_minimap_bermuda.png', json: 'json/bermuda_points.json' },
    'Purgatorio': { image: 'map_assets/PC_minimap_Purgatorio.png', json: 'json/purgatorio_points.json' },
    'Kalahari': { image: 'map_assets/PC_minimap_Kalahari.png', json: 'json/kalahari_points.json' },
    'Nexterra': { image: 'map_assets/PC_minimap_Nexterra.png', json: 'json/nexterra_points.json' },
    'Solara': { image: 'map_assets/PC_minimap_Solara.png', json: 'json/solara_points.json' }
};
let currentMapName = 'Bermuda';

// Estado compartido entre mapas
let currentSprite = null;
let objectContainers = []; // Contenedores de categorías actuales (para limpiar al cambiar)

// Cargar objetos de un mapa y reconstruir el sidebar de capas
async function loadMapObjects(sprite, mapName) {
    // Capturar contenedores actuales para destruirlos después
    const previousContainers = Array.from(layerManager.layers.values());

    layerManager.layers.clear();

    const { categoryContainers, objectCounts, hasData } = await loadObjects(
        engine.app, engine.world, sprite.width, sprite.height, MAPS[mapName].json
    );

    if (!hasData) {
        // JSON sin datos: limpiar todas las capas del mundo
        previousContainers.forEach((container) => {
            if (container.parent) {
                engine.world.removeChild(container);
                container.destroy();
            }
        });
        layerManager.layers.clear();
        // Limpiar categoryContainers y objectContainers para que el sidebar no muestre botones fantasma
        categoryContainers.clear();
        objectContainers = [];
        console.log('No hay capas para cargar: JSON vacío');
    } else {
        // Destruir contenedores del mapa anterior antes de añadir los nuevos
        previousContainers.forEach((container) => {
            if (container.parent) {
                engine.world.removeChild(container);
                container.destroy();
            }
        });
        categoryContainers.forEach((container, name) => {
            layerManager.addLayer(name, container);
            objectContainers.push(container);
        });
    }

    const allLayersForSidebar = new Map(categoryContainers);
    createSidebar(layerManager, allLayersForSidebar, objectCounts, switchMap, currentMapName);
}

// Cambiar de mapa: nueva imagen, nuevas capas, vista restablecida
async function switchMap(mapName) {
    const sprite = await engine.loadMap(MAPS[mapName].image);
    currentMapName = mapName;
    currentSprite = sprite;

    // Actualizar dimensiones del mapa en las herramientas que las usan
    zonesTool.mapWidth = sprite.width;
    zonesTool.mapHeight = sprite.height;

    await loadMapObjects(sprite, mapName);

    // Guardar el nuevo estado
    projectStorage.saveProject(engine, layerManager);
}

engine.loadMap(MAPS['Bermuda'].image).then(async (sprite) => {
    currentSprite = sprite;
    const drawingTool = new DrawingTool(engine.world, historyManager);
    const shapeTools = new ShapeTools(engine.world, historyManager);
    const zonesTool = new ZonesTool(engine.world, sprite.width, sprite.height, historyManager);
    const airplaneTool = new AirplaneTool(engine.world, sprite);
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

    // Cargar objetos del mapa inicial y registrar capas
    const { categoryContainers, objectCounts } = await loadObjects(
        engine.app, engine.world, sprite.width, sprite.height, MAPS['Bermuda'].json
    );
    categoryContainers.forEach((container, name) => {
        layerManager.addLayer(name, container);
        objectContainers.push(container);
    });

    createSidebar(layerManager, new Map(categoryContainers), objectCounts, switchMap, currentMapName);

    // Botón Restablecer Vista (al final del toolbar-section)
    const toolbarSection = document.getElementById('toolbar-section');
    const btnResetView = document.createElement('button');
    btnResetView.textContent = 'Restablecer vista';
    btnResetView.title = 'Restablecer vista';
    btnResetView.style.width = '100%';
    btnResetView.onclick = () => {
        const s = currentSprite || sprite;
        const scale = Math.min(
            engine.app.screen.width / s.width,
            engine.app.screen.height / s.height
        );
        engine.world.scale.set(scale);
        engine.world.x = (engine.app.screen.width - s.width * scale) / 2;
        engine.world.y = (engine.app.screen.height - s.height * scale) / 2;
    };
    toolbarSection.appendChild(btnResetView);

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
        const pos = e.data.getLocalPosition(engine.world);
        drawingTool.draw(pos.x, pos.y);
    });
    engine.app.stage.on('pointerup', () => {
        drawingTool.stopDrawing();
        projectStorage.saveProject(engine, layerManager);
    });
});

// Atajo global para el cambio de mapa (usado por el sidebar)
window.switchMap = switchMap;
