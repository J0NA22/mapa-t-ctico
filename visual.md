# Guía de Estilo Visual — TCP Replay (Observer Map)

Sistema visual oscuro, táctico y de alto contraste orientado a esports / broadcast. Combina fondos azul-carbón profundos, acentos en **amarillo/dorado táctico**, tipografía condensada en **itálica mayúscula** para titulares, cortes geométricos inclinados (`skew` y `clip-path`) y capas de imagen con viñetas/gradientes oscuros.

---

## 1. Filosofía visual

- **Estética**: Broadcast táctico oscuro (*dark esports HUD*).
- **Superficies**: Capas de azul-carbón casi negro con bordes sutiles semitransparentes (`#ffffff1c` – `#ffffff30`) y gradientes lineales diagonales (`105deg`–`115deg`).
- **Acento único dominante**: Dorado/amarillo (`#ffd242` / `#ffd254`) reservado para acciones primarias, estados activos, líneas guía y marca.
- **Geometría**: Bordes rectos o radio pequeño (`0px`–`7px`), inclinaciones tácticas (`skew(-12deg)` / `skew(-22deg)`), botones con corte diagonal (`clip-path: polygon(0 0, 100% 0, 95% 100%, 0 100%)`).
- **Profundidad**: Gradientes + sombras suaves oscuras (`0 12px 32px #0003`, `0 25px 90px #0009`), nunca sombras claras ni neón excesivo.

---

## 2. Paleta de colores

### Base y superficies (Dark Mode)

| Token / Uso | Valor | Descripción |
| :--- | :--- | :--- |
| `--ink` (fondo global) | `#0b0e12` | Fondo base del `body` |
| Fondo cover / header | `#0a0c10` / `#090d13` | Cabecera y portada |
| Fondo viewer / stage | `#080c11` / `#070a10` | Área de visualización |
| `--plate` (superficie) | `#15191f` | Tarjetas y paneles |
| Fondo tarjeta / fila | `linear-gradient(105deg, #1c2330fa, #10151efa)` | Fila interactiva en reposo |
| Fondo filtro / dock | `linear-gradient(115deg, #1b222dfa, #0f141df5 70%)` | Panel de filtros y controles |
| Header portada | `linear-gradient(112deg, #141921, #090b10 40%, #0c1119)` | Barra superior con matiz |
| Control / input | `#14181e` | Campos `input` y `select` |
| Botón secundario | `#1a2028` / `#222731` | Botones neutros |
| Hover botón neutro | `#303744` | Estado hover de botones |

### Bordes y divisores

| Uso | Valor |
| :--- | :--- |
| `--border` | `#2b3039` |
| Borde botón neutro | `#363e49` (hover: `#555e6a`) |
| Borde input / select | `#353b46` |
| Borde sutil sobre panel | `#ffffff1c` – `#ffffff21` |
| Divisor horizontal sutil | `#ffffff35` – `#ffffff40` |
| Línea dorada en header | `#ffd2428c` (cover) / `2px solid #ffd242` (barra fija) |

### Texto

| Uso | Valor |
| :--- | :--- |
| Texto principal | `#f4f5f6` / `#ffffff` |
| Texto secundario / párrafo | `#c6ced8` / `#e0e3e6` |
| `--muted` | `#9ba5b4` |
| Texto auxiliar / metadatos | `#a7b0bf` / `#b6c2d1` |
| Texto sobre botón dorado | `#090c10` / `#181608` |
| Texto deshabilitado | `#848c9a` / `#929ba7` |

### Acentos y estados

| Token / Uso | Valor |
| :--- | :--- |
| `--gold` (base) | `#ffd254` |
| `--gold` (home / portada) | `#ffd242` |
| Gradiente CTA primario | `linear-gradient(108deg, #ffe37c, #ffca2f)` |
| Hover dorado | `#ffde83` / `#ffdf7a` |
| Estado activo suave (tab) | `#ffcf3614` con `box-shadow: inset 0 -2px #ffd242` |
| Fila seleccionada / hover | `linear-gradient(105deg, #332e20, #15191e 60%)` + `inset 3px 0 #ffd242` |
| `--blue` | `#36b7ea` |
| `--red` | `#ff5361` |
| Estado conectado / online | `#50ebbb` (con glow `0 0 10px #50ebbb`) |
| Aviso / warning | texto `#ffdb9c` / `#ffbf85`, fondo `#392818` |

