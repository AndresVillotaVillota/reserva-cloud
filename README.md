# ☁️ ReservaCloud

## Sistema de gestión de reservas de canchas deportivas

Proyecto final Cloud Computing Universidad de Antioquia.

ReservaCloud es una aplicación web basada en una arquitectura serverless sobre Amazon Web Services (AWS), que permite registrar, consultar, actualizar y eliminar reservas de canchas deportivas mediante una interfaz web intuitiva.

## Aplicación desplegada

- **Frontend:** http://reserva-cloud-frontend-49c6b523aa0e.s3-website-us-east-1.amazonaws.com/
- **API REST:** https://3ryz4gnpp4.execute-api.us-east-1.amazonaws.com/reservas
- **Región AWS:** us-east-1
- **Entorno:** dev

## Características principales

- Registro de reservas de canchas deportivas.
- Listado de reservas almacenadas.
- Consulta de reservas mediante identificador único.
- Actualización de la información de una reserva.
- Eliminación de reservas con confirmación.
- Gestión de reservas activas y canceladas.
- Búsqueda por nombre, cancha o identificador.
- Panel de indicadores de reservas.
- Persistencia de información en la nube.
- Monitorización mediante Amazon CloudWatch.

## Arquitectura

ReservaCloud implementa una arquitectura serverless que integra los siguientes servicios:

| Servicio | Responsabilidad |
| --- | --- |
| Amazon S3 | Alojamiento estático del frontend |
| Amazon API Gateway | Exposición de los endpoints HTTP |
| AWS Lambda | Ejecución de la lógica de negocio |
| Amazon DynamoDB | Almacenamiento NoSQL de las reservas |
| Amazon CloudWatch | Registro y monitorización de ejecuciones |
| AWS IAM | Gestión de permisos de acceso |
| Serverless Framework | Configuración y despliegue del backend |

El usuario accede al frontend alojado en Amazon S3. Desde el navegador, la aplicación consume la API REST expuesta mediante API Gateway, que invoca las funciones Lambda correspondientes. Estas funciones realizan las operaciones sobre DynamoDB y generan registros de ejecución en CloudWatch.

## Tecnologías utilizadas

### Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API

### Backend

- Node.js 24
- JavaScript (CommonJS)
- AWS SDK v3
- Serverless Framework
- Serverless Offline

### Infraestructura

- Amazon Web Services (AWS)
- AWS CLI
- AWS Lambda con arquitectura ARM64
- Amazon DynamoDB
- Amazon S3
- Amazon API Gateway
- Amazon CloudWatch

## Estructura del proyecto

```text
reserva-cloud/
├── backend/
│   ├── src/
│   │   ├── actualizarReserva.js
│   │   ├── crearReserva.js
│   │   ├── dynamodb.js
│   │   ├── eliminarReserva.js
│   │   ├── listarReservas.js
│   │   └── obtenerReserva.js
│   ├── package.json
│   ├── package-lock.json
│   └── serverless.yml
├── frontend/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── infrastructure/
│   └── s3-bucket-policy.json
├── docs/
├── .gitignore
└── README.md
```

## Endpoints de la API

| Método | Endpoint | Descripción |
| --- | --- | --- |
| POST | /reservas | Crear una reserva |
| GET | /reservas | Listar todas las reservas |
| GET | /reservas/{id} | Consultar una reserva |
| PUT | /reservas/{id} | Actualizar una reserva |
| DELETE | /reservas/{id} | Eliminar una reserva |

## Modelo de datos

La información se almacena en la tabla DynamoDB `reserva-cloud-dev-reservas`, configurada bajo la modalidad de facturación PAY_PER_REQUEST.

| Atributo | Tipo | Descripción |
| --- | --- | --- |
| id | String | Identificador único y clave de partición |
| nombre | String | Nombre del cliente |
| fecha | String | Fecha de la reserva |
| cancha | String | Cancha deportiva seleccionada |
| estado | String | Estado de la reserva |
| creadaEn | String | Fecha y hora de creación |

