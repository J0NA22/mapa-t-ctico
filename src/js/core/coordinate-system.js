export class CoordinateSystem {
    // Referencias cardinales reales de Bermuda (en metros del mundo del juego)
    static BERMUDA_BOUNDS = { minX: -380, maxX: 1420, minZ: -790, maxZ: 1010 };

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
