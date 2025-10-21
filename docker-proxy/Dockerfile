FROM node:20-bullseye
WORKDIR /app
COPY package.json ./
RUN npm install --production
COPY . .
EXPOSE 23750
CMD ["node","index.js"]
