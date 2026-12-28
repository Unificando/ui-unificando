# STAGE 1: Build
# ==========================================
FROM node:22-alpine AS builder

WORKDIR /app

# Instala dependências (cache eficiente)
COPY package*.json ./
RUN npm ci

# Copia código fonte
COPY . .

# Gera o build de produção (pasta /dist)
RUN npm run build

# ==========================================
# STAGE 2: Production Server
# ==========================================
FROM nginx:alpine

# Remove configurações padrão do Nginx
RUN rm -rf /etc/nginx/conf.d/*

# Copia config otimizada para SPA
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY security-headers.conf /etc/nginx/snippets/security-headers.conf

# Copia os arquivos estáticos gerados no build
COPY --from=builder /app/dist /usr/share/nginx/html

# Ajusta permissões para rodar como usuário não-root (nginx)
# Como o docker-compose marcará como read_only: true, o nginx 
# escreverá em volumes tmpfs de memória em /var/run e /var/cache
RUN touch /var/run/nginx.pid && \
  chown -R nginx:nginx /var/run/nginx.pid /usr/share/nginx/html /var/cache/nginx /var/log/nginx /etc/nginx/conf.d

# Healthcheck simples (wget do BusyBox; curl não vem na imagem alpine)
HEALTHCHECK --interval=30s --timeout=3s \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1

# Troca para usuário não-privilegiado
USER nginx

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