---

## 3. Tipografía

El proyecto usa fuentes locales `.woff2` cargadas en `public/styles/fonts.css`:

| Rol | Familia | Pesos / Estilo | Uso |
| :--- | :--- | :--- | :--- |
| **Display / Titulares** (`--heading`) | `"TCP Barlow", Impact, sans-serif` | `700 italic` / `700 normal` | `h1`, `h2` de sección, títulos de tarjetas, etiquetas de mapa |
| **Cuerpo / UI portada** (`--body`) | `"TCP Manrope", Arial, sans-serif` | `400`, `700` | Párrafos, eyebrow, botones principales, tooltips |
| **UI general** (`--ui`) | `"TCP Hind Siliguri", "Segoe UI", system-ui, sans-serif` | `400` | Texto base de la app |
| **Números tabulares** (`--nums`) | `"TCP GFF Devanagari", "TCP Hind Siliguri", sans-serif` | `400` + `tabular-nums` | Relojes, contadores, timestamps |

### Escala tipográfica clave

- **Eyebrow**: `clamp(13px, 1.08vw, 20px)`, `700`, `letter-spacing: .32em`, mayúsculas.
- **Hero H1**: `italic 700 min(9.42vw, 180px)/1`, `text-transform: uppercase`, `text-shadow: 0 8px 30px #05080e80`. En móvil (`≤760px`): `13.8vw`.
- **Heading de sección (indexed)**: `italic 700 clamp(46px, 5.2vw, 82px)/1`, `text-transform: uppercase`.
- **Subtítulo de barra (`#mapBar h2`)**: `700 clamp(16px, 1.33vw, 26px)/1.2`, `letter-spacing: .055em`, mayúsculas.
- **Párrafo de portada**: `400 clamp(17px, 1.56vw, 30px)/1.5`, color `#e0e3e6`, `max-width: 25em`.
- **CTA principal**: `700 clamp(17px, 1.5vw, 29px)/1.25`.
- **Contador / reloj**: `font-variant-numeric: tabular-nums`.

---

## 4. Layout y espaciado

- **Margen lateral fluido**: `--edge: clamp(16px, 4vw, 76px)`.
- **Contenedor estándar**: `width: min(1136px, 91vw); margin: auto;`.
- **Contenedor fluido con margen**: `width: calc(100% - 2 * var(--edge)); margin-inline: auto;`.
- **Altura de header**: `clamp(72px, 9vh, 94px)` en portada, `76px` en vista indexada, `64px` en móvil (`≤650px`).
- **Grid de tarjetas de mapa (portada)**: `grid-template-columns: repeat(5, 1fr); gap: 1vw;`. En móvil (`≤760px`): `repeat(6, 1fr)` (3 arriba con `span 2`, 2 abajo con `span 3`).
- **Grid de filtros**: `grid-template-columns: minmax(150px,1.1fr) minmax(128px,.95fr) minmax(170px,1.55fr) minmax(130px,1fr) auto; gap: 12px; align-items: end;`.
- **Grid de fila / sala**:
  - Escritorio (`≥981px`): `112px minmax(0,1.7fr) 1fr minmax(140px,1.35fr) .8fr auto`, `gap: 20px`.
  - Base: `52px minmax(135px,2fr) 1fr minmax(100px,1fr) 1fr auto`.

### Breakpoints principales

| Breakpoint | Cambio principal |
| :--- | :--- |
| `≤980px` | Filas compactas con miniatura de `52x52px` |
| `≤760px` | Hero `h1` más grande en `vw`, grid de mapas 3+2, ocultar `#scope` |
| `≤650px` | Header de `64px`, fuentes más compactas, botones de filtro a ancho completo |
| `≤450px` / `≤430px` | Ocultar elementos secundarios (contador, icono del botón) |
| `≤345px` | `--edge: 12px` |

---

## 5. Componentes y firma visual

### A. Header con acento inclinado

