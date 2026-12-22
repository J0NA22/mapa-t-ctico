import { ZONE_PRESETS, formatSec } from '../tools/zones.js';

/**
 * Crea el apartado "Zonas" en el panel derecho con los 5 círculos secuenciales
 * y la información detallada de cada zona colocada (tiempos, radio y daño).
 */
export function createZonesPanel(zonesTool, onSelectZoneTool) {
    const container = document.getElementById('zones-section');
    if (!container) return;

    let panelOpen = true;

    const render = () => {
        container.innerHTML = '';

        const headerBtn = document.createElement('button');
        headerBtn.textContent = panelOpen ? 'Zonas ▲' : 'Zonas ▼';
        headerBtn.style.fontWeight = 'bold';
        headerBtn.style.background = '#1e1e1e';
        headerBtn.style.width = '100%';
        headerBtn.style.textAlign = 'left';
        headerBtn.style.padding = '10px';
        headerBtn.style.color = '#fff';
        headerBtn.className = 'sidebar-dropdown-btn';
        headerBtn.onclick = () => {
            panelOpen = !panelOpen;
            render();
        };
        container.appendChild(headerBtn);

        if (!panelOpen) return;

        const list = document.createElement('div');
        list.style.display = 'flex';
        list.style.flexDirection = 'column';
        list.style.gap = '6px';
        list.style.marginTop = '4px';

        const nextIdx = zonesTool.getNextAvailableIndex();

        ZONE_PRESETS.forEach((preset, idx) => {
            const placed = zonesTool.placedZones.find(z => z.preset.id === preset.id);
            const isNext = idx === nextIdx;
            const isPending = zonesTool.pendingZoneIndex === idx;

            const item = document.createElement('div');
            item.className = 'zone-item';

            const btn = document.createElement('button');
            btn.className = 'zone-btn';

            const left = document.createElement('span');
            left.style.display = 'flex';
            left.style.alignItems = 'center';

            const dot = document.createElement('span');
            dot.className = 'zone-dot';
            dot.style.background = preset.colorHex;
            left.appendChild(dot);

            const title = document.createTextNode(`${preset.name} (${preset.radiusMeters}m)`);
            left.appendChild(title);

            const status = document.createElement('span');
            status.style.fontSize = '0.72rem';
            status.style.opacity = '0.85';
            if (placed) {
                status.textContent = '✓ Puesta';
                btn.style.borderColor = preset.colorHex;
            } else if (isPending) {
                status.textContent = 'Clic en mapa...';
                btn.style.background = '#0055ff';
            } else if (isNext) {
                status.textContent = '+ Colocar';
                btn.style.borderColor = '#00ff00';
            } else {
                status.textContent = 'Bloqueada';
                btn.disabled = true;
            }

            btn.appendChild(left);
            btn.appendChild(status);

            btn.onclick = () => {
                if (!isNext) return;
                if (isPending) {
                    zonesTool.cancelPlacing();
                    if (onSelectZoneTool) onSelectZoneTool(false);
                } else {
                    if (onSelectZoneTool) onSelectZoneTool(true);
                    zonesTool.startPlacingZone(idx);
                }
            };

            item.appendChild(btn);

            // Mostrar información detallada del círculo una vez agregado
            if (placed) {
                const info = document.createElement('div');
                info.className = 'zone-info-card';
                info.style.borderLeftColor = preset.colorHex;
                const shrinkTxt = preset.shrinkSec > 0 ? formatSec(preset.shrinkSec) : 'Cierre final';
                info.innerHTML = `
                    <div><strong>Radio:</strong> ${preset.radiusMeters} m</div>
                    <div><strong>Espera:</strong> ${formatSec(preset.waitSec)} &nbsp;|&nbsp; <strong>Cierra en:</strong> ${shrinkTxt}</div>
                    <div><strong>Daño tormenta:</strong> ${preset.damageBase} – ${preset.damageMax} HP/s</div>
                `;
                item.appendChild(info);
            }

            list.appendChild(item);
        });

        if (zonesTool.placedZones.length > 0) {
            const removeBtn = document.createElement('button');
            removeBtn.textContent = 'Quitar última zona';
            removeBtn.style.fontSize = '0.78rem';
            removeBtn.style.padding = '6px';
            removeBtn.style.textAlign = 'center';
            removeBtn.style.background = '#3a1f1f';
            removeBtn.style.borderColor = '#7f1d1d';
            removeBtn.onclick = () => zonesTool.removeLastZone();
            list.appendChild(removeBtn);
        }

        container.appendChild(list);
    };

    zonesTool.onChange(() => render());
    render();
}
