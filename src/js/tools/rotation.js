import * as PIXI from 'pixi.js';

/**
 * Herramienta para dibujar rutas de rotación multipunto con flechas personalizables.
 * Clic izquierdo agrega puntos; clic derecho o doble clic finaliza la ruta.
 */
export class RotationTool {
    constructor(worldContainer, historyManager = null) {
        this.world = worldContainer;
        this.history = historyManager;
        this.layer = new PIXI.Container();
        this.world.addChild(this.layer);

        this.active = false;
        this.waypoints = [];
        this.preview = null;
        this.strokeColor = 0x22c55e;
        this.strokeThickness = 16;
    }

    setActive(val) {
        if (!val && this.waypoints.length >= 2) {
            this.finishRoute();
        }
        this.active = val;
        this.waypoints = [];
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
            this.preview = null;
        }
    }

    setColor(colorHex) {
        this.strokeColor = parseInt(colorHex.replace('#', '0x'), 16);
    }

    setThickness(value) {
        this.strokeThickness = Number(value);
    }

    bindEvents(stage, world) {
        stage.on('pointerdown', (e) => {
            if (!this.active) return;
            if (e.target && e.target !== world && !world.contains(e.target)) return;

            if (e.button === 2) {
                this.finishRoute();
                return;
            }
            if (e.button !== 0) return;

            // Limitar a máximo 5 clics (4 segmentos) por ruta
            if (this.waypoints.length >= 5) {
                this.finishRoute();
                return;
            }

            const pos = e.data.getLocalPosition(world);
            if (this.waypoints.length >= 2) {
                const last = this.waypoints[this.waypoints.length - 1];
                if (Math.hypot(pos.x - last.x, pos.y - last.y) < 10) {
                    this.finishRoute();
                    return;
                }
            }
            this.waypoints.push({ x: pos.x, y: pos.y });

            // Si llega a 5 puntos, finalizar automáticamente tras agregar
            if (this.waypoints.length >= 5) {
                this.finishRoute();
                return;
            }

            this._drawPreview(pos);
        });

        stage.on('pointermove', (e) => {
            if (!this.active || this.waypoints.length === 0) return;
            if (e.target && e.target !== world && !world.contains(e.target)) return;
            const pos = e.data.getLocalPosition(world);
            this._drawPreview(pos);
        });
    }

    _drawRouteSegments(g, points, cursorPoint = null) {
        const all = cursorPoint ? [...points, cursorPoint] : points;
        if (all.length < 2) return;

        g.lineStyle(this.strokeThickness, this.strokeColor, cursorPoint ? 0.8 : 1);
        g.moveTo(all[0].x, all[0].y);
        for (let i = 1; i < all.length; i++) {
            g.lineTo(all[i].x, all[i].y);
        }

        // Punta de flecha en cada segmento
        const headLen = Math.max(14, this.strokeThickness * 2.5);
        const spread = Math.PI / 6;
        for (let i = 1; i < all.length; i++) {
            const p1 = all[i - 1];
            const p2 = all[i];
            const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
            g.moveTo(p2.x, p2.y);
            g.lineTo(p2.x - headLen * Math.cos(angle - spread), p2.y - headLen * Math.sin(angle - spread));
            g.moveTo(p2.x, p2.y);
            g.lineTo(p2.x - headLen * Math.cos(angle + spread), p2.y - headLen * Math.sin(angle + spread));
        }

        // Nodos en los waypoints
        points.forEach((pt) => {
            g.beginFill(this.strokeColor, 1);
            g.lineStyle(2, 0x000000);
            g.drawCircle(pt.x, pt.y, Math.max(5, this.strokeThickness * 0.9));
            g.endFill();
        });
    }

    _drawPreview(cursorPos) {
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
        }
        const g = new PIXI.Graphics();
        this._drawRouteSegments(g, this.waypoints, cursorPos);
        this.preview = g;
        this.layer.addChild(g);
    }

    finishRoute() {
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
            this.preview = null;
        }
        if (this.waypoints.length < 2) {
            this.waypoints = [];
            return;
        }

        const g = new PIXI.Graphics();
        this._drawRouteSegments(g, this.waypoints, null);
        g.eventMode = 'static';
        g.cursor = 'pointer';
        g._tacticalType = 'rotation';

        this.layer.addChild(g);
        this.waypoints = [];

        if (this.history) {
            const layer = this.layer;
            this.history.push({
                label: 'Ruta de rotación',
                undo: () => { if (g.parent) layer.removeChild(g); },
                redo: () => { if (!g.parent) layer.addChild(g); }
            });
        }
    }

    clear() {
        this.active = false;
        this.waypoints = [];
        if (this.preview) {
            this.preview.destroy();
            this.preview = null;
        }
        this.layer.removeChildren();
    }
}
