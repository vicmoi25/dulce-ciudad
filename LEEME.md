# Dulce Ciudad · web

Web estática (HTML + CSS + JS, sin instalaciones). Se abre con doble clic en `index.html`.

## Subir a Hostinger
1. Sube **todo el contenido** de esta carpeta a `public_html` (incluye el archivo oculto `.htaccess`).
2. La carpeta `assets/photos/source/` son los originales: no hace falta subirla.
3. Si cambias `styles.css` o `main.js`, actualiza el `?v=20261209` en `index.html` (por ejemplo a la fecha del día) para que nadie vea la versión vieja.

## Datos que conviene confirmar antes de publicar
**Precios reales** (tomados de las pizarras y etiquetas de la barra): todos los cafés y bebidas, croissant S/ 5, croissant de pollo o mixto S/ 12, croissant de chocolate S/ 8, media luna S/ 3.50, keke S/ 6 y alfajor S/ 5.

**Precios de referencia por confirmar.** Son estimados porque no aparecen en ninguna fuente pública:
- Porciones: tres leches 12 · cheesecake frutos rojos 14 · pie de limón 12 · pie de pecanas 13 · carrot cake 13 · chocomaracuyá 13 · torta de chocolate 12 · tiramisú 14 · profiteroles 14 · enrollado de lúcuma 10 · crema volteada 10
- Cuchareables 8 oz (chirimoya, chocolate con lúcuma) 14 · helado artesanal 8
- Desayuno Dulce Ciudad 25 · desayuno con tostones 22 · sándwich de pollo con palta 18 · empanadas 9 · focaccia 14.50 · croissant relleno de crema 9

**Horario:** se usa el de Instagram (lun–sáb 8:00 a.m. – 9:30 p.m.). Google Maps dice que cierra a las 9:00 p.m. Para cambiarlo, edita `lib/manifest.js` y los textos de horario en `index.html`.

## Fotos
Las fotos del local, la terraza, el desayuno, las bebidas, la empanada, los croissants, el enrollado y la torta de chocolate son de Dulce Ciudad.
Cuatro imágenes son ilustrativas (Creative Commons, con créditos en `creditos.html`):
`tres-leches.webp`, `cheesecake-frutos-rojos.webp`, `cuchareable.webp` y `sandwich-pollo-palta.webp`.
Para usar fotos propias, reemplaza esos archivos en `assets/img/` por fotos de Dulce Ciudad con **el mismo nombre** (formato .webp) y quita la línea correspondiente de `creditos.html`.

## Dónde cambiar cosas
- Número de WhatsApp y horario del indicador "Abierto ahora": `lib/manifest.js`
- Textos, platos y precios: `index.html` (sección "La carta")
- Colores y tipografías: al inicio de `styles.css`