### Ejemplo de solicitud POST

```json
{
  "nombre": "Cliente de prueba",
  "fecha": "2026-12-15",
  "cancha": "Cancha 1 - Fútbol",
  "estado": "activa"
}
```

## Instalación y ejecución

### Requisitos previos

- Node.js 24
- npm
- Git
- AWS CLI
- Serverless Framework v4
- Cuenta AWS con permisos correspondientes
- Cuenta de Serverless Framework

### Instalación de dependencias

Desde la raíz del proyecto:

```bash
cd backend
npm ci
```

### Validación de la configuración

```bash
npm run print
```

### Ejecución local del backend

```bash
npm run offline
```

Serverless Offline permite ejecutar localmente las rutas de la API. El acceso a DynamoDB requiere credenciales y una tabla disponible en AWS, salvo que se configure una alternativa local.

### Ejecución local del frontend

Abrir el archivo `frontend/index.html` mediante la extensión Live Server de Visual Studio Code.

El frontend está configurado para consumir la API desplegada en AWS.

## Despliegue del backend

Configurar las credenciales de AWS mediante AWS CLI y verificar la identidad:

```bash
aws sts get-caller-identity
```

Desde la carpeta backend:

```bash
npm run deploy
```

Consultar la información del despliegue:

```bash
npm run info
```

## Despliegue del frontend

El frontend se encuentra alojado en el bucket:

```text
reserva-cloud-frontend-49c6b523aa0e
```

Para actualizar los archivos del frontend en el bucket existente, ejecutar desde la raíz del proyecto:

```bash
aws s3 sync frontend/ s3://reserva-cloud-frontend-49c6b523aa0e/ --region us-east-1
```

La política de acceso público se encuentra documentada en `infrastructure/s3-bucket-policy.json`.

## Seguridad

El proyecto incorpora las siguientes medidas:

- Permisos IAM limitados a las operaciones necesarias sobre DynamoDB.
- Acceso restringido a la tabla correspondiente al proyecto.
- Exclusión de credenciales y archivos sensibles mediante `.gitignore`.
- Política de S3 limitada a la lectura de los tres archivos del frontend.
- Auditoría de dependencias mediante npm audit.
- Retención de registros de CloudWatch durante siete días.
- Uso de HTTPS en el endpoint de API Gateway.

### Limitaciones del entorno académico

La aplicación se encuentra desplegada como demostración académica. El alojamiento estático de S3 utiliza HTTP y la API no cuenta actualmente con un mecanismo de autenticación configurado.

Se recomienda utilizar exclusivamente datos ficticios. Para un entorno de producción se propone implementar HTTPS mediante Amazon CloudFront, autenticación, autorización y una política CORS más restrictiva.

## Monitorización

Cada función Lambda dispone de un grupo de registros independiente en Amazon CloudWatch.

Ejemplo de consulta:

```bash
aws logs tail "/aws/lambda/reserva-cloud-dev-crearReserva" --since 1h --region us-east-1
```

Los registros permiten consultar las ejecuciones, duración, memoria utilizada y posibles errores de las funciones.

## Pruebas realizadas

- Creación de reservas.
- Listado de reservas.
- Consulta por identificador.
- Actualización de reservas.
- Eliminación de reservas.
- Actualización de indicadores del frontend.
- Verificación de persistencia en DynamoDB.
- Integración del frontend con la API desplegada.
- Validación de registros en CloudWatch.
- Auditoría de dependencias.

## Información académica

- **Universidad:** Universidad de Antioquia
- **Programa:** Ingeniería de Sistemas
- **Asignatura:** Cloud Computing
- **Periodo académico:** 2026-2
- **Proyecto:** ReservaCloud

## Integrantes

- Andrés Alejandro Villota Villota
- Andrés Pabon
---

Proyecto desarrollado con fines académicos para aplicar conceptos de computación en la nube, arquitecturas serverless e integración de servicios administrados de AWS.
