import * as PIXI from 'pixi.js';

/**
 * Herramientas de formas geométricas: líneas, flechas (con punta), rectángulos, círculos y marcadores de peligro.
 */
export class ShapeTools {
    constructor(worldContainer, historyManager = null) {
        this.world = worldContainer;
        this.history = historyManager;
        this.layer = new PIXI.Container();
        this.dangerLayer = new PIXI.Container();
        this.world.addChild(this.layer);
        this.world.addChild(this.dangerLayer);

        this.activeTool = null; // 'line' | 'arrow' | 'rect' | 'circle' | 'danger'
        this.startPoint = null;
        this.preview = null;

        // Propiedades configurables
        this.strokeThickness = 16;
        this.strokeColor = 0xffffff;
    }

    setThickness(value) {
        this.strokeThickness = Number(value);
    }

    setColor(colorHex) {
        this.strokeColor = parseInt(colorHex.replace('#', '0x'), 16);
    }

    setActiveTool(toolName) {
        this.activeTool = toolName;
        this.startPoint = null;
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
            this.preview = null;
        }
    }

    bindEvents(stage, world) {
        this.world = world;

        stage.on('pointerdown', (e) => {
            if (e.target && e.target !== world && !world.contains(e.target)) return;
            if (!this.activeTool || e.button !== 0) return;
            const pos = e.data.getLocalPosition(world);

            if (this.activeTool === 'danger') {
                this._addDangerMarker(pos.x, pos.y);
                return;
            }

            if (!this.startPoint) {
                this.startPoint = pos;
            } else {
                this._commitShape(pos);
                this.startPoint = null;
            }
        });

        stage.on('pointermove', (e) => {
            if (e.target && e.target !== world && !world.contains(e.target)) return;
            if (!this.activeTool || !this.startPoint || this.activeTool === 'danger') return;
            const pos = e.data.getLocalPosition(world);
            this._drawPreview(pos);
        });
    }

    _addDangerMarker(x, y) {
        const g = new PIXI.Graphics();
        g.beginFill(0xff3300, 0.85);
        g.lineStyle(8, 0xffffff);
        g.drawCircle(0, 0, 56);
        g.endFill();

        // Símbolo de exclamación "!" en el centro (escalado)
        g.lineStyle(8, 0xffffff);
        g.moveTo(0, -18);
        g.lineTo(0, 6);
        g.moveTo(0, 18);
        g.lineTo(0, 21);

        g.position.set(x, y);
        g.eventMode = 'static';
        g.cursor = 'pointer';
        g._tacticalType = 'danger';

        this.dangerLayer.addChild(g);

        if (this.history) {
            const layer = this.dangerLayer;
            this.history.push({
                label: 'Marcador de peligro',
                undo: () => { if (g.parent) layer.removeChild(g); },
                redo: () => { if (!g.parent) layer.addChild(g); }
            });
        }
    }

    _drawArrowGeometry(g, start, end, thick, color, alpha = 1) {
        g.lineStyle(thick, color, alpha);
        g.moveTo(start.x, start.y);
        g.lineTo(end.x, end.y);

        const angle = Math.atan2(end.y - start.y, end.x - start.x);
        const headLen = Math.max(14, thick * 2.8);
        const spread = Math.PI / 6; // 30 grados

        g.moveTo(end.x, end.y);
        g.lineTo(end.x - headLen * Math.cos(angle - spread), end.y - headLen * Math.sin(angle - spread));
        g.moveTo(end.x, end.y);
        g.lineTo(end.x - headLen * Math.cos(angle + spread), end.y - headLen * Math.sin(angle + spread));
    }

    _drawPreview(endPoint) {
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
            this.preview = null;
        }
        const g = new PIXI.Graphics();
        const color = this.strokeColor;
        const thick = this.strokeThickness;

        if (this.activeTool === 'line') {
            g.lineStyle(thick, color, 0.75);
            g.moveTo(this.startPoint.x, this.startPoint.y);
            g.lineTo(endPoint.x, endPoint.y);
        } else if (this.activeTool === 'arrow') {
            this._drawArrowGeometry(g, this.startPoint, endPoint, thick, color, 0.75);
        } else if (this.activeTool === 'rect') {
            g.lineStyle(Math.max(1, thick), color, 0.9);
            g.drawRect(
                Math.min(this.startPoint.x, endPoint.x),
                Math.min(this.startPoint.y, endPoint.y),
                Math.abs(endPoint.x - this.startPoint.x),
                Math.abs(endPoint.y - this.startPoint.y)
            );
        } else if (this.activeTool === 'circle') {
            const r = Math.hypot(endPoint.x - this.startPoint.x, endPoint.y - this.startPoint.y);
            g.lineStyle(Math.max(1, thick), color, 0.9);
            g.drawCircle(this.startPoint.x, this.startPoint.y, r);
        }

        this.preview = g;
        this.layer.addChild(g);
    }

    _commitShape(endPoint) {
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
            this.preview = null;
        }
        const g = new PIXI.Graphics();
        const color = this.strokeColor;
        const thick = this.strokeThickness;

        if (this.activeTool === 'line') {
            g.lineStyle(thick, color);
            g.moveTo(this.startPoint.x, this.startPoint.y);
            g.lineTo(endPoint.x, endPoint.y);
        } else if (this.activeTool === 'arrow') {
            this._drawArrowGeometry(g, this.startPoint, endPoint, thick, color, 1);
        } else if (this.activeTool === 'rect') {
            g.beginFill(color, 0.25);
            g.lineStyle(Math.max(1, thick), color);
            g.drawRect(
                Math.min(this.startPoint.x, endPoint.x),
                Math.min(this.startPoint.y, endPoint.y),
                Math.abs(endPoint.x - this.startPoint.x),
                Math.abs(endPoint.y - this.startPoint.y)
            );
            g.endFill();
        } else if (this.activeTool === 'circle') {
            const r = Math.hypot(endPoint.x - this.startPoint.x, endPoint.y - this.startPoint.y);
            g.beginFill(color, 0.22);
            g.lineStyle(Math.max(1, thick), color);
            g.drawCircle(this.startPoint.x, this.startPoint.y, r);
            g.endFill();
        }

        g.eventMode = 'static';
        g.cursor = 'pointer';
        g._tacticalType = 'shape';
        this.layer.addChild(g);

        if (this.history) {
            const layer = this.layer;
            this.history.push({
                label: `Figura (${this.activeTool})`,
                undo: () => { if (g.parent) layer.removeChild(g); },
                redo: () => { if (!g.parent) layer.addChild(g); }
            });
        }
    }

    clear() {
        this.layer.removeChildren();
        this.dangerLayer.removeChildren();
        if (this.preview) {
            this.preview.destroy();
            this.preview = null;
        }
        this.startPoint = null;
    }
}
