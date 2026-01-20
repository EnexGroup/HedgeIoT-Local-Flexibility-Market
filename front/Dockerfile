FROM node:20-slim

WORKDIR /usr/../app

# ENV HOST=0.0.0.0
ENV API_BASE_URL http://hedgeiot_api:3000
ENV PORT 8080
COPY package*.json ./

COPY . /usr/../app


RUN npm install
RUN npm run build



EXPOSE 8080

CMD [ "npm", "run", "start" ]