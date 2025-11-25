# ETAPA 1: Build de React
FROM node:18-alpine as builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# ARG para recibir variables en tiempo de construcción (build-time)
# Esto es necesario porque Vite "cocina" las variables en el HTML/JS al compilar
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# ETAPA 2: Servidor Nginx
FROM nginx:alpine

# Copiamos el build de React a la carpeta de Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Copiamos nuestra configuración personalizada de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]