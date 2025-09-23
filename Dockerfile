FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Copia los archivos de dependencias e instala todo (incluyendo devDependencies)
COPY package*.json ./
RUN npm install

# Copia el resto del código fuente
COPY . .

# Compila el código TypeScript a JavaScript
RUN npm run build

# Stage 2: Imagen de producción final
#----------------------------------------------------
FROM node:20-alpine

WORKDIR /usr/src/app

# Copia los archivos de dependencias
COPY package*.json ./

# Instala SOLAMENTE las dependencias de producción para una imagen más ligera
RUN npm install --only=production

# Copia el código compilado desde la etapa 'builder'
COPY --from=builder /usr/src/app/dist ./dist

# Expone el puerto 3000, donde se ejecutará la API
EXPOSE 3000

# Comando para ejecutar la aplicación compilada
CMD [ "node", "dist/main" ]