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
            'arsenales': 'icons/arsenal-on.png'
        };

        // Detectar dinámicamente las categorías presentes en el JSON
        const metaKeys = ['map_id', 'map_name', 'layer_id', 'counts'];
        const jsonCategories = Object.keys(data).filter(key => !metaKeys.includes(key));

        for (const cat of jsonCategories) {
            objectCounts[cat] = data[cat].length;
            const container = new PIXI.Container();
            worldContainer.addChild(container);
            categoryContainers.set(cat, container);

            const iconPath = icons[cat] || 'icons/shop.png';
            const texture = await PIXI.Assets.load(iconPath);
            data[cat].forEach(obj => {
                const pos = CoordinateSystem.transform(obj.x, obj.z, mapWidth, mapHeight);
                const marker = new PIXI.Sprite(texture);
                marker.anchor.set(0.3);
                marker.position.set(pos.x, pos.y);
                marker.scale.set(0.3);
                container.addChild(marker);
            });
        }
        return { categoryContainers, objectCounts };
    } catch (e) {
        console.error("Error cargando objetos:", e);
        return { categoryContainers: new Map(), objectCounts: {} };
    }
}
