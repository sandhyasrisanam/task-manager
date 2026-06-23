# Stage 1: Build React Static Assets
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: Serve Assets via Nginx
FROM nginx:alpine

# Copy built outputs
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom nginx configuration to handle client-side routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
