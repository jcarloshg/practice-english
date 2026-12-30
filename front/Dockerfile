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

# Default target: serves the build. vite preview falls back to index.html for
# client-side routes (/write, /write/practice).
FROM build AS serve
# Cookies are shared by every app on localhost, whatever the port, so they can
# exceed Node's 16k header default and get a 431.
ENV NODE_OPTIONS=--max-http-header-size=32768
CMD ["pnpm", "exec", "vite", "preview", "--host", "0.0.0.0", "--port", "5173", "--strictPort"]
