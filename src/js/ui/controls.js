/**
 * Conecta el botón #fullscreen de la barra izquierda al modo pantalla completa.
 */
export function setupFullscreen() {
    const btnFullscreen = document.getElementById('fullscreen');
    const target = document.getElementById('mapStage') || document.documentElement;
    if (!btnFullscreen) return;

    btnFullscreen.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            target.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
    });
}
