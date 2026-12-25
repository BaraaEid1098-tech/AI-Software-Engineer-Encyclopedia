FROM node:24-alpine AS build
WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.29-alpine
# Only these two names are replaced. nginx's own $host and $uri must stay as they are.
ENV API_URL=http://api:8080 DNS_SERVER=127.0.0.11 NGINX_ENVSUBST_FILTER='^(API_URL|DNS_SERVER)$'
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /web/dist/web/browser /usr/share/nginx/html
EXPOSE 8080
