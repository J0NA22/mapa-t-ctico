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

// --- Controles de la barra superior (tema claro/oscuro y selector de mapa) ---
const modeToggle = document.getElementById('modeToggle');
if (modeToggle) {
    modeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light');
        modeToggle.textContent = document.body.classList.contains('light') ? '☾' : '☼';
    });
}

const mapSelect = document.getElementById('mapSelect');
const mapMenu = document.getElementById('mapMenu');
const mapNameEl = document.getElementById('mapName');
const mapHudEl = document.getElementById('mapHud');

if (mapSelect && mapMenu) {
    mapSelect.addEventListener('click', () => {
        mapMenu.classList.toggle('open');
        mapSelect.setAttribute('aria-expanded', mapMenu.classList.contains('open'));
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.map-select-wrap')) {
            mapMenu.classList.remove('open');
            mapSelect.setAttribute('aria-expanded', 'false');
        }
    });
}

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

    // --- Controles de zoom flotantes (.zoom-box) ---
    const btnZoomIn = document.getElementById('zoomIn');
    const btnZoomOut = document.getElementById('zoomOut');
    const btnZoomReset = document.getElementById('zoomReset');

    const centerMap = () => {
        const scale = Math.min(
            engine.app.screen.width / sprite.width,
            engine.app.screen.height / sprite.height
        );
        engine.world.scale.set(scale);
        engine.world.x = (engine.app.screen.width - sprite.width * scale) / 2;
        engine.world.y = (engine.app.screen.height - sprite.height * scale) / 2;
    };

    btnZoomIn?.addEventListener('click', () => {
        engine.world.scale.set(Math.min(engine.world.scale.x * 1.25, 5));
    });
    btnZoomOut?.addEventListener('click', () => {
        engine.world.scale.set(Math.max(engine.world.scale.x / 1.25, 0.2));
    });
    btnZoomReset?.addEventListener('click', centerMap);

    // Mapeo de cada mapa a su archivo JSON de objetos
    const MAP_JSON = {
        'PC_minimap_bermuda.png': 'json/bermuda_points.json',
        'PC_minimap_Purgatorio.png': 'json/purgatorio_points.json',
        'PC_minimap_Kalahari.png': 'json/kalahari_points.json',
        'PC_minimap_Nexterra.png': 'json/nexterra_points.json',
        'PC_minimap_Solara.png': 'json/solara_points.json'
    };

    let currentCategoryContainers = new Map();

    const loadMapObjects = async (jsonUrl) => {
        // Eliminar objetos y capas del mapa anterior
        currentCategoryContainers.forEach((container, name) => {
            if (container.parent) container.parent.removeChild(container);
            container.destroy({ children: true });
            layerManager.layers.delete(name);
        });
        currentCategoryContainers = new Map();

        const { categoryContainers, objectCounts } = await loadObjects(
            engine.app,
            engine.world,
            sprite.width,
            sprite.height,
            jsonUrl
        );

        categoryContainers.forEach((container, name) => layerManager.addLayer(name, container));
        currentCategoryContainers = categoryContainers;
        createSidebar(layerManager, currentCategoryContainers, objectCounts, 'layers-section');
    };

    // Selector de mapas (cambia la textura base, borra objetos anteriores y carga los del nuevo mapa)
    document.querySelectorAll('.map-option').forEach(opt => {
        opt.addEventListener('click', async () => {
            document.querySelectorAll('.map-option').forEach(x => x.classList.remove('selected'));
            opt.classList.add('selected');
            const label = opt.textContent.trim();
            const file = opt.dataset.map;
            if (mapNameEl) mapNameEl.textContent = label;
            if (mapHudEl) mapHudEl.textContent = `${label.toUpperCase()} · VISTA TÁCTICA`;
            mapMenu?.classList.remove('open');
            mapSelect?.setAttribute('aria-expanded', 'false');

            if (file) {
                const { Assets } = await import('pixi.js');
                const newTex = await Assets.load(`map_assets/${file}`);
                sprite.texture = newTex;
                zonesTool.mapWidth = sprite.width;
                zonesTool.mapHeight = sprite.height;
                centerMap();

                const jsonUrl = MAP_JSON[file];
                if (jsonUrl) {
                    await loadMapObjects(jsonUrl);
                }
            }
        });
    });

    // Acordeones exclusivos: al abrir un apartado, se cierran automáticamente los demás
    const accordions = document.querySelectorAll('.right-panel details.accordion');
    accordions.forEach(acc => {
        acc.addEventListener('toggle', () => {
            if (acc.open) {
                accordions.forEach(other => {
                    if (other !== acc) other.open = false;
                });
            }
        });
    });

    // Cargar objetos JSON iniciales (Bermuda) y registrar capas tácticas en "Agregados"
    await loadMapObjects('json/bermuda_points.json');

    const addedLayers = new Map([
        ['dibujos', drawingTool.layer],
        ['figuras', shapeTools.layer],
        ['peligro', shapeTools.dangerLayer],
        ['avión', airplaneTool.layer],
        ['zonas', zonesTool.layer],
        ['rotación', rotationTool.layer]
    ]);
    addedLayers.forEach((container, name) => layerManager.addLayer(name, container));
    createSidebar(layerManager, addedLayers, {}, 'added-layers-section');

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
