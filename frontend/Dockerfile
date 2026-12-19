FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

ARG VITE_API_BASE_URL
ARG VITE_LOGIN_PREFILL=false
ARG VITE_LOGIN_EMAIL
ARG VITE_LOGIN_PASSWORD

ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
ENV VITE_LOGIN_PREFILL=${VITE_LOGIN_PREFILL}
ENV VITE_LOGIN_EMAIL=${VITE_LOGIN_EMAIL}
ENV VITE_LOGIN_PASSWORD=${VITE_LOGIN_PASSWORD}

RUN npm run build


FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
