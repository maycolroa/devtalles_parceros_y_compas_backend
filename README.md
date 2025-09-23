# Blog API - Sistema de Gestión de Contenido con NestJS

Sistema completo de gestión de contenido (CMS) desarrollado con NestJS que incluye autenticación, gestión de usuarios, blog posts, categorías, comentarios y analytics. Diseñado para ser escalable, seguro y fácil de mantener.

## Características Principales

- **Autenticación completa**: JWT + OAuth con Discord
- **Sistema de roles**: Admin/User con permisos granulares
- **Gestión de contenido**: Posts, categorías, comentarios y likes
- **Dashboard administrativo**: Estadísticas y métricas en tiempo real
- **Búsqueda y filtrado**: Sistema avanzado de consultas
- **GraphQL subscriptions**: Notificaciones en tiempo real para likes
- **Validación robusta**: DTOs con class-validator
- **Base de datos**: PostgreSQL con TypeORM
- **Seeding**: Sistema de datos de prueba
- **Documentación API**: Swagger/OpenAPI 3.0 interactivo

## Tecnologías Utilizadas

- **Backend**: NestJS, TypeScript
- **Base de datos**: PostgreSQL, TypeORM
- **Autenticación**: JWT, Passport, Discord OAuth
- **GraphQL**: Apollo Server con subscriptions
- **Validación**: class-validator, class-transformer
- **Documentación**: Swagger/OpenAPI 3.0

## Requisitos Previos

- Node.js (v18 o superior)
- PostgreSQL (v12 o superior)
- npm
- Git

## Instalación

### 1. Clonar el repositorio

```bash
git clone <repository-url>
cd blog-api
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
```

### 4. Configurar base de datos

```bash
# Crear base de datos PostgreSQL
createdb blog_db

# O usando psql
psql -U postgres -c "CREATE DATABASE blog_db;"
```

### 5. Poblar base de datos (opcional)

```bash
npm run seed
```

### 6. Iniciar el servidor

```bash
# Desarrollo con hot reload
npm run start:dev

```

### 7. Verificar instalación

Abre tu navegador en:

- **API**: http://localhost:3000
- **Documentación Swagger**: http://localhost:3000/api/docs
- **GraphQL Playground**: http://localhost:3000/graphql

## Dependencias Principales

### Dependencias de producción

```json
{
  "@nestjs/apollo": "^12.0.0",
  "@nestjs/common": "^10.0.0",
  "@nestjs/core": "^10.0.0",
  "@nestjs/graphql": "^12.0.0",
  "@nestjs/jwt": "^10.0.0",
  "@nestjs/passport": "^10.0.0",
  "@nestjs/platform-express": "^10.0.0",
  "@nestjs/swagger": "^7.1.0",
  "@nestjs/typeorm": "^10.0.0",
  "@apollo/server": "^4.0.0",
  "apollo-server-express": "^3.12.0",
  "bcrypt": "^5.1.0",
  "class-transformer": "^0.5.1",
  "class-validator": "^0.14.0",
  "graphql": "^16.8.0",
  "passport": "^0.6.0",
  "passport-discord": "^0.1.4",
  "passport-jwt": "^4.0.1",
  "pg": "^8.11.0",
  "reflect-metadata": "^0.1.13",
  "rxjs": "^7.8.1",
  "swagger-ui-express": "^4.6.3",
  "typeorm": "^0.3.17"
}
```

### Dependencias de desarrollo

```json
{
  "@nestjs/cli": "^10.0.0",
  "@nestjs/schematics": "^10.0.0",
  "@nestjs/testing": "^10.0.0",
  "@types/bcrypt": "^5.0.0",
  "@types/express": "^4.17.17",
  "@types/jest": "^29.5.2",
  "@types/node": "^20.3.1",
  "@types/passport-discord": "^0.1.5",
  "@types/passport-jwt": "^3.0.9",
  "@types/pg": "^8.10.0",
  "@types/supertest": "^2.0.12",
  "@types/swagger-ui-express": "^4.1.3",
  "@typescript-eslint/eslint-plugin": "^6.0.0",
  "@typescript-eslint/parser": "^6.0.0",
  "eslint": "^8.42.0",
  "eslint-config-prettier": "^9.0.0",
  "eslint-plugin-prettier": "^5.0.0",
  "jest": "^29.5.0",
  "prettier": "^3.0.0",
  "source-map-support": "^0.5.21",
  "supertest": "^6.3.3",
  "ts-jest": "^29.1.0",
  "ts-loader": "^9.4.3",
  "ts-node": "^10.9.1",
  "tsconfig-paths": "^4.2.0",
  "typescript": "^5.1.3"
}
```

