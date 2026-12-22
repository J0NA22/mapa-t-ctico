import * as PIXI from 'pixi.js';

/**
 * Herramienta para trazar la trayectoria del avión al inicio de la partida.
 * Permite dibujarla (2 clics: origen y destino), seleccionarla, moverla y eliminarla.
 */
export class AirplaneTool {
    constructor(worldContainer, historyManager = null) {
        this.world = worldContainer;
        this.history = historyManager;
        this.layer = new PIXI.Container();
        this.world.addChild(this.layer);

        this.active = false;
        this.startPoint = null;
        this.preview = null;
        this.currentPath = null;
    }

    setActive(val) {
        this.active = val;
        this.startPoint = null;
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
            this.preview = null;
        }
    }

    bindEvents(stage, world) {
        stage.on('pointerdown', (e) => {
            if (!this.active || e.button !== 0) return;
            if (e.target && e.target !== world && !world.contains(e.target)) return;
            const pos = e.data.getLocalPosition(world);

            if (!this.startPoint) {
                this.startPoint = pos;
            } else {
                this._commitPath(this.startPoint, pos);
                this.startPoint = null;
            }
        });

        stage.on('pointermove', (e) => {
            if (!this.active || !this.startPoint) return;
            if (e.target && e.target !== world && !world.contains(e.target)) return;
            const pos = e.data.getLocalPosition(world);
            this._drawPreview(this.startPoint, pos);
        });
    }

    _drawDashedLine(g, p1, p2, color, thick, dashLen = 60, gapLen = 40) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const total = Math.hypot(dx, dy);
        if (total < 1) return;
        const ux = dx / total;
        const uy = dy / total;

        g.lineStyle(thick, color, 0.95);
        let dist = 0;
        while (dist < total) {
            const end = Math.min(dist + dashLen, total);
            g.moveTo(p1.x + ux * dist, p1.y + uy * dist);
            g.lineTo(p1.x + ux * end, p1.y + uy * end);
            dist += dashLen + gapLen;
        }
    }

    _drawPlaneShape(g, x, y, angle, color) {
        g.beginFill(color, 1);
        g.lineStyle(2, 0x000000, 0.8);
        const pts = [
            { x: 18, y: 0 },
            { x: -10, y: -14 },
            { x: -4, y: 0 },
            { x: -10, y: 14 }
        ];
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const rot = pts.map(p => ({
            x: x + p.x * cos - p.y * sin,
            y: y + p.x * sin + p.y * cos
        }));
        g.moveTo(rot[0].x, rot[0].y);
        for (let i = 1; i < rot.length; i++) g.lineTo(rot[i].x, rot[i].y);
        g.closePath();
        g.endFill();
    }

    _drawPreview(p1, p2) {
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
        }
        const g = new PIXI.Graphics();
        this._drawDashedLine(g, p1, p2, 0xffffff, 26);
        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        this._drawPlaneShape(g, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2, angle, 0xffffff);
        this.preview = g;
        this.layer.addChild(g);
    }

    _commitPath(p1, p2) {
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
            this.preview = null;
        }

        const prevPath = this.currentPath;
        if (prevPath && prevPath.parent) {
            this.layer.removeChild(prevPath);
        }

        const container = new PIXI.Container();
        container.eventMode = 'static';
        container.cursor = 'pointer';
        container._tacticalType = 'airplane';

        const g = new PIXI.Graphics();
        this._drawDashedLine(g, p1, p2, 0xffffff, 26);

        // Punta de flecha al final
        const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
        const headLen = 44;
        g.lineStyle(26, 0xffffff, 1);
        g.moveTo(p2.x, p2.y);
        g.lineTo(p2.x - headLen * Math.cos(angle - Math.PI / 6), p2.y - headLen * Math.sin(angle - Math.PI / 6));
        g.moveTo(p2.x, p2.y);
        g.lineTo(p2.x - headLen * Math.cos(angle + Math.PI / 6), p2.y - headLen * Math.sin(angle + Math.PI / 6));

        // Avión en el punto medio
        this._drawPlaneShape(g, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2, angle, 0xffffff);
        container.addChild(g);

        const label = new PIXI.Text('AVIÓN', {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: 28,
            fontWeight: 'bold',
            fill: 0xffffff,
            stroke: 0x000000,
            strokeThickness: 4
        });
        label.anchor.set(0.5, 1.3);
        label.position.set((p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
        container.addChild(label);

        this.layer.addChild(container);
        this.currentPath = container;

        if (this.history) {
            this.history.push({
                label: 'Trayectoria del avión',
                undo: () => {
                    if (container.parent) this.layer.removeChild(container);
                    if (prevPath) {
                        this.layer.addChild(prevPath);
                        this.currentPath = prevPath;
                    } else {
                        this.currentPath = null;
                    }
                },
                redo: () => {
                    if (prevPath && prevPath.parent) this.layer.removeChild(prevPath);
                    this.layer.addChild(container);
                    this.currentPath = container;
                }
            });
        }
    }

    clear() {
        this.setActive(false);
        this.layer.removeChildren();
        this.currentPath = null;
    }
}
