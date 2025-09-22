# Blog API - Sistema de Gestión de Contenido con NestJS

## Descripción

Sistema completo de gestión de contenido (CMS) desarrollado con NestJS que incluye autenticación, gestión de usuarios, blog posts, categorías, comentarios y analytics. Diseñado para ser escalable, seguro y fácil de mantener.

### Características Principales

- **Autenticación completa**: JWT + OAuth con Discord
- **Sistema de roles**: Admin/User con permisos granulares
- **Gestión de contenido**: Posts, categorías, comentarios y likes
- **Dashboard administrativo**: Estadísticas y métricas en tiempo real
- **Búsqueda y filtrado**: Sistema avanzado de consultas
- **GraphQL subscriptions**: Notificaciones en tiempo real para likes
- **Validación robusta**: DTOs con class-validator
- **Base de datos**: PostgreSQL con TypeORM
- **Seeding**: Sistema de datos de prueba

## Tecnologías Utilizadas

- **Backend**: NestJS, TypeScript
- **Base de datos**: PostgreSQL, TypeORM
- **Autenticación**: JWT, Passport, Discord OAuth
- **GraphQL**: Apollo Server con subscriptions
- **Validación**: class-validator, class-transformer
- **Documentación**: Swagger/OpenAPI

## Instalación

```bash
# Clonar repositorio
git clone <repository-url>
cd blog-api

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus valores


# Poblar base de datos (opcional)
npm run seed

# Iniciar en desarrollo
npm run start:dev
```

## Variables de Entorno

```env

```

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
│   │   └── posts/           # DTOs para posts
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
│   ├── entities/            # Entidades de TypeORM
│   ├── strategies/          # Estrategias de Passport
│   ├── decorators/          # Decoradores personalizados
│   ├── user.controller.ts   # Controlador REST
│   ├── user.service.ts      # Lógica de negocio
│   └── user.module.ts       # Configuración del módulo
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
GET    /users/profile               # Perfil del usuario
GET    /users/admin/list            # Listar usuarios (admin)
POST   /users/admin/create          # Crear usuario (admin)
PUT    /users/admin/:id             # Actualizar usuario (admin)
DELETE /users/admin/:id             # Eliminar usuario (admin)
```

**DTOs:**

- `CreateUserDto`: Registro público con validaciones básicas
- `AdminCreateUserDto`: Creación desde panel admin con roles
- `LoginUserDto`: Validación de credenciales
- `UpdateUserDto`: Actualización de datos de usuario
- `UserFilterDto`: Filtros y paginación para consultas admin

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
DELETE /posts/:id                   # Eliminar post

# Categorías
GET    /posts/categories            # Listar categorías
POST   /posts/categories            # Crear categoría
GET    /posts/categories/:id/posts  # Posts por categoría

# Comentarios
GET    /posts/:id/comments          # Comentarios del post
POST   /posts/:id/comments          # Crear comentario (auth)
PATCH  /posts/comments/:id          # Actualizar comentario
DELETE /posts/comments/:id          # Eliminar comentario

# Likes
POST   /posts/:id/like              # Dar like
POST   /posts/:id/unlike            # Quitar like
GET    /posts/:id/likes             # Contar likes
```

**Entidades:**

- `PostEntity`: Posts con contenido, estado, autor y metadata
- `CategoryEntity`: Categorías con slug único y color
- `CommentEntity`: Comentarios vinculados a usuarios y posts
- `LikeEntity`: Likes con soporte para usuarios anónimos

**Funcionalidades avanzadas:**

- Generación automática de slugs únicos
- Sistema de estados (draft/published)
- Control de permisos granular
- Paginación y ordenamiento flexible
- Búsqueda de texto completo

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
GET /dashboard/stats              # Estadísticas completas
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
POST   /seed                     # Ejecutar seeding
DELETE /seed                     # Limpiar base de datos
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

## Validación de Datos

### DTOs con class-validator:

- Validación automática en todos los endpoints
- Transformación de tipos (class-transformer)
- Mensajes de error personalizados
- Sanitización de datos de entrada

### Ejemplos de validaciones:

```typescript
// Contraseña segura
@Matches(/^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).*$/, {
  message: 'La contraseña debe tener una mayúscula, una minúscula y un número',
})

// Color hexadecimal
@Matches(/^#[0-9A-Fa-f]{6}$/, {
  message: 'color must be a valid hex color (e.g., #FF5733)',
})

// Paginación con límites
@Min(1)
@Max(100)
limit: number = 10;
```

## Base de Datos

### Configuración TypeORM:

- Soporte para desarrollo (PostgreSQL local) y producción (URL de conexión)
- Migraciones automáticas en desarrollo
- Logging configurable por ambiente
- Pool de conexiones optimizado para producción

### Entidades principales:

- Relaciones many-to-many entre posts y categorías
- Relaciones one-to-many para comentarios y likes
- Índices optimizados para consultas frecuentes
- Constraints únicos para slugs y emails

## Utilidades Comunes

### Paginación estandarizada:

```typescript
class PaginationDto {
  page: number = 1; // Página actual
  limit: number = 10; // Elementos por página (max 100)
}
```

### Interfaces de respuesta:

```typescript
interface IBaseResponse<T> {
  data: T;
  meta?: {
    pagination?: {
      page: number;
      lastPage: number;
      totalRecords: number;
      // ... metadatos adicionales
    };
  };
}
```

## Comandos de Desarrollo

```bash
# Desarrollo
npm run start:dev          # Modo desarrollo con hot reload
npm run start:debug        # Modo debug

# Producción
npm run build              # Compilar TypeScript
npm run start:prod         # Ejecutar versión compilada

# Base de datos
npm run migration:generate # Generar migración
npm run migration:run      # Ejecutar migraciones
npm run seed              # Poblar con datos de prueba

# Testing
npm run test              # Tests unitarios
npm run test:e2e          # Tests end-to-end
npm run test:cov          # Coverage

# Linting
npm run lint              # ESLint
npm run format            # Prettier
```

## Endpoints Documentados

### Postman Collection

El proyecto incluye ejemplos para todas las rutas principales con:

- Headers de autenticación
- Payloads de ejemplo
- Variables de entorno
- Tests básicos

## Deployment

### Variables de entorno de producción:

```env
NODE_ENV=****
DATABASE_URL=****
JWT_SECRET=****
PORT=****
```

### Consideraciones:

- SSL habilitado para base de datos en producción
- Pool de conexiones optimizado (20 conexiones)
- Logging reducido (solo errors)
- Timeouts configurados para estabilidad
- Reintentos automáticos en conexiones DB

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

### Manejo de errores:

- HTTP status codes apropiados
- Mensajes de error descriptivos
- Validación automática con class-validator
- Logging centralizado de errores

## Contribución

1. Fork del proyecto
2. Crear branch para feature (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request
