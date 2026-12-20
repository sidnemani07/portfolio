# sidnemani.com on Railway: build the portfolio, then serve it and route the project apps.
FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Optional: a read-only GitHub token raises the GitHub API rate limit during builds.
ARG GITHUB_TOKEN
RUN npm test && npm run build
ENV NODE_ENV=production
CMD ["node", "server.js"]
