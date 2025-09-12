# Blog Backend

API REST desarrollada con NestJS y PostgreSQL para un sistema de blog.

## 🚀 Tecnologías

- **NestJS** - Framework de Node.js
- **TypeScript** - Lenguaje de programación
- **PostgreSQL** - Base de datos
- **TypeORM** - ORM para base de datos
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
│   ├── app.module.ts          # Módulo principal de la aplicación
│   └── main.ts                # Punto de entrada de la aplicación
├── .env                       # Variables de entorno (NO subir a git)
├── docker-compose.yml         # Configuración de Docker
├── package.json              # Dependencias del proyecto
└── README.md                 # Documentación del proyecto
```

## 🚦 API Endpoints

La aplicación estará disponible en: `http://localhost:3000`

_Los endpoints se documentarán conforme se vayan desarrollando_

## 🛠️ Scripts Disponibles

```bash
# Desarrollo con hot reload
npm run start:dev

# Generar módulos con Nest CLI
npx nest g module <nombre>
npx nest g controller <nombre>
npx nest g service <nombre>
```

## 📝 Notas de Desarrollo

- **Sincronización automática:** TypeORM está configurado con `synchronize: true` para desarrollo. **NUNCA usar en producción.**
- **Variables de entorno:** Asegúrate de que el archivo `.env` esté en tu `.gitignore`
- **Volúmenes de Docker:** Los datos de PostgreSQL se guardan en `./postgres/` para persistencia

## 🔒 Seguridad

- El archivo `.env` contiene información sensible y **NO debe subirse al repositorio**
- En producción, configurar las variables de entorno directamente en el servidor

## 🌱 Seeds (Datos de Prueba)

El proyecto incluye un módulo de seeds para poblar la base de datos con datos de ejemplo útiles para desarrollo y testing.

### Ejecutar Seeds

```bash
# Ejecutar todos los seeds (crea categorías, posts, comentarios y likes)
curl -X POST http://localhost:3000/seed

# Limpiar toda la base de datos
curl -X DELETE http://localhost:3000/seed
```

### Datos incluidos en los seeds:

- **6 Categorías**: Tecnología, Programación, JavaScript, NestJS, TypeScript, Base de Datos
- **5 Posts**: Artículos sobre NestJS, PostgreSQL vs MySQL, TypeScript, comparación de frameworks y Docker
- **6 Comentarios**: Comentarios de ejemplo en los posts
- **8 Likes**: Likes distribuidos entre los posts

**⚠️ Importante**: Los seeds están diseñados solo para desarrollo. Limpian completamente la base de datos antes de insertar nuevos datos.

## 👥 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request
