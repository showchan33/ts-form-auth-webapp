# ==========================
# 1. Build Stage
# ==========================
FROM node:23-slim AS builder

WORKDIR /app

# package.json と yarn.lock だけ先にコピー
COPY package.json yarn.lock ./

# 依存関係インストール
RUN yarn install --frozen-lockfile

# アプリ本体コピー
COPY . .

# TypeScript をコンパイル
RUN yarn tsc


# ==========================
# 2. Production Stage
# ==========================
FROM node:23-slim AS production

WORKDIR /app

# 実行に必要なファイルだけコピー
COPY --from=builder /app/package.json ./
COPY --from=builder /app/yarn.lock ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules

# ポート
EXPOSE 3000

# 実行
CMD ["node", "dist/index.js"]