## Documentación de API

La documentación interactiva de Swagger está disponible en:

- **Desarrollo**: http://localhost:3000/api/docs
- **Producción**: https://api.yourapp.com/api/docs

### Características de la documentación:

- Ejemplos interactivos para todos los endpoints
- Autenticación JWT integrada (botón "Authorize")
- Esquemas de respuesta detallados
- Casos de error documentados
- Filtros por módulos (Users, Blog Posts, Dashboard, Seed)

### GraphQL Playground:

- **Desarrollo**: http://localhost:3000/graphql
- Subscriptions en tiempo real para likes
- Introspección de schema habilitada

## Arquitectura del Proyecto

```
src/
├── blog-posts/              # Módulo principal del blog
│   ├── dtos/
│   │   ├── categories/      # DTOs para categorías
│   │   │   ├── category-pagination.dto.ts
│   │   │   ├── category-posts-pagination.dto.ts
│   │   │   ├── create-category.dto.ts
│   │   │   ├── update-category.dto.ts
│   │   │   └── index.ts
│   │   ├── comments/        # DTOs para comentarios
│   │   │   ├── comments-pagination.dto.ts
│   │   │   ├── create-comment.dto.ts
│   │   │   ├── update-comment.dto.ts
│   │   │   └── index.ts
│   │   └── posts/           # DTOs para posts
│   │       ├── create-like.dto.ts
│   │       ├── create-post.dto.ts
│   │       ├── posts-pagination.dto.ts
│   │       ├── update-post-status.dto.ts
│   │       ├── update-post.dto.ts
│   │       └── index.ts
│   ├── entities/            # Entidades del blog
│   │   ├── category.entity.ts
│   │   ├── comment.entity.ts
│   │   ├── like.entity.ts
│   │   ├── post.entity.ts
│   │   └── index.ts
│   ├── enums/               # Enumeraciones
│   ├── graphql/             # Resolvers y subscriptions
│   │   ├── resolvers/
│   │   ├── types/
│   │   └── pubsub.service.ts
│   ├── interfaces/          # Interfaces TypeScript
│   ├── utils/               # Utilidades específicas
│   ├── blog-posts.controller.ts
│   ├── blog-posts.service.ts
│   └── blog-posts.module.ts
├── common/                  # Utilidades compartidas
│   ├── dtos/
│   │   └── pagination.dto.ts
│   ├── interfaces/
│   │   └── base-response.interface.ts
│   └── utils/
│       └── slug.util.ts
├── configs/                 # Configuraciones
│   ├── env.config.ts
│   └── index.ts
├── constants/               # Constantes globales
│   ├── pagination.constants.ts
│   └── index.ts
├── dashboard/               # Módulo de estadísticas
│   ├── dtos/
│   │   └── dashboard-post-stats.dto.ts
│   ├── dashboard.controller.ts
│   ├── dashboard.service.ts
│   └── dashboard.module.ts
├── seed/                    # Módulo de datos de prueba
│   ├── data/
│   │   └── seed-data.ts
│   ├── seed.controller.ts
│   ├── seed.service.ts
│   └── seed.module.ts
├── user/                    # Módulo de usuarios y autenticación
│   ├── dto/                 # DTOs de validación
│   │   ├── create-user.dto.ts
│   │   ├── login-user.dto.ts
│   │   ├── update-user.dto.ts
│   │   ├── admin-create-user.dto.ts
│   │   ├── user-filter.dto.ts
│   │   └── index.ts
│   ├── entities/            # Entidades de TypeORM
│   │   └── user.entity.ts
│   ├── strategies/          # Estrategias de Passport
│   ├── decorators/          # Decoradores personalizados
│   ├── user.controller.ts   # Controlador REST
│   ├── user.service.ts      # Lógica de negocio
│   └── user.module.ts       # Configuración del módulo
├── main.ts                  # Punto de entrada con Swagger
└── app.module.ts            # Módulo principal
```

