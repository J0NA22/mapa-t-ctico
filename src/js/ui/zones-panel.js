import { ZONE_PRESETS, formatSec } from '../tools/zones.js';

/**
 * Renderiza las 5 zonas secuenciales dentro del acordeón "Zonas" del panel derecho,
 * mostrando tiempos de espera/cierre, radio y daño de tormenta para cada círculo colocado.
 */
export function createZonesPanel(zonesTool, onSelectZoneTool) {
    const container = document.getElementById('zones-section');
    if (!container) return;

    const render = () => {
        container.innerHTML = '';
        const nextIdx = zonesTool.getNextAvailableIndex();

        ZONE_PRESETS.forEach((preset, idx) => {
            const placed = zonesTool.placedZones.find(z => z.preset.id === preset.id);
            const isNext = idx === nextIdx;
            const isPending = zonesTool.pendingZoneIndex === idx;

            const wrap = document.createElement('div');
            wrap.className = 'zone-wrap';

            const row = document.createElement('div');
            row.className = 'zone-item';
            if (isPending) row.classList.add('pending');
            else if (placed) row.classList.add('available');
            else if (isNext) row.classList.add('available');
            else row.classList.add('locked');

            const left = document.createElement('span');
            left.className = 'zone-left';

            const dot = document.createElement('i');
            dot.className = 'zone-dot';
            dot.style.background = preset.colorHex;
            left.appendChild(dot);
            left.appendChild(document.createTextNode(`${preset.name} (${preset.radiusMeters}m)`));

            row.appendChild(left);

            if (placed) {
                const badge = document.createElement('span');
                badge.textContent = '✓ Puesta';
                badge.style.color = preset.colorHex;
                row.appendChild(badge);
            } else if (isPending) {
                const btn = document.createElement('button');
                btn.textContent = 'Clic en mapa...';
                btn.onclick = () => {
                    zonesTool.cancelPlacing();
                    if (onSelectZoneTool) onSelectZoneTool(false);
                };
                row.appendChild(btn);
            } else if (isNext) {
                const btn = document.createElement('button');
                btn.textContent = '+ Colocar';
                btn.onclick = () => {
                    if (onSelectZoneTool) onSelectZoneTool(true);
                    zonesTool.startPlacingZone(idx);
                };
                row.appendChild(btn);
            } else {
                const locked = document.createElement('span');
                locked.textContent = 'Bloqueada';
                row.appendChild(locked);
            }

            wrap.appendChild(row);

            if (placed) {
                const info = document.createElement('div');
                info.className = 'zone-info-card';
                info.style.borderLeftColor = preset.colorHex;
                const shrinkTxt = preset.shrinkSec > 0 ? formatSec(preset.shrinkSec) : 'Cierre final';
                info.innerHTML = `
                    <div><strong>Radio:</strong> ${preset.radiusMeters} m</div>
                    <div><strong>Espera:</strong> ${formatSec(preset.waitSec)} · <strong>Cierra en:</strong> ${shrinkTxt}</div>
                    <div><strong>Daño tormenta:</strong> ${preset.damageBase} – ${preset.damageMax} HP/s</div>
                `;
                wrap.appendChild(info);
            }

            container.appendChild(wrap);
        });

        if (zonesTool.placedZones.length > 0) {
            const removeBtn = document.createElement('button');
            removeBtn.className = 'zone-remove-btn';
            removeBtn.textContent = 'Quitar última zona';
            removeBtn.onclick = () => zonesTool.removeLastZone();
            container.appendChild(removeBtn);
        }
    };

    zonesTool.onChange(() => render());
    render();
}
