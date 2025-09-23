import { PostStatus } from '../../blog-posts/enums';

// Test user data
export const usersData = [
  {
    email: 'admin@blog.com',
    fullName: 'Administrador Blog',
    password: 'Xpertal13.',
    isActive: true,
    roles: ['admin', 'user'],
  },
  {
    email: 'autor@blog.com',
    fullName: 'Autor Principal',
    password: 'Xpertal13.',
    isActive: true,
    roles: ['user'],
  },
  {
    email: 'editor@blog.com',
    fullName: 'Editor Blog',
    password: 'Xpertal13.',
    isActive: true,
    roles: ['user'],
  },
];

// Blog categories data
export const categoriesData = [
  {
    name: 'Tecnología',
    description: 'Artículos sobre las últimas tendencias tecnológicas',
    color: '#3B82F6',
  },
  {
    name: 'Programación',
    description: 'Tutoriales y tips de programación',
    color: '#10B981',
  },
  {
    name: 'JavaScript',
    description: 'Todo sobre JavaScript y sus frameworks',
    color: '#F59E0B',
  },
  {
    name: 'NestJS',
    description: 'Framework de Node.js para aplicaciones escalables',
    color: '#EF4444',
  },
  {
    name: 'TypeScript',
    description: 'JavaScript con tipos estáticos',
    color: '#8B5CF6',
  },
  {
    name: 'Base de Datos',
    description: 'PostgreSQL, MySQL y otros sistemas de BD',
    color: '#06B6D4',
  },
];

// Blog posts data with content
export const postsData = [
  {
    title: 'Introducción a NestJS: Framework para Node.js',
    content: `
# Introducción a NestJS

NestJS es un framework progresivo de Node.js que utiliza TypeScript como lenguaje principal. Está inspirado en Angular y utiliza decoradores para crear APIs robustas y escalables.

## Características principales

- **Modular**: Organiza el código en módulos reutilizables
- **TypeScript**: Soporte nativo para tipos estáticos
- **Decoradores**: Sintaxis limpia y expresiva
- **Inyección de dependencias**: Gestión automática de dependencias
- **Testing**: Herramientas integradas para testing

## Instalación

\`\`\`bash
npm i -g @nestjs/cli
nest new project-name
\`\`\`

## Creando tu primer controlador

\`\`\`typescript
@Controller('cats')
export class CatsController {
  @Get()
  findAll(): string {
    return 'This action returns all cats';
  }
}
\`\`\`

NestJS hace que el desarrollo de APIs sea más organizado y mantenible.
    `,
    excerpt:
      'Aprende los fundamentos de NestJS, el framework de Node.js inspirado en Angular que utiliza TypeScript y decoradores.',
    status: PostStatus.PUBLISHED,
    isFeatured: true,
    categoryIds: [4, 5], // NestJS, TypeScript
  },
  {
    title: 'PostgreSQL vs MySQL: ¿Cuál elegir en 2024?',
    content: `
# PostgreSQL vs MySQL: Comparación completa

En el mundo de las bases de datos relacionales, PostgreSQL y MySQL son dos de las opciones más populares. Ambas son potentes, pero tienen características distintivas.

## PostgreSQL: La base de datos más avanzada

### Ventajas:
- **Cumplimiento de estándares SQL**: Mayor adherencia al estándar SQL
- **Tipos de datos avanzados**: JSON, Arrays, tipos personalizados
- **Extensibilidad**: Soporte para extensiones
- **Concurrencia**: Excelente manejo de transacciones concurrentes

### Casos de uso ideales:
- Aplicaciones que requieren consultas complejas
- Sistemas que manejan datos no estructurados
- Aplicaciones con alta concurrencia

## MySQL: Simplicidad y rendimiento

### Ventajas:
- **Simplicidad**: Fácil de configurar y usar
- **Rendimiento**: Excelente para operaciones de lectura
- **Popularidad**: Gran comunidad y documentación
- **Compatibilidad**: Amplio soporte en hosting providers

### Casos de uso ideales:
- Aplicaciones web tradicionales
- Sistemas con muchas operaciones de lectura
- Proyectos que requieren simplicidad

## Conclusión

La elección depende de tus necesidades específicas. PostgreSQL para proyectos complejos, MySQL para simplicidad y rapidez.
    `,
    excerpt:
      'Comparación detallada entre PostgreSQL y MySQL para ayudarte a elegir la mejor base de datos para tu proyecto.',
    status: PostStatus.PUBLISHED,
    isFeatured: true,
    categoryIds: [6, 1], // Base de Datos, Tecnología
  },
  {
    title: 'TypeScript: Guía completa para principiantes',
    content: `
# TypeScript: JavaScript con superpoderes

TypeScript es un superset de JavaScript que añade tipos estáticos opcionales. Desarrollado por Microsoft, se ha convertido en el estándar para proyectos JavaScript grandes.

## ¿Por qué TypeScript?

### Beneficios principales:
1. **Detección temprana de errores**: Los tipos ayudan a encontrar bugs en tiempo de compilación
2. **Mejor IntelliSense**: Autocompletado más preciso en editores
3. **Refactoring seguro**: Cambios de código con mayor confianza
4. **Documentación viva**: Los tipos sirven como documentación

## Tipos básicos

\`\`\`typescript
// Tipos primitivos
let name: string = "Juan";
let age: number = 25;
let isActive: boolean = true;

// Arrays
let numbers: number[] = [1, 2, 3];
let names: Array<string> = ["Ana", "Luis"];

// Objetos
interface User {
  id: number;
  name: string;
  email?: string; // Opcional
}

const user: User = {
  id: 1,
  name: "María"
};
\`\`\`

## Funciones tipadas

\`\`\`typescript
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

// Arrow functions
const add = (a: number, b: number): number => a + b;
\`\`\`

## Conclusión

TypeScript mejora significativamente la experiencia de desarrollo en JavaScript, especialmente en proyectos grandes.
    `,
    excerpt:
      'Aprende TypeScript desde cero: tipos, interfaces, funciones y mejores prácticas para mejorar tu código JavaScript.',
    status: PostStatus.PUBLISHED,
    isFeatured: false,
    categoryIds: [5, 2], // TypeScript, Programación
  },
  {
    title: 'React vs Vue vs Angular: Comparación 2024',
    content: `
# React vs Vue vs Angular: ¿Cuál elegir?

Los tres frameworks de JavaScript más populares tienen sus fortalezas y debilidades. Analicemos cada uno.

## React: La librería de Facebook

### Pros:
- **Ecosistema gigante**: Miles de librerías y herramientas
- **Flexibilidad**: Puedes elegir tu stack tecnológico
- **Comunidad**: La más grande de los tres
- **JSX**: Sintaxis familiar para desarrolladores

### Contras:
- **Decisiones**: Necesitas tomar muchas decisiones arquitecturales
- **Configuración**: Más setup inicial requerido

## Vue: El framework progresivo

### Pros:
- **Curva de aprendizaje**: La más suave de los tres
- **Documentación**: Excelente y clara
- **Flexibilidad**: Puede adoptarse gradualmente
- **Performance**: Muy optimizado

### Contras:
- **Ecosistema**: Menor que React
- **Comunidad**: Más pequeña que React y Angular

## Angular: El framework completo

### Pros:
- **Framework completo**: Todo incluido (routing, HTTP, testing)
- **TypeScript**: Soporte nativo y excelente tooling
- **Estructura**: Opiniones claras sobre arquitectura
- **Enterprise**: Ideal para aplicaciones grandes

### Contras:
- **Curva de aprendizaje**: La más empinada
- **Bundle size**: Aplicaciones más pesadas

## Conclusión

- **React**: Para máxima flexibilidad y ecosistema
- **Vue**: Para proyectos que necesitan simplicidad
- **Angular**: Para aplicaciones enterprise complejas
    `,
    excerpt:
      'Comparación exhaustiva entre React, Vue y Angular para ayudarte a elegir el mejor framework para tu próximo proyecto.',
    status: PostStatus.PUBLISHED,
    isFeatured: false,
    categoryIds: [3, 1], // JavaScript, Tecnología
  },
  {
    title: 'Docker para desarrolladores: Guía práctica',
    content: `
# Docker: Containerización para desarrolladores

Docker ha revolucionado la forma en que desarrollamos y desplegamos aplicaciones. Aprende los conceptos fundamentales.

## ¿Qué es Docker?

Docker es una plataforma que utiliza contenedores para empaquetar aplicaciones con todas sus dependencias, garantizando que funcionen en cualquier entorno.

## Conceptos clave

### Imagen
Una imagen es una plantilla de solo lectura que contiene todo lo necesario para ejecutar una aplicación.

### Contenedor
Un contenedor es una instancia en ejecución de una imagen.

### Dockerfile
Archivo de texto que contiene instrucciones para construir una imagen.

## Tu primer Dockerfile

\`\`\`dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
\`\`\`

## Comandos esenciales

\`\`\`bash
# Construir imagen
docker build -t mi-app .

# Ejecutar contenedor
docker run -p 3000:3000 mi-app

# Listar contenedores
docker ps

# Detener contenedor
docker stop <container-id>
\`\`\`

## Docker Compose

Para aplicaciones multi-contenedor:

\`\`\`yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: myapp
      POSTGRES_PASSWORD: password
\`\`\`

Docker simplifica el desarrollo y el despliegue de aplicaciones.
    `,
    excerpt:
      'Guía práctica de Docker para desarrolladores: desde conceptos básicos hasta Docker Compose.',
    status: PostStatus.DRAFT,
    isFeatured: false,
    categoryIds: [1, 2], // Tecnología, Programación
  },
];

