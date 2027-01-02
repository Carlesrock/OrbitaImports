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

El repositorio incluye infraestructura AWS SAM con S3, API Gateway, Lambda y DynamoDB (`template.yaml`, `lambda/` y `events/`). La Lambda de Node.js (`lambda/app.js`) consulta `CarsTable` y devuelve el inventario como JSON para `GET /cars`. El permiso IAM de la función es de solo lectura: el carrito y las configuraciones siguen guardándose localmente en el navegador. El manejador Python anterior se conserva en `lambda/app.py`, pero SAM despliega Node.js 22.

### Importar la API manualmente en API Gateway

Usa [api-gateway-openapi.json](./api-gateway-openapi.json) para crear una API REST mediante la opción de importar una API en API Gateway. Antes de importar, sustituye en `x-amazon-apigateway-integration.uri` la región `eu-west-1`, el ID de cuenta `123456789012` y `YOUR_LAMBDA_FUNCTION_NAME` por los valores reales de tu Lambda. Después de importar, despliega la API en una etapa (por ejemplo, `prod`) y concede a API Gateway permiso para invocar la función Lambda. Si despliegas con SAM, no necesitas importar este archivo: SAM crea la API automáticamente.

## Conectar el catálogo con AWS

1. Instala y configura AWS CLI y AWS SAM.
2. Desde esta carpeta ejecuta `sam build` y luego `sam deploy --guided`.
3. Copia el valor `ApiURL` que muestra el despliegue en `api-config.js`, por ejemplo: `window.ORBITA_API_URL = 'https://<api-id>.execute-api.<region>.amazonaws.com/prod/cars';`.
4. Si quieres cargar datos de ejemplo, importa `events/seed.json` en la tabla física cuyo nombre devuelve `TableName`. El JSON de ejemplo usa `CarsTable` como nombre lógico; cambia esa clave superior por el nombre físico antes de importarlo.
5. Publica también `api-config.js` junto con los demás archivos del sitio. Sin URL configurada, el catálogo conserva `ships.js` como modo local de demostración; si la API falla, vuelve a esa colección y lo indica en pantalla.

La tabla usa `id` (String) como clave de partición y guarda atributos flexibles por vehículo: `brand`, `model`, `category`, `price`, `maxSpeed`, `capacityCount`, `passengers`, `range`, `fuel`, `capacity`, `mission`, `description` y `color`. La consulta admite parámetros opcionales `brand`/`manufacturer`, `model`, `country`, `category`, `maxPrice`, `minSpeed` y `minCapacity`.
