import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  // Prisma Schema 파일 경로
  schema: "prisma/schema.prisma",

  // PostgreSQL 데이터베이스 연결
  datasource: {
    url: env("DATABASE_URL"),
  },
});
