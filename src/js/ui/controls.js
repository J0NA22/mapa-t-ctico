import * as PIXI from 'pixi.js';

/**
 * Añade la funcionalidad de pantalla completa a la aplicación.
 */
export function setupFullscreen() {
    const btnFullscreen = document.createElement('button');
    btnFullscreen.textContent = 'Pantalla Completa';
    btnFullscreen.onclick = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    };
    document.getElementById('toolbar-section').appendChild(btnFullscreen);
}
