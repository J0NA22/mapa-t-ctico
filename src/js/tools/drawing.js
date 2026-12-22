import * as PIXI from 'pixi.js';

/**
 * Gestiona el lápiz de dibujo libre sobre el mapa.
 * Cada trazo es un objeto independiente para soportar Deshacer/Rehacer, Selección, Movimiento y Borrador.
 */
export class DrawingTool {
    constructor(worldContainer, historyManager = null) {
        this.world = worldContainer;
        this.history = historyManager;
        this.active = false;
        this.layer = new PIXI.Container();
        this.world.addChild(this.layer);

        this.currentStroke = null;
        this.points = [];
        this.strokeColor = 0xff3333;
        this.strokeThickness = 16;
    }

    setColor(colorHex) {
        this.strokeColor = parseInt(colorHex.replace('#', '0x'), 16);
    }

    setThickness(value) {
        this.strokeThickness = Number(value);
    }

    startDrawing(x, y) {
        this.active = true;
        this.points = [{ x, y }];
        this.currentStroke = new PIXI.Graphics();
        this.currentStroke.eventMode = 'static';
        this.currentStroke.cursor = 'pointer';
        this.currentStroke._tacticalType = 'drawing';
        this.layer.addChild(this.currentStroke);
    }

    draw(x, y) {
        if (!this.active || !this.currentStroke) return;
        const last = this.points[this.points.length - 1];
        if (Math.hypot(x - last.x, y - last.y) < 1.5) return;
        this.points.push({ x, y });
        this._redrawCurrent();
    }

    _redrawCurrent() {
        const g = this.currentStroke;
        g.clear();
        g.lineStyle(this.strokeThickness, this.strokeColor, 1);
        g.moveTo(this.points[0].x, this.points[0].y);
        for (let i = 1; i < this.points.length; i++) {
            g.lineTo(this.points[i].x, this.points[i].y);
        }
    }

    stopDrawing() {
        if (!this.active) return;
        this.active = false;
        const stroke = this.currentStroke;
        this.currentStroke = null;

        if (!stroke || this.points.length < 2) {
            if (stroke) {
                this.layer.removeChild(stroke);
                stroke.destroy();
            }
            this.points = [];
            return;
        }

        if (this.history) {
            const layer = this.layer;
            this.history.push({
                label: 'Trazo libre',
                undo: () => {
                    if (stroke.parent) layer.removeChild(stroke);
                },
                redo: () => {
                    if (!stroke.parent) layer.addChild(stroke);
                }
            });
        }
        this.points = [];
    }

    clear() {
        this.layer.removeChildren();
        this.currentStroke = null;
        this.active = false;
        this.points = [];
    }
}
