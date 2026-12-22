import * as PIXI from 'pixi.js';

/**
 * Añade la funcionalidad de mostrar marcadores de peligro y trayectorias del avión.
 */
export class DangerMarkers {
    constructor(worldContainer) {
        this.world = worldContainer;
        this.container = new PIXI.Container();
        this.world.addChild(this.container);
    }

    /**
     * Añade un marcador de peligro en las coordenadas especificadas del mundo.
     */
    addDangerMarker(x, y) {
        const graphics = new PIXI.Graphics();
        graphics.beginFill(0xff3300, 0.8);
        graphics.drawCircle(0, 0, 12);
        graphics.endFill();
        graphics.position.set(x, y);

        this.container.addChild(graphics);
    }
}
