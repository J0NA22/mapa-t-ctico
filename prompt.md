# PROMPT MAESTRO: DESARROLLO DE UNA HERRAMIENTA DE MAPAS TÁCTICOS PARA FREE FIRE

## 1. Rol y objetivo

Actúa como un desarrollador senior especializado en aplicaciones web interactivas, sistemas de cartografía, motores gráficos 2D y herramientas de planificación táctica para videojuegos.

Quiero desarrollar una aplicación web que permita visualizar, analizar y planificar estrategias sobre los mapas de Free Fire.

La herramienta estará inspirada en las funcionalidades y experiencia de usuario del apartado de mapas de PROYECTN:

https://proyectn.com/herramienta/

No quiero una copia exacta de su interfaz. Quiero desarrollar una herramienta propia, con una experiencia visual moderna, intuitiva y orientada al análisis competitivo.

El primer mapa que se implementará será Bermuda. La arquitectura debe permitir agregar otros mapas posteriormente sin tener que reconstruir el sistema.

**Cambio importante de arquitectura:** ahora se utilizará una única imagen de alta calidad por mapa. No se implementará un sistema de imágenes HD por ubicaciones ni sustitución de imágenes al hacer zoom. Todo el sistema gráfico trabajará sobre la imagen original del mapa.

## 2. Tecnologías

Utiliza las siguientes tecnologías:

- HTML5.
- CSS3.
- JavaScript modular (ES Modules).
- Vite como entorno de desarrollo.
- PixiJS como motor gráfico 2D.
- JSON para almacenar coordenadas, referencias y configuraciones de objetos.
- LocalStorage o IndexedDB para guardar configuraciones y trabajos del usuario.

Por ahora no implementar backend ni autenticación.

La aplicación debe tener una arquitectura modular, escalable y fácil de mantener.

## 3. Estructura existente de archivos

Ya existe una carpeta principal llamada `map`, que contiene los siguientes directorios:

```text
map/
│
├── icons/
│   ├── arsenal-on.png
│   ├── shop.png
│   ├── cofre.png
│   ├── lanzadera.png
│   └── revival.png
│
├── map_assets/
│   └── [Imagenes de los mapas]
│
└── json/
    └── [Archivo JSON con puntos de referencia y coordenadas]
```

### 3.1. Carpeta icons

Esta carpeta contiene las imágenes que deben utilizarse como iconos visuales de los objetos del mapa.

La relación inicial es:

| Archivo | Categoría |
|---|---|
| `arsenal-on.png` | Arsenales |
| `shop.png` | Tiendas |
| `cofre.png` | Cofres |
| `lanzadera.png` | Lanzaderas |
| `revival.png` | Corazones / puntos de reanimación |

Utiliza estos archivos directamente. No sustituyas los iconos por emojis ni por imágenes genéricas.

Los iconos deben conservar una apariencia clara y reconocible, con tamaños apropiados para visualizarse tanto con zoom alejado como cercano.

### 3.2. Carpeta map_assets

Contiene las imágenes de los mapas disponibles.

El mapa debe identificarse mediante su nombre de archivo. Para esta primera implementación, selecciona la imagen cuyo nombre contiene `bermuda`.

No inventes nombres de archivos ni rutas. Inspecciona el contenido real de la carpeta para identificar la imagen correcta.

La imagen seleccionada será la única imagen utilizada como mapa base de Bermuda.

Debe conservar su proporción original y utilizarse como referencia para posicionar todos los objetos.

### 3.3. Carpeta json

Contiene actualmente un archivo JSON con puntos de referencia y coordenadas dentro del mapa.

Este archivo es la fuente principal de información para cargar los objetos.

**Antes de desarrollar el importador, inspecciona el archivo JSON completo y determina:**

- Su estructura.
- Los nombres de sus propiedades.
- Cómo se identifican los tipos de objetos.
- Cómo están representadas las coordenadas.
- Si las coordenadas pertenecen al mundo del juego o a la imagen.
- Si existen identificadores, nombres o descripciones.
- Si hay información adicional que pueda aprovecharse.

