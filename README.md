# ORBITA — despliegue

La web estática se publica en S3. API Gateway expone `GET /cars`; Lambda aplica filtros y lee el inventario de DynamoDB. El sitio funciona también en modo demostración antes de conectar AWS.

## Despliegue

1. Instala y configura AWS CLI y AWS SAM, y selecciona una región.
2. Desde esta carpeta ejecuta `sam build` y después `sam deploy --guided`. Acepta crear los roles IAM que SAM necesita.
3. Copia el valor `BucketName` de la salida del despliegue. Sube el sitio: `aws s3 sync . s3://NOMBRE_BUCKET --exclude template.yaml --exclude README.md --exclude lambda/* --exclude events/*`.
4. Edita `app.js` y sustituye la primera línea por `const API_URL = 'URL_API_GATEWAY';`; vuelve a sincronizar el sitio.
5. Carga datos iniciales mediante `aws dynamodb batch-write-item --request-items file://events/seed.json`.
6. Abre `WebsiteURL` y prueba marca, modelo, país y precio máximo. `ApiURL` permite consultar el endpoint directamente.

## Inventario y API externa

El inventario incluido es ficticio y se utiliza para la demostración. La función Lambda lee DynamoDB y filtra los campos. NHTSA vPIC puede enriquecer especificaciones o decodificar VIN; no proporciona anuncios de compraventa. Auto.dev ofrece listings/VIN y requiere una cuenta y clave; para usarla, guárdala en AWS Secrets Manager y consulta desde Lambda, nunca desde JavaScript público. Revisa atribución, disponibilidad regional y condiciones del proveedor antes de publicar anuncios.

El endpoint de muestra es público y usa `scan` para mantener sencillo el ejercicio; antes de un uso real, añade paginación, índices, validación, control de abuso y los permisos/CORS de origen adecuados. El coste real depende de uso y región.