- Fondo oscuro con gradiente diagonal y línea inferior dorada (`1px solid #ffd2428c`).
- Detalle geométrico en la esquina inferior izquierda (`::after`): barra dorada de `clamp(92px, 10vw, 150px)` × `3px` con `transform: skew(-22deg)`.

### B. Eyebrow con rayas tácticas

```css
.eyebrow {
  display: flex;
  align-items: center;
  gap: .92em;
  font: 700 clamp(13px, 1.08vw, 20px)/1.3 var(--body);
  letter-spacing: .32em;
  color: var(--gold);
  text-transform: uppercase;
}
.eyebrow i {
  width: 1.65em;
  height: .75em;
  background: repeating-linear-gradient(110deg, var(--gold) 0 6px, transparent 6px 9px);
}
```

### C. Botón CTA táctico (corte diagonal)

```css
.btn-tactical {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .68em;
  padding: .94em 1.55em;
  font: 700 clamp(17px, 1.5vw, 29px)/1.25 var(--body);
  color: #181608;
  background-image: linear-gradient(108deg, #ffe37c, #ffca2f);
  border: 0;
  border-radius: 0;
  clip-path: polygon(0 0, 100% 0, 95% 100%, 0 100%);
  cursor: pointer;
  transition: filter .18s, transform .18s;
}
.btn-tactical:hover:not(:disabled) {
  filter: brightness(1.09);
  transform: translateY(-2px);
}
```

### D. Fondo panorámico con viñeta + cuadrícula sutil

- Imagen a pantalla completa (`background-size: cover`) con doble gradiente oscuro para legibilidad del texto a la izquierda y transición al fondo abajo:
  ```css
  background:
    linear-gradient(180deg, #080b10ab, transparent 48%, #0b0d1177 69%, #0b0d11),
    linear-gradient(90deg, #090c10, #0b0e12f3, #0b0f15b0, #14202535, #10172260);
  ```
- Cuadrícula táctica sutil con máscara radial:
  ```css
  background:
    linear-gradient(#fff1 1px, transparent 1px),
    linear-gradient(90deg, #fff1 1px, transparent 1px);
  background-size: 7vw 7vw;
  mask-image: radial-gradient(ellipse 40% 46% at 75% 40%, #000, transparent);
  ```

### E. Tarjetas de selección de fondo / categoría (`#tiles button`)

- `aspect-ratio: 2.53`, `border-radius: 5px`, `box-shadow: inset 0 0 0 1px #ffffff30`.
- Texto en `italic 700 uppercase`, alineado abajo a la izquierda con `text-shadow: 0 1px 4px black`.
- Overlay oscuro inferior y `filter: saturate(.72)` en reposo; `saturate(1.25) brightness(1.1)` y borde `#ffd242cf` cuando está activo.
- Barra de progreso inferior de `4px` en `--gold` escalada con `transform: scaleX(var(--fill, 0))`.

### F. Encabezado de grupo / fecha

- Barra vertical dorada inclinada a la izquierda (`width: 4px; height: 1em; background: var(--gold); transform: skew(-12deg);`).
- Línea horizontal sutil a la derecha (`flex: 1; height: 1px; background: #ffffff35;`).

### G. Barra de carga tipo *scanline*

- Pista de `3px` con `background: #323743` y un haz animado:
  ```css
  background: linear-gradient(90deg, transparent, #ffd242, #fff1af);
  animation: scanLine 1.25s infinite ease-in-out;
  ```

### H. Tooltip flotante dorado (`#seekPreview`)

- Fondo `var(--gold)`, texto `#090c10`, `font: 700 13px "TCP Manrope", sans-serif`, `font-variant-numeric: tabular-nums`, `border-radius: 3px`, `box-shadow: 0 3px 12px #0008`.

---

## 6. Movimiento y accesibilidad

