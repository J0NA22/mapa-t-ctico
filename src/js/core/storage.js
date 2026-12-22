import * as PIXI from 'pixi.js';

/**
 * Gestiona el almacenamiento local de los proyectos y estados del mapa.
 */
export class ProjectStorage {
    constructor() {
        this.storageKey = 'freefire_tactical_map_project';
    }

    /**
     * Guarda el estado completo del proyecto en LocalStorage.
     * Incluye zoom, posición y visibilidad de capas.
     */
    saveProject(engine, layerManager) {
        try {
            const state = {
                zoom: engine.world.scale.x,
                worldX: engine.world.x,
                worldY: engine.world.y,
                layers: {}
            };
            // Guardar visibilidad de cada capa registrada
            layerManager.layers.forEach((container, name) => {
                state.layers[name] = container.visible;
            });
            localStorage.setItem(this.storageKey, JSON.stringify(state));
            console.log('Proyecto guardado exitosamente.');
        } catch (e) {
            console.error('Error al guardar el proyecto:', e);
        }
    }

    /**
     * Carga el proyecto guardado desde LocalStorage y lo aplica al motor.
     */
    loadAndApplyProject(engine, layerManager) {
        try {
            const data = localStorage.getItem(this.storageKey);
            if (!data) return;
            const state = JSON.parse(data);
            // Restaurar zoom y posición
            engine.world.scale.set(state.zoom || 1);
            engine.world.set(state.worldX || 0, state.worldY || 0);
            // Restaurar visibilidad de capas
            if (state.layers) {
                layerManager.layers.forEach((container, name) => {
                    const visible = state.layers[name] !== undefined ? state.layers[name] : true;
                    container.visible = visible;
                });
            }
            console.log('Proyecto cargado exitosamente.');
        } catch (e) {
            console.error('Error al cargar el proyecto:', e);
        }
    }
}
