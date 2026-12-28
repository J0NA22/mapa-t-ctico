export class CoordinateSystem {
    // Referencias cardinales reales por mapa (en metros del mundo del juego)
    static BERMUDA_BOUNDS = { minX: -380, maxX: 1420, minZ: -790, maxZ: 1010 };

    static MAP_BOUNDS = {
        bermuda: { minX: -380, maxX: 1420, minZ: -790, maxZ: 1010 },
        solara: { minX: -695, maxX: 760, minZ: -708, maxZ: 747 },
        kalahari: { minX: -700, maxX: 700, minZ: -700, maxZ: 700 },
        nexterra: { minX: -600, maxX: 600, minZ: -600, maxZ: 600 },
        // Purgatorio (calibrado con imagen real y purgatorio_points.json)
        purgatorio: { minX: -1030, maxX: 825, minZ: -1060, maxZ: 730 }
    };

    static getBoundsForMap(mapKey = 'bermuda') {
        const key = String(mapKey).toLowerCase();
        if (key.includes('solara')) return CoordinateSystem.MAP_BOUNDS.solara;
        if (key.includes('kalahari')) return CoordinateSystem.MAP_BOUNDS.kalahari;
        if (key.includes('nexterra')) return CoordinateSystem.MAP_BOUNDS.nexterra;
        if (key.includes('purgatorio')) return CoordinateSystem.MAP_BOUNDS.purgatorio;
        return CoordinateSystem.MAP_BOUNDS.bermuda;
    }

    /**
     * Convierte coordenadas del mundo del juego (x, z) a píxeles de la imagen.
     */
    static transform(x, z, mapWidth, mapHeight, bounds = CoordinateSystem.BERMUDA_BOUNDS) {
        const pxX = ((x - bounds.minX) / (bounds.maxX - bounds.minX)) * mapWidth;
        const pxY = ((z - bounds.minZ) / (bounds.maxZ - bounds.minZ)) * mapHeight;

        // Invertir Y porque en web (0,0) es arriba-izquierda
        return { x: pxX, y: mapHeight - pxY };
    }

    /**
     * Convierte un radio en metros del mundo del juego a píxeles del mapa.
     */
    static metersToPixels(meters, mapWidth, bounds = CoordinateSystem.BERMUDA_BOUNDS) {
        const worldSpanX = bounds.maxX - bounds.minX; // 1800 m en Bermuda
        return (meters / worldSpanX) * mapWidth;
    }

    /**
     * Convierte píxeles de la imagen a coordenadas del mundo del juego (x, z).
     */
    static inverseTransform(pxX, pxY, mapWidth, mapHeight, bounds = CoordinateSystem.BERMUDA_BOUNDS) {
        const x = (pxX / mapWidth) * (bounds.maxX - bounds.minX) + bounds.minX;
        const z = ((mapHeight - pxY) / mapHeight) * (bounds.maxZ - bounds.minZ) + bounds.minZ;
        return { x, z };
    }
}