- **Transiciones cortas y precisas**: `.15s`–`.18s` para hover/focus de controles; `.25s` para zoom de miniaturas (`scale(1.09)`); `.85s`–`.95s ease` para crossfade de fondos panorámicos.
- **Hover seguro**: envolver desplazamientos (`translateY(-4px)`, `translateY(-2px)`, `scale(1.09)`) en `@media (hover:hover) and (prefers-reduced-motion:no-preference)`.
- **Reduced motion**: desactivar transiciones de fondo y animación de `scanLine` bajo `@media (prefers-reduced-motion: reduce)`.
- **Focus visible**: `outline: 2px solid var(--gold); outline-offset: 2px;` (en botones CTA con `clip-path`, usar `box-shadow: inset 0 0 0 4px white;`).

---

## 7. Plantilla base CSS para replicar el estilo

Copia y pega este bloque como punto de partida en tu nueva página:

```css
:root {
  color-scheme: dark;
  --edge: clamp(16px, 4vw, 76px);
  --ink: #0b0e12;
  --plate: #15191f;
  --border: #2b3039;
  --muted: #9ba5b4;
  --gold: #ffd242;
  --blue: #36b7ea;
  --red: #ff5361;
  --heading: "Barlow", Impact, sans-serif;
  --body: "Manrope", "Segoe UI", system-ui, sans-serif;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--ink);
  color: #f4f5f6;
  font: 400 16px/1.5 var(--body);
  -webkit-font-smoothing: antialiased;
}

.topbar {
  position: relative;
  height: clamp(72px, 9vh, 94px);
  padding: 0 var(--edge);
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(112deg, #141921, #090b10 40%, #0c1119);
  border-bottom: 1px solid #ffd2428c;
  box-shadow: 0 4px 26px #0003;
}
.topbar::after {
  content: "";
  position: absolute;
  bottom: -1px;
  left: var(--edge);
  width: clamp(92px, 10vw, 150px);
  height: 3px;
  background: var(--gold);
  transform: skew(-22deg);
}

.hero-title {
  font: italic 700 min(9.42vw, 180px)/1 var(--heading);
  text-transform: uppercase;
  text-shadow: 0 8px 30px #05080e80;
  margin: .06em 0 .19em -.055em;
}

.panel {
  background: linear-gradient(115deg, #1b222dfa, #0f141df5 70%);
  border: 1px solid #ffffff21;
  border-radius: 7px;
  box-shadow: 0 12px 32px #0003;
  padding: 18px 20px;
}

.row-card {
  background: linear-gradient(105deg, #1c2330fa, #10151efa);
  border: 1px solid #ffffff1c;
  border-radius: 5px;
  transition: border-color .18s, background-color .18s;
}
.row-card:hover {
  border-color: var(--gold);
  box-shadow: inset 3px 0 var(--gold);
  background: linear-gradient(105deg, #332e20, #15191e 60%);
}

:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}
```

> **Tip**: Para un resultado idéntico al proyecto original, carga las fuentes **Barlow** (`700` y `700 italic`) y **Manrope** (`400` y `700`) desde Google Fonts o reutilizando los archivos `.woff2` de `public/media/fonts/`.

---

## 8. Archivos fuente analizados

- [theme.css](file:///c:/Users/jlsar/Desktop/TCP-Observer-Tools/apps/observer-map/public/styles/theme.css)
- [base.css](file:///c:/Users/jlsar/Desktop/TCP-Observer-Tools/apps/observer-map/public/styles/base.css)
- [layout.css](file:///c:/Users/jlsar/Desktop/TCP-Observer-Tools/apps/observer-map/public/styles/layout.css)
- [home.css](file:///c:/Users/jlsar/Desktop/TCP-Observer-Tools/apps/observer-map/public/styles/home.css)
- [rooms.css](file:///c:/Users/jlsar/Desktop/TCP-Observer-Tools/apps/observer-map/public/styles/rooms.css)
- [player.css](file:///c:/Users/jlsar/Desktop/TCP-Observer-Tools/apps/observer-map/public/styles/player.css)
- [fonts.css](file:///c:/Users/jlsar/Desktop/TCP-Observer-Tools/apps/observer-map/public/styles/fonts.css)
- [page.mjs](file:///c:/Users/jlsar/Desktop/TCP-Observer-Tools/apps/observer-map/views/page.mjs)
- [home.mjs](file:///c:/Users/jlsar/Desktop/TCP-Observer-Tools/apps/observer-map/views/home.mjs)
