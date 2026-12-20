# ---- етап 1: збирання фронтенду ----
FROM node:22-alpine AS build
WORKDIR /app
# --ignore-scripts: не запускаємо husky (немає git) і не качаємо бінарник Cypress
COPY package*.json ./
RUN npm ci --ignore-scripts
COPY . .
RUN npm run build

# ---- етап 2: легкий образ лише з потрібним для запуску ----
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3001 \
    DB_FILE=/data/db.json
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY server ./server
COPY --from=build /app/dist ./dist
# Дані користувачів лежать у томі, щоб переживати перезапуск контейнера
VOLUME /data
EXPOSE 3001
CMD ["node", "server/index.js"]
