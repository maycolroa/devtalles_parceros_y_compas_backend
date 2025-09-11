# Blog Backend

API REST desarrollada con NestJS y PostgreSQL para un sistema de blog con autenticación JWT.

## 🚀 Tecnologías

- **NestJS** - Framework de Node.js
- **TypeScript** - Lenguaje de programación
- **PostgreSQL** - Base de datos
- **TypeORM** - ORM para base de datos
- **JWT** - Autenticación con tokens
- **Passport** - Middleware de autenticación
- **bcrypt** - Encriptación de contraseñas
- **Docker** - Containerización

## 📋 Requisitos Previos

- Node.js (v16 o superior)
- npm o yarn
- Docker y Docker Compose

## ⚙️ Configuración del Proyecto

### 1. Clonar el repositorio
```bash
git clone <url-del-repositorio>
cd blog_backend
```

### 2. Instalar dependencias
```bash
npm install
npm i -g @nestjs/cli
```

### 3. Configurar variables de entorno
Crear un archivo `.env` en la raíz del proyecto con las siguientes variables:

```bash
# === CONFIGURACIÓN DE BASE DE DATOS ===

```

### 4. Levantar la base de datos con Docker
```bash
docker-compose up -d
```

### 5. Ejecutar la aplicación
```bash
# Desarrollo
npm run start:dev
```

## 🐳 Docker

### Comandos útiles de Docker Compose

```bash
# Levantar los servicios
docker-compose up -d

# Ver logs de la base de datos
docker-compose logs db

# Detener los servicios
docker-compose down

# Detener y eliminar volúmenes (elimina los datos)
docker-compose down -v
```

## 🗃️ Base de Datos

La base de datos PostgreSQL se ejecuta en Docker y persiste los datos en la carpeta `./postgres`.

**Configuración:**
- **Puerto:** 5432
- **Base de datos:** blog
- **Usuario:** postgres
- **Contraseña:** Configurada en archivo `.env`

## 📁 Estructura del Proyecto

```
blog_backend/
├── src/
│   ├── users/                     # Módulo de usuarios y autenticación
│   │   ├── decorators/           # Decoradores personalizados
│   │   │   └── get-user.decorator.ts
│   │   ├── dto/                  # DTOs para validación
│   │   │   ├── create-user.dto.ts
│   │   │   └── login-user.dto.ts
│   │   ├── entities/             # Entidades de base de datos
│   │   │   └── user.entity.ts
│   │   ├── interfaces/           # Interfaces TypeScript
│   │   │   └── jwt-payload.interface.ts
│   │   ├── strategies/           # Estrategias de Passport
│   │   │   └── jwt.strategy.ts
│   │   ├── user.controller.ts    # Controlador de usuarios
│   │   ├── user.service.ts       # Servicio de usuarios
│   │   └── user.module.ts        # Módulo de usuarios
│   ├── app.module.ts             # Módulo principal de la aplicación
│   └── main.ts                   # Punto de entrada de la aplicación
├── .env                          # Variables de entorno (NO subir a git)
├── docker-compose.yml            # Configuración de Docker
├── package.json                  # Dependencias del proyecto
└── README.md                     # Documentación del proyecto
```

## 🚦 API Endpoints

La aplicación estará disponible en: `http://localhost:3000`

### 👤 Autenticación

| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|---------------|
| POST | `/users/register` | Registrar nuevo usuario | No |
| POST | `/users/login` | Iniciar sesión | No |
| GET | `/users/private` | Ruta privada de prueba | Sí |

### 📝 Formato de Requests

**Registro de usuario:**
```json
{
  "email": "usuario@example.com",
  "password": "Password123",
  "fullName": "Nombre Completo"
}
```

**Inicio de sesión:**
```json
{
  "email": "usuario@example.com",
  "password": "Password123"
}
```

### 🔑 Autenticación

Para endpoints protegidos, incluir el token JWT en el header:
```
Authorization: Bearer tu_token_jwt_aqui
```

## 🛡️ Validaciones de Contraseña

Las contraseñas deben cumplir con los siguientes requisitos:
- Mínimo 6 caracteres
- Máximo 50 caracteres
- Al menos una letra mayúscula
- Al menos una letra minúscula
- Al menos un número

## 🛠️ Scripts Disponibles

```bash
# Desarrollo con hot reload
npm run start:dev


```

## 📝 Notas de Desarrollo

- **Sincronización automática:** TypeORM está configurado con `synchronize: true` para desarrollo. **NUNCA usar en producción.**
- **Variables de entorno:** Asegúrate de que el archivo `.env` esté en tu `.gitignore`
- **Volúmenes de Docker:** Los datos de PostgreSQL se guardan en `./postgres/` para persistencia
- **Tokens JWT:** Los tokens expiran en 2 horas por defecto
- **Roles de usuario:** Por defecto, los usuarios se crean con rol `['user']`

## 🔒 Seguridad

- Las contraseñas se encriptan usando bcrypt con salt de 10 rounds
- Los tokens JWT incluyen solo el ID del usuario
- Se valida que el usuario esté activo en cada request autenticada
- El archivo `.env` contiene información sensible y **NO debe subirse al repositorio**
- En producción, usar un JWT_SECRET fuerte y único