// Sample comments data
export const commentsData = [
  {
    user: 'Ana García',
    content:
      '¡Excelente artículo sobre NestJS! Me ayudó mucho a entender los conceptos básicos.',
  },
  {
    user: 'Carlos López',
    content:
      'Muy clara la explicación. ¿Podrías hacer un tutorial sobre middleware en NestJS?',
  },
  {
    user: 'María Rodríguez',
    content:
      'Gran comparación. En mi experiencia, PostgreSQL es superior para aplicaciones complejas.',
  },
  {
    user: 'Luis Martín',
    content:
      'Uso MySQL desde hace años y funciona perfecto para mis proyectos web.',
  },
  {
    user: 'Elena Sánchez',
    content:
      'TypeScript cambió mi forma de programar en JavaScript. Recomendado 100%.',
  },
  {
    user: 'Pedro Jiménez',
    content:
      'Uso React en mi trabajo y Vue en proyectos personales. Ambos son geniales.',
  },
];

// Likes data (anonymous and registered users)
export const likesData = [
  { ipAddress: '192.168.1.1' }, // Anonymous user likes
  { ipAddress: '192.168.1.2' },
  { ipAddress: '192.168.1.3' },
  { ipAddress: '192.168.1.1' },
  { ipAddress: '192.168.1.4' },
  { ipAddress: '192.168.1.2' },
  { ipAddress: '192.168.1.5' },
  { ipAddress: '192.168.1.3' },
  { userEmail: 'admin@blog.com' }, // Registered user likes
  { userEmail: 'autor@blog.com' },
  { userEmail: 'editor@blog.com' },
];