No asumas una estructura JSON que no hayas comprobado.

No modifiques ni sobrescribas el archivo original.

## 4. Sistema de coordenadas y posicionamiento

Esta es una de las partes más importantes del proyecto.

La aplicación debe interpretar las coordenadas proporcionadas en el JSON y convertirlas a posiciones correctas sobre la imagen de Bermuda.

Las coordenadas cardinales identificadas inicialmente son:

| Punto cardinal | X | Z |
|---|---:|---:|
| Norte | 594 | 1010 |
| Sur | 470 | -790 |
| Este | 1420 | 118 |
| Oeste | -380 | -118 |

Estos valores representan los puntos extremos cardinales del mapa.

Deben utilizarse como referencias iniciales, no como esquinas de un rectángulo.

### Requisitos

- Crear un módulo independiente `coordinate-system.js`.
- Implementar conversión entre coordenadas del juego y coordenadas en píxeles.
- Identificar el sistema de coordenadas utilizado por el JSON.
- Determinar la orientación de los ejes.
- Considerar que la imagen puede no tener una relación perfectamente lineal con los puntos cardinales.
- Permitir calibrar el sistema mediante puntos de referencia conocidos.
- Mantener la posición de los objetos independientemente del nivel de zoom.
- Evitar que los iconos se desplacen o deformen al hacer zoom.

Si el JSON contiene coordenadas de píxeles, determina cómo se relacionan con las dimensiones originales de la imagen.

Si contiene coordenadas del mundo del juego, implementa la transformación necesaria para convertirlas a píxeles.

Si la información disponible no permite una transformación precisa, identifica qué datos faltan y explica cómo resolverlo. No inventes posiciones.

La conversión debe estar centralizada para que todos los módulos utilicen el mismo sistema.

## 5. Carga automática de objetos desde JSON

Quiero que la aplicación identifique y coloque automáticamente en el mapa todos los objetos que estén registrados en el JSON.

Esta funcionalidad debe ser independiente de las herramientas de dibujo.

### Funcionamiento esperado

1. Leer los archivos JSON de la carpeta correspondiente.
2. Analizar su contenido.
3. Identificar los registros que representan objetos del mapa.
4. Clasificar cada objeto según su categoría.
5. Obtener sus coordenadas.
6. Convertirlas al sistema de píxeles de la imagen.
7. Cargar el icono correspondiente desde `icons`.
8. Dibujar el marcador en su ubicación correcta.

### Relación entre categorías e iconos

- Arsenal → `arsenal-on.png`
- Tienda → `shop.png`
- Cofre → `cofre.png`
- Lanzadera → `lanzadera.png`
- Corazón / reanimación → `revival.png`

Si el JSON utiliza nombres o identificadores distintos para estas categorías, crea un sistema de equivalencias configurable.

No descartes registros simplemente porque su nombre no coincida exactamente con los nombres de los iconos.

Si existen objetos cuyo tipo no puede identificarse, clasifícalos como desconocidos y muestra esa información en los registros de diagnóstico. No les asignes un icono arbitrario.

### Gestión de objetos

Cada objeto debe poder tener:

- Identificador.
- Categoría.
- Coordenadas originales.
- Posición convertida en píxeles.
- Icono asociado.
- Nombre o descripción, cuando estén disponibles.

Los datos originales deben conservarse sin modificaciones.

### Validaciones

El sistema debe:

- Detectar registros incompletos.
- Detectar coordenadas inválidas.
- Evitar duplicados cuando exista un identificador estable.
- Informar cuántos objetos se han cargado.
- Informar cuántos registros no pudieron procesarse.
- Mostrar errores útiles en consola sin detener toda la aplicación.

## 6. Motor gráfico del mapa

Utiliza PixiJS para gestionar la representación gráfica.

El mapa debe cargarse desde la imagen identificada en `map_assets`.

### Funcionalidades

