# ☁️ ReservaCloud

## Sistema de gestión de reservas de canchas deportivas

Proyecto final de Cloud Computing - Universidad de Antioquia.

ReservaCloud es una aplicación web basada en una arquitectura serverless sobre Amazon Web Services (AWS), que permite registrar, consultar, actualizar y eliminar reservas de canchas deportivas mediante una interfaz web intuitiva.

El proyecto integra servicios administrados, infraestructura de red, máquinas virtuales, almacenamiento, bases de datos NoSQL, monitorización e infraestructura como código, aplicando conceptos de computación en la nube.

## Aplicación desplegada

- **Frontend:** http://reserva-cloud-frontend-49c6b523aa0e.s3-website-us-east-1.amazonaws.com/
- **API REST:** https://3ryz4gnpp4.execute-api.us-east-1.amazonaws.com/reservas
- **Repositorio:** https://github.com/AndresVillotaVillota/reserva-cloud
- **Región AWS:** us-east-1 (N. Virginia)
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
- Infraestructura de red independiente.
- Instancia EC2 para pruebas de conectividad y diagnóstico.
- Estimación de costos mediante AWS Pricing Calculator.

## Arquitectura

ReservaCloud implementa una arquitectura serverless complementada con infraestructura de red y una instancia EC2 destinada a tareas de diagnóstico.

### Servicios utilizados

| Servicio | Responsabilidad |
| --- | --- |
| Amazon S3 | Alojamiento estático del frontend |
| Amazon API Gateway | Exposición de los endpoints HTTP |
| AWS Lambda | Ejecución de la lógica de negocio |
| Amazon DynamoDB | Almacenamiento NoSQL de las reservas |
| Amazon CloudWatch | Registro y monitorización de ejecuciones |
| AWS IAM | Gestión de permisos de acceso |
| Amazon EC2 | Pruebas de conectividad y diagnóstico |
| Amazon EBS | Almacenamiento persistente de la instancia EC2 |
| Amazon VPC | Aislamiento y configuración de la infraestructura de red |
| AWS CloudFormation | Aprovisionamiento de infraestructura como código |
| AWS Pricing Calculator | Estimación de costos de operación |
| Serverless Framework | Configuración y despliegue del backend |

### Diagrama lógico de arquitectura

```mermaid
flowchart LR
    U[Usuario]
    S3[Amazon S3 - Frontend]
    API[Amazon API Gateway]
    L[AWS Lambda - CRUD]
    DB[Amazon DynamoDB]
    CW[Amazon CloudWatch]
    IAM[AWS IAM]

    U -->|HTTP| S3
    U -->|HTTPS - API REST| API
    API --> L
    L <--> DB
    L --> CW
    IAM -. Permisos .-> L

    subgraph VPC["Amazon VPC - 10.20.0.0/16"]
        IGW[Internet Gateway]

        subgraph SUB["Subred pública - 10.20.1.0/24"]
            EC2[Amazon EC2 - Diagnóstico]
            EBS[Amazon EBS - 8 GB]
            EC2 --- EBS
        end

        EC2 --> IGW
    end

    IGW -->|HTTPS - Diagnóstico| API
```

### Flujo de funcionamiento

1. El usuario accede al frontend alojado en Amazon S3.
2. El navegador realiza solicitudes HTTP a la API mediante HTTPS.
3. Amazon API Gateway recibe las solicitudes.
4. API Gateway invoca la función Lambda correspondiente.
5. Lambda ejecuta la lógica de negocio.
6. DynamoDB almacena o recupera la información solicitada.
7. Lambda retorna el resultado al cliente mediante API Gateway.
8. CloudWatch registra las ejecuciones y proporciona métricas de monitorización.

La instancia EC2 funciona como un componente independiente de diagnóstico y permite comprobar la conectividad con la API desplegada.

El funcionamiento del frontend y del backend serverless no depende de que la instancia EC2 permanezca encendida.

## Infraestructura de red

