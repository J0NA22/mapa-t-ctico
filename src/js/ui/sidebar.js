/**
 * Crea el panel lateral UI y lo vincula al gestor de capas con contadores.
 * Incluye selector de mapas encima de la sección de capas.
 */
export function createSidebar(layerManager, categoryMap, objectCounts, onMapChange = null, currentMapName = 'Bermuda') {
    const container = document.getElementById('layers-section') || document.getElementById('sidebar');
    container.innerHTML = ''; // Limpiar contenido previo

    // --- SECCIÓN MAPAS ---
    const btnMapas = document.createElement('button');
    btnMapas.textContent = `Mapas (${currentMapName}) ▼`;
    btnMapas.style.fontWeight = 'bold';
    btnMapas.style.background = '#1e1e1e';
    btnMapas.style.width = '100%';
    btnMapas.style.textAlign = 'left';
    btnMapas.style.padding = '10px';
    btnMapas.style.color = '#fff';
    btnMapas.className = 'sidebar-dropdown-btn';
    btnMapas.style.marginBottom = '8px'; // espacio consistente

    const mapsContainer = document.createElement('div');
    mapsContainer.style.display = 'none';
    mapsContainer.style.flexDirection = 'column';
    mapsContainer.style.gap = '6px';
    mapsContainer.style.marginBottom = '8px'; // espacio consistente con la sección de capas

    let mapsVisible = false;
    btnMapas.onclick = () => {
        mapsVisible = !mapsVisible;
        mapsContainer.style.display = mapsVisible ? 'flex' : 'none';
        btnMapas.textContent = mapsVisible ? `Mapas (${currentMapName}) ▲` : `Mapas (${currentMapName}) ▼`;
    };

    const mapOptions = ['Bermuda', 'Purgatorio', 'Kalahari', 'Nexterra', 'Solara'];
    const mapButtons = []; // referencia a los botones de mapa para cambiar color

    mapOptions.forEach(name => {
        const btn = document.createElement('button');
        btn.textContent = name;
        btn.style.width = '100%';
        btn.style.background = name === currentMapName ? '#0055ff' : '#2a2a2a';
        btn.style.color = '#fff';
        btn.style.marginBottom = '4px';
        mapButtons.push(btn);
        btn.onclick = async () => {
            if (name === currentMapName) return;
            // Cambiar el mapa seleccionado
            currentMapName = name;
            // Actualizar color de los botones de mapa
            mapButtons.forEach(b => b.style.background = '#2a2a2a');
            btn.style.background = '#0055ff';
            if (onMapChange) {
                await onMapChange(name);
            }
        };
        mapsContainer.appendChild(btn);
    });

    container.appendChild(btnMapas);
    container.appendChild(mapsContainer);

    // --- SECCIÓN CAPAS ---
    const btnCapasToggle = document.createElement('button');
    btnCapasToggle.textContent = 'Capas ▼';
    btnCapasToggle.style.fontWeight = 'bold';
    btnCapasToggle.style.background = '#1e1e1e';
    btnCapasToggle.style.width = '100%';
    btnCapasToggle.style.textAlign = 'left';
    btnCapasToggle.style.padding = '10px';
    btnCapasToggle.className = 'sidebar-dropdown-btn';
    btnCapasToggle.style.color = '#fff';
    btnCapasToggle.style.marginTop = '8px'; // espacio consistente con Mapas

    const layersContainer = document.createElement('div');
    layersContainer.style.display = 'none';
    layersContainer.style.flexDirection = 'column';
    layersContainer.style.gap = '8px'; // Ajusta este valor (ej. 4px para menos espacio, 12px para más)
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
        const label = catName.charAt(0).toUpperCase() + catName.slice(1);
        const btn = document.createElement('button');
        btn.innerHTML = hasCount
            ? `<span style="display:inline-block; width: 45px; font-weight: bold; color: #00ff1e;">${objectCounts[catName]}</span> ${label}`
            : label;
        btn.style.width = '100%';

        let visible = container ? container.visible : true;
        btn.onclick = () => {
            visible = !visible;
            layerManager.toggleLayer(catName);
            btn.style.opacity = visible ? '1' : '0.5';
            btn.style.borderColor = visible ? '#444' : 'transparent';
        };
        btn.style.opacity = visible ? '1' : '0.5';
        btn.style.borderColor = visible ? '#444' : 'transparent';
        layersContainer.appendChild(btn);
    }

    container.appendChild(btnCapasToggle);
    container.appendChild(layersContainer);
}