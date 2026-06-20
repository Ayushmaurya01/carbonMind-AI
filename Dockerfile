# --- Build Stage ---
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies first (leverage Docker layer caching)
COPY package.json package-lock.json* ./
RUN npm install

# Copy source and build production assets
COPY . .
RUN npm run build

# --- Serve Stage ---
FROM nginx:alpine

# Copy built frontend assets to Nginx server
COPY --from=build /app/dist /usr/share/nginx/html

# Overwrite default configuration with our custom SPA redirects config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 8080 (Google Cloud Run default port)
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