La infraestructura complementaria se encuentra definida mediante AWS CloudFormation en el archivo:

[infrastructure/network-ec2.yml](infrastructure/network-ec2.yml)

### Configuración de red

| Recurso | Configuración |
| --- | --- |
| VPC | reserva-cloud-vpc |
| CIDR de la VPC | 10.20.0.0/16 |
| Subred pública | reserva-cloud-public-subnet |
| CIDR de la subred | 10.20.1.0/24 |
| Zona de disponibilidad | us-east-1a |
| Internet Gateway | reserva-cloud-igw |
| Tabla de rutas | reserva-cloud-public-rt |
| Ruta predeterminada | 0.0.0.0/0 |
| Security Group | reserva-cloud-ec2-sg |
| Asignación automática de IPv4 pública | Habilitada |

La infraestructura utiliza una subred pública con acceso a Internet mediante un Internet Gateway.

No se requiere un NAT Gateway ni una dirección Elastic IP para el escenario implementado.

### Configuración de Amazon EC2

| Característica | Configuración |
| --- | --- |
| Nombre | reserva-cloud-ec2 |
| Tipo de instancia predeterminado | t3.micro |
| Sistema operativo | Amazon Linux 2023 |
| Arquitectura | x86_64 |
| Almacenamiento | Amazon EBS gp3 |
| Capacidad | 8 GB |
| Cifrado del volumen | Habilitado |
| IMDSv2 | Obligatorio |
| Créditos de CPU | Standard |
| Tráfico entrante | Sin reglas habilitadas |
| Tráfico saliente | HTTPS, puerto TCP 443 |

### Diagnóstico de conectividad

La instancia EC2 incorpora un script de inicialización mediante UserData que realiza una solicitud HTTPS a la API REST de ReservaCloud utilizando curl.

El script permite comprobar:

- Resolución del dominio de API Gateway.
- Conectividad hacia Internet.
- Acceso al endpoint HTTPS.
- Disponibilidad de la API.
- Código de respuesta HTTP.

Los resultados se almacenan en:

```text
/var/log/reservacloud-init.log
```

También se envían a la consola de la instancia.

El script genera uno de los siguientes mensajes dependiendo del resultado de la solicitud:

```text
ReservaCloud API connectivity: SUCCESS
```

```text
ReservaCloud API connectivity: FAILED
```

La instancia puede permanecer detenida cuando no se realizan actividades de diagnóstico, reduciendo los costos de cómputo.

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
- Serverless Framework v4
- Serverless Offline

### Infraestructura

- Amazon Web Services (AWS)
- AWS CLI
- AWS CloudFormation
- AWS Lambda con arquitectura ARM64
- Amazon DynamoDB
- Amazon S3
- Amazon API Gateway
- Amazon CloudWatch
- Amazon EC2
- Amazon EBS
- Amazon VPC
- AWS IAM

### Herramientas de desarrollo

- Visual Studio Code
- Git
- GitHub
- npm
- AWS Pricing Calculator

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
│   ├── network-ec2.yml
│   └── s3-bucket-policy.json
├── docs/
│   └── ReservaCloud-Estimacion-Costos-AWS.pdf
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
- Cuenta AWS con los permisos correspondientes
- Cuenta de Serverless Framework

### Clonar el repositorio

```bash
git clone https://github.com/AndresVillotaVillota/reserva-cloud.git
cd reserva-cloud
```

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

El archivo `backend/serverless.yml` define las funciones Lambda, los endpoints HTTP, los permisos IAM y la tabla DynamoDB.

## Despliegue del frontend

El frontend se encuentra alojado en el bucket:

```text
reserva-cloud-frontend-49c6b523aa0e
```

Para actualizar los archivos del frontend en el bucket existente, ejecutar desde la raíz del proyecto:

```bash
aws s3 sync frontend/ s3://reserva-cloud-frontend-49c6b523aa0e/ --region us-east-1
```

La política de acceso público se encuentra documentada en:

