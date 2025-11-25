# ETAPA 1: Build
FROM node:18-alpine as builder

WORKDIR /app

# Copiamos archivos de dependencias primero (para aprovechar caché de Docker)
COPY package*.json ./
RUN npm install

# Copiamos el resto del código
COPY . .

# Compilamos TypeScript a JavaScript (crea carpeta dist/)
RUN npm run build

# ETAPA 2: Production (Imagen final más ligera)
FROM node:18-alpine

WORKDIR /app

# Copiamos solo los archivos necesarios desde la etapa anterior
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist

# Instalamos solo dependencias de producción (ahorra espacio)
RUN npm install --production

# Exponemos el puerto
EXPOSE 3000

# Variables de entorno por defecto (pueden sobreescribirse en docker-compose)
ENV NODE_ENV=production

# Comando de inicio
CMD ["node", "dist/index.js"]