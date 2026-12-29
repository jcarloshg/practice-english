FROM node:22-alpine AS deps
WORKDIR /app
RUN npm install -g pnpm@12.29.0

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Development: Vite dev server with live reload (build with --target dev).
FROM deps AS dev
COPY . .
CMD ["pnpm", "exec", "vite", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]

FROM deps AS build
COPY . .
ARG VITE_API_URL=http://localhost:8000
ENV VITE_API_URL=$VITE_API_URL
RUN pnpm build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