[infrastructure/s3-bucket-policy.json](infrastructure/s3-bucket-policy.json)

## Infraestructura como código (IaC)

El proyecto utiliza dos mecanismos de infraestructura como código.

| Archivo | Responsabilidad |
| --- | --- |
| backend/serverless.yml | Funciones Lambda, API Gateway, DynamoDB y permisos IAM |
| infrastructure/network-ec2.yml | VPC, subred pública, Internet Gateway, tabla de rutas, Security Group, EC2 y EBS |
| infrastructure/s3-bucket-policy.json | Política de acceso público del frontend |

La plantilla de CloudFormation puede validarse desde la raíz del proyecto mediante:

```bash
aws cloudformation validate-template --template-body file://infrastructure/network-ec2.yml --region us-east-1
```

Para un nuevo despliegue de la infraestructura complementaria se puede utilizar:

```bash
aws cloudformation deploy --template-file infrastructure/network-ec2.yml --stack-name reserva-cloud-network --region us-east-1
```

Este comando crea recursos que pueden generar costos. Si la infraestructura ya existe, se debe utilizar el nombre del stack correspondiente para evitar duplicaciones.

## Seguridad

El proyecto incorpora las siguientes medidas:

- Permisos IAM de las funciones Lambda limitados a las operaciones necesarias sobre DynamoDB.
- Acceso restringido a la tabla correspondiente al proyecto.
- Exclusión de credenciales y archivos sensibles mediante `.gitignore`.
- Política de S3 limitada a la lectura de los tres archivos del frontend.
- Auditoría de dependencias mediante npm audit.
- Retención de registros de Lambda en CloudWatch durante siete días.
- Uso de HTTPS en el endpoint de API Gateway.
- Aislamiento de la infraestructura EC2 mediante una VPC.
- Security Group sin reglas de tráfico entrante.
- Tráfico saliente de EC2 limitado a HTTPS mediante las reglas del Security Group.
- Cifrado del volumen EBS.
- Uso obligatorio de IMDSv2.
- Ausencia de claves SSH en la configuración de la instancia.

### Limitaciones del entorno académico

La aplicación se encuentra desplegada como demostración académica.

El alojamiento estático de S3 utiliza HTTP y la API no cuenta actualmente con un mecanismo de autenticación configurado.

Por lo tanto, se recomienda utilizar exclusivamente datos ficticios.

Para un entorno de producción se propone implementar:

- HTTPS mediante Amazon CloudFront.
- Autenticación mediante Amazon Cognito.
- Autorización de usuarios.
- Políticas CORS más restrictivas.
- Limitación de solicitudes.
- Permisos administrativos de mínimo privilegio.
- Protección adicional de los endpoints públicos.

## Monitorización

Amazon CloudWatch permite consultar registros y métricas de los servicios utilizados.

Cada función Lambda dispone de un grupo de registros independiente.

### Grupos de registros

```text
/aws/lambda/reserva-cloud-dev-crearReserva
/aws/lambda/reserva-cloud-dev-listarReservas
/aws/lambda/reserva-cloud-dev-obtenerReserva
/aws/lambda/reserva-cloud-dev-actualizarReserva
/aws/lambda/reserva-cloud-dev-eliminarReserva
```

### Métricas disponibles

| Servicio | Métricas |
| --- | --- |
| AWS Lambda | Invocations, Duration, Errors, Throttles |
| Amazon API Gateway | Count, Latency, 4xx, 5xx |
| Amazon DynamoDB | ConsumedReadCapacityUnits, ConsumedWriteCapacityUnits |
| Amazon EC2 | CPUUtilization, NetworkIn, NetworkOut |

### Consulta de registros

```bash
aws logs tail "/aws/lambda/reserva-cloud-dev-crearReserva" --since 1h --region us-east-1
```

### Consulta de métricas

```bash
aws cloudwatch list-metrics --namespace AWS/Lambda --metric-name Invocations --region us-east-1
```

