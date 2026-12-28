import * as PIXI from 'pixi.js';
import { CoordinateSystem } from '../core/coordinate-system.js';

/**
 * Carga los objetos desde el JSON y los posiciona en el mundo.
 * @param {PIXI.Application} app - Instancia de la app PixiJS.
 * @param {PIXI.Container} worldContainer - Contenedor raíz donde añadir los objetos.
 * @param {number} mapWidth - Ancho en píxeles del mapa base.
 * @param {number} mapHeight - Alto en píxeles del mapa base.
 * @returns {Object} - Retorna un objeto con los contenedores y los contadores.
 */
export async function loadObjects(app, worldContainer, mapWidth, mapHeight, jsonPath = 'json/bermuda_points.json') {
    try {
        const response = await fetch(jsonPath);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();

        const categoryContainers = new Map();
        const objectCounts = {};
        const icons = {
            'tiendas': 'icons/shop.png',
            'corazones': 'icons/revival.png',
            'arsenales': 'icons/arsenal-on.png',
            'vehiculos': 'icons/auto.webp',
            'lanzaderas': 'icons/lanzadera.png',
            'armeros': 'icons/estante.png',
            'monedas': 'icons/coin.png',
            'botin': 'icons/loot.png',
        };

        const scales = {
            'tiendas': 0.3,
            'corazones': 0.3,
            'arsenales': 0.3,
            'vehiculos': 0.3,
            'lanzaderas': 0.3,
            'armeros': 0.1,
            'monedas': 0.075,
            'botin': 0.050,
        };

        // Detectar dinámicamente las categorías presentes en el JSON
        const metaKeys = ['map_id', 'map_name', 'layer_id', 'counts'];
        const jsonCategories = Object.keys(data).filter(key => !metaKeys.includes(key));

        const defaultActive = ['tiendas', 'corazones', 'arsenales'];

        let totalObjects = 0;

        const bounds = CoordinateSystem.getBoundsForMap(jsonPath);

        for (const cat of jsonCategories) {
            const items = Array.isArray(data[cat]) ? data[cat] : [];
            objectCounts[cat] = items.length;
            totalObjects += items.length;
            const container = new PIXI.Container();
            container.visible = defaultActive.includes(cat);
            worldContainer.addChild(container);
            categoryContainers.set(cat, container);

            const iconPath = icons[cat] || 'icons/shop.png';
            const texture = await PIXI.Assets.load(iconPath);
            items.forEach(obj => {
                const pos = CoordinateSystem.transform(obj.x, obj.z, mapWidth, mapHeight, bounds);
                const marker = new PIXI.Sprite(texture);
                marker.anchor.set(0.5);
                marker.position.set(pos.x, pos.y);
                marker.scale.set(scales[cat] || 0.3);
                container.addChild(marker);
            });
        }
        return { categoryContainers, objectCounts, hasData: totalObjects > 0 };
    } catch (e) {
        console.error("Error cargando objetos:", e);
        return { categoryContainers: new Map(), objectCounts: {} };
    }
}
