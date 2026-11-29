# Tag fijo de la imagen base; lo actualiza Dependabot.
FROM node:26.13.1-alpine3.24

ENV NODE_ENV=production
WORKDIR /app

# Primero las dependencias, para que la capa se reuse si solo cambia el código.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

COPY src/ ./src/

# Usuario sin privilegios que ya trae la imagen oficial (uid 1000).
USER node

EXPOSE 3000
CMD ["node", "src/server.js"]
