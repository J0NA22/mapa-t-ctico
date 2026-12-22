import * as PIXI from 'pixi.js';

export class MapEngine {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.app = new PIXI.Application({
            resizeTo: this.container,
            backgroundColor: 0x121212,
            antialias: true
        });
        this.container.appendChild(this.app.view);

        this.world = new PIXI.Container();
        this.world.eventMode = 'static';
        this.app.stage.addChild(this.world);

        this.currentMapSprite = null;
        this.currentMapBorder = null;

        this.enableInteraction();
    }

    enableInteraction() {
        this.app.stage.eventMode = 'static';
        this.app.stage.hitArea = this.app.screen;

        let dragStart = null;
        let dragStartWorld = null;

        // Drag / pan del mapa con botón izquierdo (solo cuando no hay herramienta táctica activa) o botón central
        this.container.addEventListener('pointerdown', (e) => {
            const isMiddle = e.button === 1;
            const isLeftFree = e.button === 0 && !window.isTacticalToolActive;
            if (!isMiddle && !isLeftFree) return;
            const rect = this.container.getBoundingClientRect();
            dragStart = { x: e.clientX - rect.left, y: e.clientY - rect.top };
            dragStartWorld = { x: this.world.x, y: this.world.y };
        });

        this.container.addEventListener('pointermove', (e) => {
            if (!dragStart) return;
            const rect = this.container.getBoundingClientRect();
            const cx = e.clientX - rect.left;
            const cy = e.clientY - rect.top;
            this.world.x = dragStartWorld.x + (cx - dragStart.x);
            this.world.y = dragStartWorld.y + (cy - dragStart.y);
        });

        this.container.addEventListener('pointerup', () => {
            dragStart = null;
            dragStartWorld = null;
        });

        this.container.addEventListener('pointerleave', () => {
            dragStart = null;
            dragStartWorld = null;
        });

        // Zoom centrado en el cursor (rueda del mouse)
        this.container.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.9 : 1.1;

            // Convertir posición del mouse a mundo local
            const rect = this.container.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;

            const worldPos = this.world.toLocal(new PIXI.Point(mouseX, mouseY));
            const newScale = this.world.scale.x * delta;

            const lowerLimit = this.minScale !== undefined ? this.minScale : 0.2;

            // Limitar zoom: el mínimo es exactamente la vista inicial (restablecer vista), máximo 10
            if (newScale >= lowerLimit && newScale < 10) {
                this.world.scale.set(newScale);

                // Ajustar posición para que el cursor siga al mismo punto
                const newScreenPos = this.world.toGlobal(worldPos);
                this.world.x += mouseX - newScreenPos.x;
                this.world.y += mouseY - newScreenPos.y;
            } else if (newScale < lowerLimit) {
                // Forzar el límite mínimo exacto al hacer zoom out máximo
                this.world.scale.set(lowerLimit);
            }
        }, { passive: false });
    }

    async loadMap(mapUrl) {
        // Limpiar mapa anterior si existe
        if (this.currentMapSprite) {
            this.world.removeChild(this.currentMapSprite);
            this.currentMapSprite.destroy();
        }
        if (this.currentMapBorder) {
            this.world.removeChild(this.currentMapBorder);
            this.currentMapBorder.destroy();
        }

        const texture = await PIXI.Assets.load(mapUrl);
        const sprite = new PIXI.Sprite(texture);
        // Añadir al inicio del contenedor (al fondo)
        this.world.addChildAt(sprite, 0);
        this.currentMapSprite = sprite;

        // Borde verde alrededor de la imagen del mapa
        const border = new PIXI.Graphics();
        border.lineStyle(6, 0x00ff00, 1);
        border.drawRect(0, 0, sprite.width, sprite.height);
        this.world.addChildAt(border, 1); // Encima del sprite pero debajo de todo lo demás
        this.currentMapBorder = border;

        // Centrar y delimitar la vista al inicio
        const minScale = Math.min(
            this.app.screen.width / sprite.width,
            this.app.screen.height / sprite.height
        );
        this.minScale = minScale; // Guardar límite mínimo para el zoom con rueda
        this.world.scale.set(minScale);
        this.world.x = (this.app.screen.width - sprite.width * minScale) / 2;
        this.world.y = (this.app.screen.height - sprite.height * minScale) / 2;

        return sprite;
    }
}
