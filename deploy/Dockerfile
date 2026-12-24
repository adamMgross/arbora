FROM node:22-alpine@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG SERVR_ORIGIN
RUN SITE="$SERVR_ORIGIN" BASE_PATH=/ npm run build && npm run verify:dist

FROM nginx:stable-alpine@sha256:83cc137be6094da4a311e2882a048eb15d463ff06250f4c05dd611d27468bdce
ARG SERVR_REF
LABEL org.opencontainers.image.revision="$SERVR_REF"
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /srv/arbora/