## Módulos del Sistema

### 1. User Module

Maneja toda la funcionalidad relacionada con usuarios y autenticación.

**Características:**

- Registro y login tradicional
- Autenticación con Discord OAuth
- Sistema de roles (admin/user)
- Gestión administrativa de usuarios
- Validación de tokens JWT

**Endpoints principales:**

```
POST   /users/register              # Registro público
POST   /users/login                 # Inicio de sesión
GET    /users/auth/discord          # OAuth Discord
GET    /users/validate-token        # Validar JWT
GET    /users/profile               # Perfil del usuario
PUT    /users/profile               # Actualizar perfil propio
PUT    /users/profile/password      # Cambiar contraseña
GET    /users/admin/list            # Listar usuarios (admin)
POST   /users/admin/create          # Crear usuario (admin)
PUT    /users/admin/:id             # Actualizar usuario (admin)
DELETE /users/admin/:id             # Eliminar usuario (admin)
PUT    /users/admin/:id/status      # Cambiar estado (admin)
GET    /users/statistics            # Estadísticas (admin)
GET    /users/check-email           # Verificar email disponible
```

### 2. Blog Posts Module

Núcleo del sistema de gestión de contenido con posts, categorías, comentarios y likes.

**Características:**

- CRUD completo de posts con estados (draft/published)
- Sistema de categorías con colores
- Comentarios con permisos
- Sistema de likes para usuarios autenticados y anónimos
- Subscripciones GraphQL en tiempo real
- Búsqueda y filtrado avanzado

**Endpoints principales:**

```
# Posts
GET    /posts                       # Listar posts con filtros
GET    /posts/:id                   # Obtener post por ID
POST   /posts                       # Crear post (auth)
PATCH  /posts/:id                   # Actualizar post
PATCH  /posts/:id/status            # Cambiar estado del post
DELETE /posts/:id                   # Eliminar post

# Categorías
GET    /posts/categories            # Listar categorías
POST   /posts/categories            # Crear categoría (admin)
GET    /posts/categories/:id        # Obtener categoría por ID
PATCH  /posts/categories/:id        # Actualizar categoría (admin)
DELETE /posts/categories/:id        # Eliminar categoría (admin)
GET    /posts/categories/:id/posts  # Posts por categoría

# Comentarios
GET    /posts/:id/comments          # Comentarios del post
POST   /posts/:id/comments          # Crear comentario (auth)
PATCH  /posts/comments/:id          # Actualizar comentario (own/admin)
DELETE /posts/comments/:id          # Eliminar comentario (own/admin)

# Likes
POST   /posts/:id/like              # Dar like
POST   /posts/:id/unlike            # Quitar like
GET    /posts/:id/likes             # Contar likes
```

### 3. Dashboard Module

Proporciona métricas y estadísticas del sistema para administradores.

**Características:**

- Estadísticas de posts por estado
- Posts más comentados y con más likes
- Estadísticas temporales (hoy, esta semana, este mes)
- Conteo de usuarios activos por posts
- Métricas de engagement

**Endpoint:**

```
GET /dashboard/stats              # Estadísticas completas (admin)
```

### 4. Seed Module

Sistema para poblar la base de datos con datos de prueba.

**Características:**

- Usuarios de ejemplo con diferentes roles
- Categorías predefinidas con colores
- Posts de ejemplo con contenido markdown
- Comentarios y likes de prueba
- Limpieza completa de datos

**Endpoints:**

```
POST   /seed                     # Ejecutar seeding (admin)
DELETE /seed                     # Limpiar base de datos (admin)
```

## Autenticación y Autorización

### JWT Strategy

- Tokens firmados con secret configurable
- Expiración personalizable (default: 2h)
- Validación automática de usuarios activos

### Discord OAuth

- Integración completa con Discord
- Creación automática de cuentas
- Redirección a frontend con token

### Sistema de Roles

- **Admin**: Acceso completo al sistema
- **User**: Acceso a funciones básicas
- Validación en controladores y servicios

### Uso de autenticación en Swagger:

1. Obtener token via `POST /users/login`
2. Hacer clic en "Authorize" en Swagger
3. Ingresar: `Bearer <tu-token>`
4. Probar endpoints protegidos

## GraphQL y Subscriptions

### Subscriptions en tiempo real:

