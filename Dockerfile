# Frontend build stage
FROM node:22-alpine AS frontend-build

WORKDIR /app/client

COPY client/package*.json ./
RUN npm ci

COPY client/ ./

ARG VITE_API_BASE_URL=http://localhost:8000/api/v1
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN npm run build


# Frontend production stage (Nginx)
FROM nginx:alpine AS frontend

COPY --from=frontend-build /app/client/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80


# Backend dependency stage
FROM node:22-alpine AS backend-deps

WORKDIR /app/server

# bcrypt may need native compilation on Alpine/musl.
RUN apk add --no-cache python3 make g++

COPY server/package*.json ./
RUN npm ci --omit=dev


# Backend production stage
FROM node:22-alpine AS backend

ENV NODE_ENV=production
WORKDIR /app/server

COPY --from=backend-deps /app/server/node_modules ./node_modules
COPY server/ ./

EXPOSE 8000

CMD ["npm", "start"]
