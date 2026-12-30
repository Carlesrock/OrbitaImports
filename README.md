# ORBITA — concesionario espacial

Experiencia de concesionario futurista para explorar, visualizar y configurar vehículos espaciales ficticios. El catálogo, los precios y la compra son demostrativos; no se procesan pagos reales.

## Ejecutar localmente

La página usa módulos de Three.js y necesita servirse por HTTP (no abrir `index.html` con `file://`). Desde esta carpeta puedes iniciar un servidor estático con Python:

```powershell
py -m http.server 8000
```

Abre `http://localhost:8000`. Three.js y las tipografías se cargan desde sus CDN; la flota ficticia y las ilustraciones de las tarjetas están incluidas en el proyecto.

## Experiencia

- Explora las siete clases de vehículos y filtra por precio, fabricante, velocidad y capacidad.
- Abre una ficha 3D, gira la nave con el ratón o el tacto y usa la rueda para acercarte.
- Configura color, motor, combustible, interior, asientos, navegación, iluminación y accesorios.
- Guarda una configuración para añadirla al carrito. El carrito se conserva en `localStorage`.
- Prueba los códigos `ORBITA2150` (10 %) y `FIRSTFLIGHT` (5 %) y finaliza la compra simulada.

La página principal usa `ships.js`, `app.js`, `dealership.css` y `dealership-3d.js`. El visualizador 3D genera una silueta distinta para cada clase mediante geometrías de Three.js. Incluye el cohete reutilizable Asterion R-9, de morro redondeado y nueve motores; no necesita modelos externos.

## Despliegue estático en AWS

El repositorio también incluye un ejemplo de infraestructura AWS SAM con S3, API Gateway, Lambda y DynamoDB (`template.yaml`, `lambda/` y `events/`). Para desplegar esa demo, instala y configura AWS CLI y AWS SAM, ejecuta `sam build` y después `sam deploy --guided`. La página ORBITA actual es una demostración local autónoma y no requiere ni utiliza ese endpoint para completar la experiencia de compra.
