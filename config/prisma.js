import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";

// 1. 데이터베이스 환경변수 확인
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL 환경변수가 설정되지 않았습니다.");
}

// 2. PostgreSQL 연결 어댑터 생성
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

// 3. Prisma Client 인스턴스 생성
const prisma = new PrismaClient({
  adapter,
});

// 4. Prisma Client 내보내기
export default prisma;