- Zoom mediante rueda del ratón.
- Desplazamiento mediante arrastre.
- Zoom centrado en la posición del cursor.
- Límites razonables de acercamiento y alejamiento.
- Selección de objetos.
- Visualización de iconos.
- Capas independientes.
- Pantalla completa.

### Comportamiento de los iconos

Los iconos deben permanecer visualmente legibles.

Evita que aumenten excesivamente de tamaño cuando se aplica zoom al mapa.

Implementa una estrategia para mantener un tamaño visual controlado, independientemente de la escala del mapa.

Los objetos deben permanecer anclados a sus coordenadas reales del mapa.

**Importante:** el mapa base nunca debe cambiar por una imagen diferente al aplicar zoom. Siempre se utilizará la misma imagen original.

## 7. Interfaz principal

La aplicación debe tener una interfaz moderna, limpia y funcional.

### Área central

- Mapa interactivo.
- Zoom y desplazamiento.
- Objetos cargados desde JSON.
- Dibujos y elementos tácticos.
- Selección y manipulación de elementos.
- Modo pantalla completa.

### Barra de herramientas

Debe contener:

1. Seleccionar y mover.
2. Lápiz de dibujo libre.
3. Líneas.
4. Flechas.
5. Rectángulos.
6. Círculos.
7. Borrador.
8. Deshacer.
9. Rehacer.
10. Limpiar elementos del proyecto.

### Panel lateral

Debe permitir activar y desactivar categorías de objetos:

- Arsenales.
- Tiendas.
- Cofres.
- Lanzaderas.
- Corazones / puntos de reanimación.
- Otros objetos.

Cada categoría debe poder mostrarse u ocultarse independientemente.

Cuando se desactive una categoría, sus objetos deben desaparecer visualmente sin eliminarse del JSON ni de los datos internos.

El panel debe mostrar también el número de objetos cargados por categoría, cuando sea posible.

## 8. Herramientas tácticas

### Marcadores de peligro

Permitir señalar ubicaciones importantes o peligrosas del mapa.

### Trayectoria del avión

Permitir dibujar la trayectoria del avión al inicio de la partida.

Debe poder modificarse, seleccionarse y eliminarse.

### Zonas

Permitir representar manualmente:

- Zona 1.
- Zona 2.
- Zona 3.

Las zonas deben poder dibujarse, modificarse, moverse y eliminarse.

No implementar simulación automática de zonas.

### Rutas de rotación

Permitir dibujar rutas de desplazamiento entre ubicaciones.

Las rutas deben representarse mediante líneas y flechas personalizables.

### Tiempos de zona

Permitir incorporar referencias temporales a las zonas y a los movimientos tácticos.

## 9. Sistema de capas

Implementa un sistema que permita gestionar independientemente:

- Mapa base.
- Objetos del JSON.
- Dibujos.
- Marcadores de peligro.
- Trayectoria del avión.
- Zonas.
- Rutas de rotación.

El usuario debe poder mostrar u ocultar las capas sin eliminar su contenido.

Los elementos creados manualmente deben poder seleccionarse, modificarse y eliminarse.

## 10. Exportación y guardado

Implementar:

- Exportación del mapa táctico a PNG.
- Conservación de la calidad de la imagen original.
- Inclusión de los elementos visibles.
- Guardado local de los proyectos.
- Recuperación de proyectos guardados.
- Conservación de las configuraciones de capas.

La exportación debe respetar las posiciones y proporciones de los elementos.

## 11. Arquitectura sugerida

Conserva una arquitectura modular similar a esta:

```text
project/
│
├── map/
│   ├── icons/
│   ├── map_assets/
│   └── json/
│
├── src/
│   ├── css/
│   │   ├── main.css
│   │   ├── map.css
│   │   ├── toolbar.css
│   │   └── sidebar.css
│   │
│   ├── js/
│   │   ├── core/
│   │   │   ├── map-engine.js
│   │   │   ├── coordinate-system.js
│   │   │   ├── zoom-manager.js
│   │   │   └── layer-manager.js
│   │   │
│   │   ├── objects/
│   │   │   ├── object-loader.js
│   │   │   ├── object-manager.js
│   │   │   ├── object-classifier.js
│   │   │   └── marker-renderer.js
│   │   │
│   │   ├── tools/
│   │   │   ├── drawing.js
│   │   │   ├── rotation.js
│   │   │   ├── airplane.js
│   │   │   └── zones.js
│   │   │
│   │   └── ui/
│   │       ├── toolbar.js
│   │       ├── sidebar.js
│   │       └── controls.js
│   │
│   ├── data/
│   │   └── maps.json
│   │
│   └── main.js
│
├── index.html
├── package.json
└── vite.config.js
```

Puedes agregar, eliminar o reorganizar módulos cuando exista una justificación técnica.

La carpeta `map` debe conservarse como ubicación de los recursos originales.

## 12. Metodología de desarrollo

Desarrolla la aplicación por fases.

### Fase 1: Inspección y motor principal

- Inspeccionar la estructura real de `map`.
- Identificar la imagen de Bermuda.
- Inspeccionar el JSON.
- Documentar su estructura.
- Determinar cómo interpretar las coordenadas.
- Configurar Vite y PixiJS.
- Mostrar el mapa.
- Implementar zoom y desplazamiento.
- Preparar la transformación de coordenadas.

### Fase 2: Importador de objetos

- Crear el lector JSON.
- Identificar las categorías.
- Asociar los iconos.
- Convertir coordenadas.
- Dibujar todos los objetos.
- Implementar validaciones y diagnóstico.
- Comprobar visualmente que los objetos coincidan con sus ubicaciones.

### Fase 3: Panel lateral y capas

- Crear el panel de categorías.
- Activar y desactivar objetos.
- Mostrar cantidades por categoría.
- Implementar gestión de capas.

### Fase 4: Herramientas tácticas

- Selección y movimiento.
- Lápiz.
- Líneas.
- Flechas.
- Figuras.
- Borrador.
- Deshacer y rehacer.
- Marcadores de peligro.
- Trayectoria del avión.
- Zonas.
- Rutas de rotación.
- Tiempos de zona.

### Fase 5: Interfaz y exportación

- Refinar el diseño.
- Implementar pantalla completa.
- Exportar PNG.
- Guardar y recuperar proyectos.
- Optimizar rendimiento.
- Corregir errores.

## 13. Reglas de desarrollo

- No inventes datos del mapa.
- No inventes coordenadas.
- No modifiques el JSON original.
- No sustituyas los iconos existentes.
- No generes ubicaciones ficticias para completar categorías.
- No utilices varias imágenes para representar el mismo mapa.
- No implementes sustitución de imágenes por zoom.
- No implementes simulación automática de zonas.
- No concentres toda la lógica en un solo archivo.
- No rompas funcionalidades existentes al agregar otras.

Cuando falten datos, informa qué falta y deja preparado el sistema para incorporarlos.

## 14. Primer objetivo

Comienza únicamente con la Fase 1 y la inspección necesaria para preparar la Fase 2.

Quiero que primero examines los recursos reales que ya existen dentro de la carpeta `map`.

No asumas los nombres exactos de los archivos de mapa ni la estructura del JSON hasta inspeccionarlos.

El primer resultado funcional debe permitir:

1. Visualizar la imagen original de Bermuda.
2. Hacer zoom y desplazarse.
3. Utilizar pantalla completa.
4. Tener preparado el sistema de coordenadas.
5. Leer y analizar el JSON.
6. Identificar los objetos y asociarlos con sus iconos.
7. Preparar su representación automática sobre el mapa.

Antes de implementar la ubicación automática, verifica la correspondencia entre las coordenadas del JSON y la imagen. Si no existe información suficiente para garantizar precisión, explica el problema y plantea una calibración.

**Prioridad absoluta: precisión espacial, carga automática de objetos y estabilidad del motor gráfico.**