```graphql
subscription {
  postLiked {
    postId
    totalLikes
  }
}

subscription {
  postUnliked {
    postId
    totalLikes
  }
}
```

### Configuración:

- Apollo Server con playground
- Soporte para WebSocket
- PubSub para eventos en tiempo real

## Comandos de Desarrollo

### Desarrollo

```bash
npm run start:dev          # Modo desarrollo con hot reload

```

### Producción

```bash
npm run build              # Compilar TypeScript
npm run start:prod         # Ejecutar versión compilada
```

### Base de datos

```bash
npm run migration:generate # Generar migración
npm run migration:run      # Ejecutar migraciones
npm run seed              # Poblar con datos de prueba
```

### Testing

```bash
npm run test              # Tests unitarios
npm run test:watch        # Tests en modo watch
npm run test:e2e          # Tests end-to-end
npm run test:cov          # Coverage
```

### Linting y formato

```bash
npm run lint              # ESLint
npm run format            # Prettier
```

## Testing

### Ejecutar tests

```bash
# Todos los tests
npm run test

# Tests con coverage
npm run test:cov

# Tests e2e
npm run test:e2e

# Watch mode para desarrollo
npm run test:watch
```

### Estructura de testing

- Tests unitarios en archivos `*.spec.ts`
- Tests e2e en directorio `test/`
- Mocks y utilities en `test/utils/`

## Deployment

````

### Consideraciones:
- SSL habilitado para base de datos en producción
- Pool de conexiones optimizado (20 conexiones)
- Logging reducido (solo errors)
- Timeouts configurados para estabilidad
- Reintentos automáticos en conexiones DB

## Solución de Problemas Comunes

### Error de conexión a base de datos
```bash
# Verificar que PostgreSQL esté corriendo
sudo service postgresql status
# o en macOS
brew services list | grep postgresql

# Crear base de datos si no existe
createdb blog_db

# Verificar conexión
psql -U postgres -d blog_db -c "SELECT version();"
````

### Error de permisos en Discord OAuth

- Verificar CLIENT_ID y CLIENT_SECRET en Discord Developer Portal
- Comprobar URLs de redirección configuradas
- Asegurar que el bot tiene permisos necesarios

### Error "Cannot find module"

```bash
# Limpiar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Error de TypeScript

```bash
# Limpiar build y recompilar
npm run build
```

### Error de puerto ocupado

```bash
# Cambiar puerto en .env
PORT=3001

# O matar proceso en puerto 3000
lsof -ti:3000 | xargs kill -9
```

## Estructura de Respuestas

### Respuestas exitosas:

```json
{
  "data": [...],
  "meta": {
    "pagination": {
      "page": 1,
      "lastPage": 5,
      "totalRecords": 50
    }
  }
}
```

### Respuestas de autenticación:

```json
{
  "id": "uuid",
  "email": "user@example.com",
  "fullName": "User Name",
  "isActive": true,
  "roles": ["user"],
  "token": "jwt-token"
}
```

### Manejo de errores:

```json
{
  "statusCode": 400,
  "message": "Error description or validation errors array",
  "error": "Bad Request",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/api/endpoint"
}
```

## Ejemplos de Uso

### Autenticación

```bash
# Registro
curl -X POST http://localhost:3000/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123",
    "fullName": "Test User"
  }'

# Login
curl -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123"
  }'
```

### Crear post

```bash
curl -X POST http://localhost:3000/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Mi primer post",
    "content": "Contenido del post...",
    "excerpt": "Resumen corto",
    "status": "PUBLISHED",
    "categoryIds": [1, 2]
  }'
```

## Contribución

1. Fork del proyecto
2. Crear branch para feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

### Reglas de contribución:

- Seguir las convenciones de código (ESLint + Prettier)
- Agregar tests para nuevas funcionalidades
- Actualizar documentación si es necesario

## License

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## Contacto

- **Proyecto**: DevTalles Blog API
- **Documentación**: http://localhost:3000/api/docs
- **Issues**: [GitHub Issues](repository-url/issues)
- **Equipo**: DevTalles - parceros y compas

---

**Nota**: Este README asume que tienes conocimientos básicos de Node.js, TypeScript y bases de datos. Si eres nuevo en estas tecnologías, te recomendamos revisar la documentación oficial de cada una.