Los registros permiten consultar las ejecuciones, duración, memoria utilizada y posibles errores de las funciones.

## Estimación de costos

La estimación económica del proyecto fue realizada mediante AWS Pricing Calculator, utilizando la región US East (N. Virginia).

Se consideró un escenario académico de bajo consumo, con una instancia EC2 utilizada únicamente durante actividades de diagnóstico y un backend serverless basado en solicitudes bajo demanda.

### Costos estimados por servicio

| Servicio | Costo mensual (USD) |
| --- | ---: |
| Amazon EC2 | $0.10 |
| Amazon Elastic Block Store (EBS) | $0.64 |
| Amazon VPC - IPv4 pública | $0.05 |
| Amazon S3 | $0.10 |
| AWS Lambda | $0.00 |
| Amazon API Gateway | $0.01 |
| Amazon DynamoDB | $0.03 |
| Amazon CloudWatch | $0.01 |
| **Total mensual** | **$0.94** |

### Resumen económico

| Concepto | Costo estimado |
| --- | ---: |
| Costo inicial | $0.00 USD |
| Costo mensual | $0.94 USD |
| Costo anual | $11.28 USD |

### Evidencias de la estimación

- [Consultar estimación pública en AWS Pricing Calculator](https://calculator.aws/#/estimate?id=e46c3701d234310806b386499e573102afbfd556)
- [Consultar PDF oficial de la estimación](docs/ReservaCloud-Estimacion-Costos-AWS.pdf)

### Estrategias de optimización de costos

- Utilización de una arquitectura serverless.
- Facturación bajo demanda en DynamoDB.
- Uso de funciones Lambda con arquitectura ARM64.
- Alojamiento estático del frontend en Amazon S3.
- Uso de EC2 únicamente para actividades de diagnóstico.
- Ausencia de NAT Gateway.
- Ausencia de Elastic IP.
- Almacenamiento EBS de capacidad reducida.
- Retención limitada de registros de Lambda.

El almacenamiento EBS puede seguir generando costos mientras la instancia EC2 se encuentra detenida.

Los valores presentados corresponden a una estimación y pueden variar según el consumo real, las tarifas vigentes, los beneficios aplicables y los impuestos.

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
- Verificación del acceso público al frontend.
- Configuración de infraestructura de red mediante CloudFormation.
- Verificación del enlace público de AWS Pricing Calculator.

## Buenas prácticas aplicadas

- Separación entre frontend, backend e infraestructura.
- Arquitectura modular mediante funciones Lambda independientes.
- Uso de servicios administrados de AWS.
- Infraestructura como código.
- Control de versiones mediante Git y GitHub.
- Gestión de dependencias mediante npm.
- Protección de credenciales.
- Monitorización de servicios.
- Estimación y optimización de costos.
- Documentación técnica del proyecto.

## Conclusiones

ReservaCloud demuestra cómo es posible desarrollar y desplegar una aplicación web funcional utilizando diferentes servicios de computación en la nube.

La arquitectura serverless permite reducir la administración de servidores, aprovechar la escalabilidad de los servicios administrados y mantener un modelo de costos asociado al consumo.

La incorporación de Amazon EC2 y Amazon VPC complementa la solución mediante una infraestructura independiente destinada a pruebas de conectividad y diagnóstico.

El proyecto permitió aplicar conocimientos relacionados con infraestructura como código, almacenamiento, bases de datos NoSQL, seguridad, redes, monitorización, despliegue de aplicaciones y estimación de costos en AWS.

## Información académica

- **Universidad:** Universidad de Antioquia
- **Programa:** Ingeniería de Sistemas
- **Asignatura:** Cloud Computing
- **Periodo académico:** 2026-2
- **Proyecto:** ReservaCloud

## Integrantes

- Andrés Alejandro Villota Villota
- Andrés Pabón

---

Proyecto desarrollado con fines académicos para aplicar conceptos de computación en la nube, arquitecturas serverless, infraestructura como código e integración de servicios administrados de AWS.