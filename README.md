# ORBITA — museo aeroespacial interactivo

Experiencia educativa para explorar estaciones, satélites, naves, cohetes y aviación desde una interfaz futurista. La implementación está organizada por fases: esta versión desarrolla la estructura principal y conserva una colección 3D demostrativa y configurable.

## Ejecutar localmente

La página usa módulos de Three.js y necesita servirse por HTTP (no abrir `index.html` con `file://`). Desde esta carpeta puedes iniciar un servidor estático con Python:

```powershell
py -m http.server 8000
```

Abre `http://localhost:8000`. Three.js y las tipografías se cargan desde sus CDN; la colección demostrativa y las ilustraciones de las tarjetas están incluidas en el proyecto.

## Experiencia

- Navega entre estaciones, satélites, naves y aviación desde la portada.
- Explora el sistema solar en un visualizador Three.js independiente.
- Sigue diez vehículos (naves, sondas, satélite y estación espacial) orbitando la Tierra, Marte, Júpiter, Saturno y el Sol. Selecciona uno para viajar con él desde una cámara cercana, cambiar de perspectiva, consultar datos simulados y mostrar u ocultar su trayectoria. El control de velocidad ajusta las órbitas del sistema.
- Filtra la colección 3D por clase, fabricante, velocidad y capacidad.
- Abre una ficha, gira el modelo con el ratón o el tacto y usa la rueda para acercarte.
- Configura color, motor, combustible, interior, asientos, navegación, iluminación y accesorios.
- Observa las mejoras del configurador en los modelos 3D al instante: blindaje, dron explorador, laboratorio, navegación mejorada, iluminación y motores modificados.
- Guarda una configuración en la colección local mediante `localStorage`.

La página principal usa `ships.js`, `app.js`, `dealership.css` y `dealership-3d.js`. El visualizador 3D genera una silueta distinta para cada clase mediante geometrías de Three.js. Incluye el cohete reutilizable Asterion R-9, de morro redondeado y nueve motores, y modelos 3D diferenciados de satélites militares no armados y satélites civiles; no necesita modelos externos.

## Despliegue estático en AWS

El repositorio también incluye un ejemplo de infraestructura AWS SAM con S3, API Gateway, Lambda y DynamoDB (`template.yaml`, `lambda/` y `events/`). Para desplegar esa demo, instala y configura AWS CLI y AWS SAM, ejecuta `sam build` y después `sam deploy --guided`. La página ORBITA actual es una demostración local autónoma y no requiere ni utiliza ese endpoint para completar la experiencia de compra.
