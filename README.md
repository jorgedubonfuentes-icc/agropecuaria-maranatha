# Agropecuaria Maranatha – Sitio web

Rediseño del sitio de Agropecuaria Maranatha (Santa Rita, Copán) con HTML5, CSS3 y JavaScript.

## Estructura

```
index.html          Inicio
nosotros.html       Historia, misión y visión
servicios.html      Servicios técnicos
productos.html      10 categorías + lista de productos filtrada con JS
secadora.html       Proyecto de secadora solar (video)
contacto.html       Sucursales y formulario validado
css/estilos.css     Estilos (variables, Grid, Flexbox, responsive, modo oscuro)
js/app.js           Interactividad
img/                Imágenes (banners, inicio, nosotros, servicios, categorias, productos)
```

## Cómo cumple las indicaciones

| Requisito | Dónde |
|---|---|
| Etiquetas semánticas | `header`, `nav`, `main`, `section`, `article`, `footer` en todas las páginas |
| Un solo `h1` por página | Título de la portada de cada página; el logo ya no es `h1` |
| `alt` en imágenes y `label` en formularios | Todas las imágenes y los 5 campos de `contacto.html` |
| Reset y `box-sizing: border-box` | `css/estilos.css`, sección 2 |
| Flexbox y Grid, sin tablas ni `position: absolute` | La imagen y el texto de portadas y tarjetas se superponen con `grid-area: 1 / 1` |
| Variables en `:root` | 4 colores y 2 fuentes en la sección 1 |
| Responsive (360–480, 768, 1200+) | Media queries en 1024, 768 y 480 px |
| JS externo, sin eventos en línea | `js/app.js` usa `addEventListener` |
| Funcionalidades interactivas | 1) Menú hamburguesa 2) Validación con mensajes 3) Filtro de productos 4) Modo oscuro con `localStorage` |

## Pendiente de completar

- Teléfono, número de WhatsApp (`504XXXXXXXX`) y horario de atención.
- Fotos reales: reemplazar las imágenes provisionales en `img/` usando el **mismo nombre de archivo**.
