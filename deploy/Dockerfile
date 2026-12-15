FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG SERVR_ORIGIN
RUN SITE="$SERVR_ORIGIN" BASE_PATH=/ npm run build && npm run verify:dist

FROM nginx:stable-alpine
ARG SERVR_REF
LABEL org.opencontainers.image.revision="$SERVR_REF"
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /srv/arbora/
