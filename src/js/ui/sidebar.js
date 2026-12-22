/**
 * Crea el panel lateral UI y lo vincula al gestor de capas con contadores.
 */
export function createSidebar(layerManager, categoryMap, objectCounts) {
    const container = document.getElementById('layers-section') || document.getElementById('sidebar');
    container.innerHTML = ''; // Limpiar contenido previo

    const btnCapasToggle = document.createElement('button');
    btnCapasToggle.textContent = 'Capas ▼';
    btnCapasToggle.style.fontWeight = 'bold';
    btnCapasToggle.style.background = '#1e1e1e';
    btnCapasToggle.style.width = '100%';

    const layersContainer = document.createElement('div');
    layersContainer.style.display = 'none';
    layersContainer.style.flexDirection = 'column';
    layersContainer.style.gap = '8px';
    layersContainer.style.marginTop = '8px';

    let layersVisible = false;
    btnCapasToggle.onclick = () => {
        layersVisible = !layersVisible;
        layersContainer.style.display = layersVisible ? 'flex' : 'none';
        btnCapasToggle.textContent = layersVisible ? 'Capas ▲' : 'Capas ▼';
    };

    for (const catName of categoryMap.keys()) {
        const container = categoryMap.get(catName);
        const hasCount = objectCounts[catName] !== undefined;
        const btn = document.createElement('button');
        const label = catName.charAt(0).toUpperCase() + catName.slice(1);
        btn.innerHTML = hasCount
            ? `<span style="display:inline-block; width: 28px; font-weight: bold;">[${objectCounts[catName]}]</span> ${label}`
            : label;
        btn.style.width = '100%';

        let visible = true;
        btn.onclick = () => {
            visible = !visible;
            layerManager.toggleLayer(catName);
            btn.style.opacity = visible ? '1' : '0.5';
            btn.style.borderColor = visible ? '#444' : 'transparent';
        };
        layersContainer.appendChild(btn);
    }

    container.appendChild(btnCapasToggle);
    container.appendChild(layersContainer);
}
