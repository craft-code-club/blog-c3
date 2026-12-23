FROM node:26.15.0 AS build-env

WORKDIR /src

COPY package*.json ./
# Runs the "npm ci" command to install the dependencies specified in the package-lock.json file.
RUN npm install -g npm && npm ci
# The build renders Mermaid diagrams in a headless Chromium.
RUN npx playwright install --with-deps chromium

COPY . .
RUN npm run build



FROM nginx:1.31.11 AS prod-env

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build-env /src/out /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
