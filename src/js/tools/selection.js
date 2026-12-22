import * as PIXI from 'pixi.js';

/**
 * Herramienta de Selección/Movimiento y Borrador para todos los elementos tácticos manuales.
 */
export class SelectionTool {
    constructor(worldContainer, historyManager = null, zonesTool = null) {
        this.world = worldContainer;
        this.history = historyManager;
        this.zonesTool = zonesTool;

        this.mode = null; // 'select' | 'eraser' | null
        this.selectedTarget = null;
        this.dragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.dragStartPos = { x: 0, y: 0 };
    }

    setMode(mode) {
        if (this.selectedTarget) {
            this.selectedTarget.alpha = 1;
            this.selectedTarget = null;
        }
        this.mode = mode;
        this.dragging = false;
    }

    _findTacticalTarget(displayObj) {
        let cur = displayObj;
        while (cur && cur !== this.world) {
            if (cur._tacticalType) return cur;
            cur = cur.parent;
        }
        return null;
    }

    bindEvents(stage, world) {
        stage.on('pointerdown', (e) => {
            if (!this.mode || e.button !== 0) return;
            const target = this._findTacticalTarget(e.target);

            if (this.mode === 'eraser') {
                if (target) {
                    this._eraseTarget(target);
                }
                return;
            }

            if (this.mode === 'select') {
                if (this.selectedTarget && this.selectedTarget !== target) {
                    this.selectedTarget.alpha = 1;
                }
                this.selectedTarget = target;
                if (target) {
                    target.alpha = 0.75;
                    const pos = e.data.getLocalPosition(world);
                    this.dragging = true;
                    this.dragStartPos = { x: target.x, y: target.y };
                    this.dragOffset = { x: pos.x - target.x, y: pos.y - target.y };
                }
            }
        });

        stage.on('pointermove', (e) => {
            if (this.mode !== 'select' || !this.dragging || !this.selectedTarget) return;
            const pos = e.data.getLocalPosition(world);
            this.selectedTarget.position.set(pos.x - this.dragOffset.x, pos.y - this.dragOffset.y);
        });

        stage.on('pointerup', () => {
            if (this.mode !== 'select' || !this.dragging || !this.selectedTarget) {
                this.dragging = false;
                return;
            }
            const target = this.selectedTarget;
            const from = { ...this.dragStartPos };
            const to = { x: target.x, y: target.y };
            this.dragging = false;

            if (this.history && (Math.abs(to.x - from.x) > 0.5 || Math.abs(to.y - from.y) > 0.5)) {
                this.history.push({
                    label: 'Mover elemento',
                    undo: () => target.position.set(from.x, from.y),
                    redo: () => target.position.set(to.x, to.y)
                });
            }
        });

        window.addEventListener('keydown', (e) => {
            if (this.mode === 'select' && this.selectedTarget && (e.key === 'Delete' || e.key === 'Backspace')) {
                this._eraseTarget(this.selectedTarget);
                this.selectedTarget = null;
            }
        });
    }

    _eraseTarget(target) {
        const parent = target.parent;
        if (!parent) return;

        // Si es una zona, delegar a zonesTool si es la última o actualizar lista
        if (target._zoneEntry && this.zonesTool) {
            const entry = target._zoneEntry;
            parent.removeChild(target);
            const idx = this.zonesTool.placedZones.indexOf(entry);
            if (idx !== -1) this.zonesTool.placedZones.splice(idx, 1);
            this.zonesTool._notify();

            if (this.history) {
                this.history.push({
                    label: `Borrar ${entry.preset.name}`,
                    undo: () => {
                        parent.addChild(target);
                        if (!this.zonesTool.placedZones.includes(entry)) {
                            this.zonesTool.placedZones.push(entry);
                            this.zonesTool.placedZones.sort((a, b) => a.preset.id - b.preset.id);
                        }
                        this.zonesTool._notify();
                    },
                    redo: () => {
                        if (target.parent) parent.removeChild(target);
                        const i = this.zonesTool.placedZones.indexOf(entry);
                        if (i !== -1) this.zonesTool.placedZones.splice(i, 1);
                        this.zonesTool._notify();
                    }
                });
            }
            return;
        }

        parent.removeChild(target);
        target.alpha = 1;

        if (this.history) {
            this.history.push({
                label: 'Borrar elemento',
                undo: () => { if (!target.parent) parent.addChild(target); },
                redo: () => { if (target.parent) parent.removeChild(target); }
            });
        }
    }
}
