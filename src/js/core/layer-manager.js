import * as PIXI from 'pixi.js';

/**
 * Gestiona la visibilidad de los grupos de objetos en el mapa.
 */
export class LayerManager {
    constructor() {
        this.layers = new Map();
        this._onToggle = null;
    }

    /**
     * Registra un contenedor PixiJS como una capa controlable.
     */
    addLayer(name, container) {
        this.layers.set(name, container);
    }

    /**
     * Alterna la visibilidad de una capa por su nombre.
     * Llama al callback de guardado si está configurado.
     */
    toggleLayer(name) {
        const layer = this.layers.get(name);
        if (layer) {
            layer.visible = !layer.visible;
            if (this._onToggle) this._onToggle();
        }
    }

    /**
     * Establece un callback que se llama cada vez que se alterna una capa.
     * Se usa para guardar el proyecto en localStorage.
     */
    setOnToggleCallback(callback) {
        this._onToggle = callback;
    }
}
