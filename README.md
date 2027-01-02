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

El repositorio incluye infraestructura AWS SAM con S3, API Gateway, Lambda y DynamoDB (`template.yaml`, `lambda/` y `events/`). La Lambda de Node.js (`lambda/app.js`) lee el catálogo y guarda las compras simuladas en la tabla existente `navetabla`, con `id` (String) como clave de partición. Los registros de compra llevan `entityType: ORDER` y se excluyen del catálogo; el checkout no procesa pagos ni recoge datos personales. El manejador Python anterior se conserva en `lambda/app.py`, pero SAM despliega Node.js 22.

### Publicar los archivos del sitio en S3

SAM crea el bucket, pero no publica en él el sitio estático. Después de `sam deploy --guided`, copia el valor `BucketName` de las salidas y ejecuta desde la carpeta del proyecto:

```powershell
$bucket = "PEGA_AQUI_EL_VALOR_DE_BucketName"
aws s3 sync . "s3://$bucket" --exclude "*" --include "*.html" --include "*.js" --include "*.css" --exclude "lambda/*" --exclude "events/*" --exclude ".git/*" --exclude ".agents/*"
```

Esto coloca `index.html` y los recursos del sitio en la raíz del bucket. Luego abre la salida `WebsiteURL` del despliegue. Si aparece `404 NoSuchKey` con `Key: index.html`, comprueba que la sincronización terminó correctamente y que se está usando el mismo bucket de `BucketName`.

### Importar la API manualmente en API Gateway

Usa [api-gateway-openapi.json](./api-gateway-openapi.json) para importar una API REST con `GET` y `POST /navetabla`. Antes de importar, sustituye el ID de cuenta `123456789012` y `YOUR_LAMBDA_FUNCTION_NAME` por los valores reales de tu Lambda. Configura `TABLE_NAME=navetabla` y `ORDERS_TABLE_NAME=navetabla`, concede al rol Lambda permisos `dynamodb:Scan` y `dynamodb:PutItem` sobre esa tabla y permite que API Gateway invoque la función para ambos métodos. Después de importar, despliega la API en la etapa `Final`. Si despliegas con SAM, usa la misma tabla existente: SAM crea `GET` y `POST /cars` automáticamente.

## Conectar el catálogo con AWS

1. Instala y configura AWS CLI y AWS SAM.
2. Desde esta carpeta ejecuta `sam build` y luego `sam deploy --guided`. El stack espera que `navetabla` ya exista en la misma región y cuenta; no crea una tabla aparte.
3. Copia el valor `ApiURL` que muestra el despliegue en `api-config.js`, por ejemplo: `window.ORBITA_API_URL = 'https://<api-id>.execute-api.<region>.amazonaws.com/prod/cars';`.
4. Para cargar las 14 naves de ejemplo en la tabla vacía, desde esta carpeta ejecuta `aws dynamodb batch-write-item --request-items file://events/seed.json --region us-east-1`. El archivo ya usa `navetabla` como nombre de tabla; la cuenta debe tener credenciales válidas y la tabla debe estar en esa región.
5. Publica también `api-config.js` junto con los demás archivos del sitio. Sin URL configurada, el catálogo conserva `ships.js` como modo local de demostración; si la API falla, vuelve a esa colección y lo indica en pantalla.

`navetabla` usa `id` (String) como clave de partición y contiene tanto los vehículos (`brand`, `model`, `category`, `price`, `maxSpeed`, `capacityCount`, `passengers`, `range`, `fuel`, `capacity`, `mission`, `description`, `color`) como los pedidos simulados. El catálogo admite `brand`/`manufacturer`, `model`, `country`, `category`, `maxPrice`, `minSpeed` y `minCapacity`. Cada pedido guarda la referencia, fecha, estado, naves/configuraciones y totales de la compra.
