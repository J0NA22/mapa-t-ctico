# Explicación del Proyecto: Mapa Táctico Free Fire

Este documento detalla la estructura y responsabilidad de cada archivo en la arquitectura modular de la aplicación.

## 1. Núcleo (Core) - `src/js/core/`
Estos archivos gestionan la lógica base y el estado de la aplicación.

- **`map-engine.js`**: Inicializa PixiJS, gestiona el contenedor principal, carga la imagen del mapa y controla la transformación de coordenadas base.
- **`coordinate-system.js`**: Lógica de conversión entre las coordenadas del JSON del juego y las posiciones (píxeles) sobre la imagen del mapa.
- **`layer-manager.js`**: Gestor de capas visuales. Permite mostrar, ocultar y organizar los diferentes tipos de elementos (dibujos, zonas, objetos, etc.).
- **`history-manager.js`**: Implementa el sistema de "Deshacer/Rehacer" (Undo/Redo) para todas las acciones tácticas.
- **`storage.js`**: Maneja la persistencia de datos (guardado y carga de proyectos) utilizando el almacenamiento local del navegador.

## 2. Objetos (Objects) - `src/js/objects/`
Gestión de los puntos de referencia cargados desde el archivo JSON.

- **`object-loader.js`**: Punto de entrada para leer el archivo JSON, clasificar los objetos y procesarlos.
- **`object-manager.js`**: Administra la colección de objetos cargados (añadir, eliminar, filtrar por categoría).
- **`object-classifier.js`**: Define las reglas para identificar qué tipo de objeto es cada registro (Arsenal, Tienda, etc.) y asignarle el icono correspondiente.
- **`marker-renderer.js`**: Crea las representaciones visuales (Sprites de PixiJS) para los objetos clasificados.

## 3. Herramientas (Tools) - `src/js/tools/`
Lógica de interacción para crear elementos tácticos sobre el mapa.

- **`drawing.js`**: Lápiz de dibujo libre.
- **`shapes.js`**: Herramientas para crear formas geométricas (rectángulos, círculos, líneas, flechas).
- **`danger-markers.js`**: Lógica específica para colocar marcadores de peligro.
- **`airplane.js`**: Dibujo y gestión de la trayectoria del avión.
- **`zones.js`**: Creación y manipulación manual de zonas.
- **`rotation.js`**: Herramientas para definir rutas de rotación.
- **`selection.js`**: Lógica para seleccionar, mover y editar elementos existentes.
- **`tactical-features.js`**: Funcionalidades auxiliares para herramientas tácticas.

## 4. Interfaz (UI) - `src/js/ui/`
Componentes de la interfaz de usuario que interactúan con el motor gráfico.

- **`toolbar.js`**: Barra de herramientas superior.
- **`sidebar.js`**: Panel lateral para activar/desactivar capas y mostrar estadísticas.
- **`zones-panel.js`**: Panel específico para configurar y gestionar las zonas.
- **`controls.js`**: Controles globales como la funcionalidad de pantalla completa.

## 5. Entrada Principal
- **`main.js`**: Punto de entrada de la aplicación. Instancia los motores, carga los datos iniciales, conecta los módulos de herramientas con la interfaz y gestiona los eventos globales (zoom, puntero).
- **`index.html`**: Estructura base HTML que contiene el contenedor (`div#map-container`) donde PixiJS renderiza el mapa.
- **`main.css`**: Estilos globales de la aplicación.
