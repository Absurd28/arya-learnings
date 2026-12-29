# Builds the app and runs it with accounts. Set DATABASE_URL, or mount a permanent disk at /data, or accounts are lost on every restart.
FROM node:24-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=8080 DATA_FILE=/data/moctest.db
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules/nodemailer ./node_modules/nodemailer
COPY --from=build /app/node_modules/postgres ./node_modules/postgres
COPY --from=build /app/server ./server
COPY --from=build /app/dist ./dist
VOLUME /data
EXPOSE 8080
CMD ["node", "server/start.mjs"]
