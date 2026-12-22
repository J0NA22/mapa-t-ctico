import * as PIXI from 'pixi.js';
import { CoordinateSystem } from '../core/coordinate-system.js';

/**
 * Datos reales extraídos de la partida de ejemplo (ReplayInfo .bin):
 * Radios en metros, tiempos de espera y cierre en segundos, y daño de tormenta (HP/s).
 */
export const ZONE_PRESETS = [
    {
        id: 1,
        name: 'Zona 1',
        radiusMeters: 550,
        waitSec: 120,
        shrinkSec: 240,
        damageBase: 1,
        damageMax: 3,
        color: 0x00d4ff,
        colorHex: '#00d4ff'
    },
    {
        id: 2,
        name: 'Zona 2',
        radiusMeters: 300,
        waitSec: 40,
        shrinkSec: 150,
        damageBase: 2,
        damageMax: 6,
        color: 0x4ade80,
        colorHex: '#4ade80'
    },
    {
        id: 3,
        name: 'Zona 3',
        radiusMeters: 150,
        waitSec: 50,
        shrinkSec: 90,
        damageBase: 4,
        damageMax: 18,
        color: 0xfacc15,
        colorHex: '#facc15'
    }
];

export function formatSec(sec) {
    if (!sec) return '—';
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s.toString().padStart(2, '0')}s` : `${s}s`;
}

/**
 * Gestiona las zonas seguras secuenciales (hasta 5 círculos) con tiempos y daños reales.
 */
export class ZonesTool {
    constructor(worldContainer, mapWidth, mapHeight, historyManager = null) {
        this.world = worldContainer;
        this.mapWidth = mapWidth;
        this.mapHeight = mapHeight;
        this.history = historyManager;

        this.layer = new PIXI.Container();
        this.world.addChild(this.layer);

        this.placedZones = []; // Array de { preset, container, x, y, radiusPx }
        this.pendingZoneIndex = null; // Índice (0..4) esperando clic en el mapa
        this.preview = null;
        this._onChangeCallbacks = [];
    }

    onChange(cb) {
        this._onChangeCallbacks.push(cb);
    }

    _notify() {
        this._onChangeCallbacks.forEach(cb => cb(this));
    }

    /**
     * Devuelve el siguiente índice de zona disponible secuencialmente (0..4), o null si ya hay 5.
     */
    getNextAvailableIndex() {
        if (this.placedZones.length >= ZONE_PRESETS.length) return null;
        return this.placedZones.length;
    }

    isActive() {
        return this.pendingZoneIndex !== null;
    }

    startPlacingZone(index) {
        const nextIdx = this.getNextAvailableIndex();
        if (index !== nextIdx) return false;
        this.pendingZoneIndex = index;
        this._notify();
        return true;
    }

    cancelPlacing() {
        this.pendingZoneIndex = null;
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
            this.preview = null;
        }
        this._notify();
    }

    bindEvents(stage, world) {
        stage.on('pointermove', (e) => {
            if (this.pendingZoneIndex === null) return;
            if (e.target && e.target !== world && !world.contains(e.target)) return;
            const pos = e.data.getLocalPosition(world);
            this._drawPreview(pos.x, pos.y, ZONE_PRESETS[this.pendingZoneIndex]);
        });

        stage.on('pointerdown', (e) => {
            if (this.pendingZoneIndex === null || e.button !== 0) return;
            if (e.target && e.target !== world && !world.contains(e.target)) return;
            const pos = e.data.getLocalPosition(world);
            const idx = this.pendingZoneIndex;
            this.pendingZoneIndex = null;
            if (this.preview) {
                this.layer.removeChild(this.preview);
                this.preview.destroy();
                this.preview = null;
            }
            this.placeZone(idx, pos.x, pos.y);
        });
    }

    _drawPreview(x, y, preset) {
        if (this.preview) {
            this.layer.removeChild(this.preview);
            this.preview.destroy();
        }
        const radiusPx = CoordinateSystem.metersToPixels(preset.radiusMeters, this.mapWidth);
        const g = new PIXI.Graphics();
        g.beginFill(preset.color, 0.08);
        g.lineStyle(3, preset.color, 0.85);
        g.drawCircle(0, 0, radiusPx);
        g.endFill();
        g.position.set(x, y);
        this.preview = g;
        this.layer.addChild(g);
    }

    placeZone(index, x, y) {
        const preset = ZONE_PRESETS[index];
        if (!preset) return;

        const radiusPx = CoordinateSystem.metersToPixels(preset.radiusMeters, this.mapWidth);
        const container = new PIXI.Container();
        container.position.set(x, y);
        container.eventMode = 'static';
        container.cursor = 'pointer';
        container._tacticalType = 'zone';

        const circle = new PIXI.Graphics();
        circle.beginFill(preset.color, 0.10);
        circle.lineStyle(3.5, preset.color, 0.95);
        circle.drawCircle(0, 0, radiusPx);
        circle.endFill();
        // Punto central
        circle.beginFill(preset.color, 0.9);
        circle.drawCircle(0, 0, 5);
        circle.endFill();
        container.addChild(circle);

        const labelText = `${preset.name} (${preset.radiusMeters}m)\nEspera: ${formatSec(preset.waitSec)} | Cierre: ${formatSec(preset.shrinkSec)}`;
        const label = new PIXI.Text(labelText, {
            fontFamily: 'Segoe UI, sans-serif',
            fontSize: Math.max(12, Math.min(20, radiusPx * 0.12)),
            fontWeight: 'bold',
            fill: preset.color,
            stroke: 0x000000,   
            strokeThickness: 4,
            align: 'center'
        });
        label.anchor.set(0.5, 1);
        label.position.set(0, -radiusPx - 6);
        container.addChild(label);

        const zoneEntry = { preset, container, radiusPx };
        container._zoneEntry = zoneEntry;

        this.layer.addChild(container);
        this.placedZones.push(zoneEntry);

        if (this.history) {
            this.history.push({
                label: `${preset.name}`,
                undo: () => {
                    if (container.parent) this.layer.removeChild(container);
                    const idx = this.placedZones.indexOf(zoneEntry);
                    if (idx !== -1) this.placedZones.splice(idx, 1);
                    this._notify();
                },
                redo: () => {
                    if (!container.parent) this.layer.addChild(container);
                    if (!this.placedZones.includes(zoneEntry)) {
                        this.placedZones.push(zoneEntry);
                        this.placedZones.sort((a, b) => a.preset.id - b.preset.id);
                    }
                    this._notify();
                }
            });
        }

        this._notify();
        return zoneEntry;
    }

    /**
     * Elimina la última zona colocada (para mantener la secuencia 1→2→3→4→5) o una específica.
     */
    removeLastZone() {
        const entry = this.placedZones.pop();
        if (!entry) return;
        if (entry.container.parent) {
            this.layer.removeChild(entry.container);
        }
        if (this.history) {
            this.history.push({
                label: `Eliminar ${entry.preset.name}`,
                undo: () => {
                    if (!entry.container.parent) this.layer.addChild(entry.container);
                    if (!this.placedZones.includes(entry)) {
                        this.placedZones.push(entry);
                        this.placedZones.sort((a, b) => a.preset.id - b.preset.id);
                    }
                    this._notify();
                },
                redo: () => {
                    if (entry.container.parent) this.layer.removeChild(entry.container);
                    const idx = this.placedZones.indexOf(entry);
                    if (idx !== -1) this.placedZones.splice(idx, 1);
                    this._notify();
                }
            });
        }
        this._notify();
    }

    clear() {
        this.cancelPlacing();
        this.layer.removeChildren();
        this.placedZones = [];
        this._notify();
    }
}
