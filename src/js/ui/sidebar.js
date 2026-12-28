/**
 * Renderiza los interruptores de capas dentro del acordeón "Capas" del panel derecho.
 */
export function createSidebar(layerManager, categoryMap, objectCounts = {}, targetId = 'layers-section') {
    const container = document.getElementById(targetId);
    if (!container) return;
    container.innerHTML = '';

    for (const [catName, layerContainer] of categoryMap.entries()) {
        const label = document.createElement('label');
        label.className = 'layer-item';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'layer-name';

        const prettyName = catName.charAt(0).toUpperCase() + catName.slice(1);
        if (objectCounts[catName] !== undefined) {
            const countEl = document.createElement('b');
            countEl.className = 'count';
            countEl.textContent = `[${objectCounts[catName]}]`;
            nameSpan.appendChild(countEl);
        }
        nameSpan.appendChild(document.createTextNode(prettyName));

        const toggle = document.createElement('input');
        toggle.type = 'checkbox';
        toggle.className = 'layer-toggle';
        toggle.checked = layerContainer.visible !== false;

        toggle.addEventListener('change', () => {
            layerManager.toggleLayer(catName);
        });

        label.appendChild(nameSpan);
        label.appendChild(toggle);
        container.appendChild(label);
    }
}
