/**
 * Gestiona figuras geométricas, rutas, zonas y exportación del mapa.
 */
export class TacticalTools {
    constructor(drawingTool, worldContainer, app, sprite) {
        this.drawing = drawingTool;
        this.world = worldContainer;
        this.app = app;
        this.sprite = sprite;
    }

    /**
     * Exporta el canvas actual a una imagen PNG preservando las proporciones.
     */
    exportToPNG() {
        const canvas = this.app.renderer.extract.canvas(this.world);
        const link = document.createElement('a');
        link.download = 'mapa-tactico-bermuda.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    }
}
