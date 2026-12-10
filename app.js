// ==========================================
// View My Startup (VMS)
// Express 서버 진입점
// ==========================================

import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";

// 1. Prisma 연결 모듈
import prisma from "./config/prisma.js";

// 2. API Router
import companyRoutes from "./routes/companyRoutes.js";
import comparisonRoutes from "./routes/comparisonRoutes.js";
import investmentRoutes from "./routes/investmentRoutes.js";
import newsRoutes from "./routes/newsRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import homeRoutes from "./routes/homeRoutes.js";

// 3. 공통 미들웨어
import notFoundHandler from "./middlewares/notFoundHandler.js";
import errorHandler from "./middlewares/errorHandler.js";

// 4. 공통 응답 함수
import { successResponse } from "./utils/response.js";

// 5. Express 애플리케이션 생성
const app = express();

// 6. ESM 환경에서 현재 파일의 경로 설정
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 7. 환경변수 설정
const PORT = Number(process.env.PORT ?? 3000);
const CLIENT_URLS = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

// 포트 유효성 검사
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT 환경변수가 올바르지 않습니다.");
}

// 8. 공통 미들웨어 설정
app.disable("x-powered-by");

app.use(
  cors({
    origin: CLIENT_URLS,
  }),
);

app.use(express.json({ limit: "1mb" }));

// 9. 정적 이미지 제공
app.use("/images", express.static(path.join(__dirname, "public", "images")));

// Swagger UI 및 OpenAPI 명세
app.get("/openapi.json", (req, res) => res.json(swaggerSpec));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 10. 서버 상태 확인 API
app.get("/health", (req, res) => {
  return successResponse(
    res,
    { status: "ok" },
    "VMS 서버가 정상적으로 실행 중입니다.",
  );
});

// 11. 데이터베이스 연결 상태 확인 API
app.get("/health/db", async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;

  return successResponse(
    res,
    { database: "connected" },
    "데이터베이스가 정상적으로 연결되어 있습니다.",
  );
});

// 12. API Router 연결
app.use("/companies", companyRoutes);
app.use("/comparisons", comparisonRoutes);
app.use("/investments", investmentRoutes);
app.use("/news", newsRoutes);
app.use("/posts", postRoutes);
app.use("/comments", commentRoutes);
app.use("/home", homeRoutes);

// 13. 존재하지 않는 API 처리
app.use(notFoundHandler);

// 14. 공통 에러 처리
app.use(errorHandler);

// 15. HTTP 서버 생성
const server = createServer(app);

// 16. 서버 실행
async function startServer() {
  try {
    // 데이터베이스 연결 확인
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;

    console.log("PostgreSQL 연결 성공!");

    // HTTP 서버 실행
    await new Promise((resolve, reject) => {
      server.once("error", reject);

      server.listen(PORT, "0.0.0.0", () => {
        server.removeListener("error", reject);
        resolve();
      });
    });

    console.log("================================");
    console.log("View My Startup Backend");
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Client: ${CLIENT_URLS.join(", ")}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    console.log("================================");
  } catch (error) {
    console.error("서버 실행에 실패했습니다.", error);
    console.error(error);

    try {
      await prisma.$disconnect();
    } catch (disconnectError) {
      console.error("Prisma 연결 종료 중 오류가 발생했습니다.", disconnectError);
    }
    process.exit(1);
  }
}

// 17. 서버 안전 종료
let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(`\n${signal} 신호 수신`);
  console.log("서버 종료를 시작합니다.");

  // 종료가 지연되는 경우 강제 종료
  const timeout = setTimeout(() => {
    console.error("서버 종료 시간이 초과되었습니다.");
    process.exit(1);
  }, 10000);

  try {
    // 신규 HTTP 요청 차단 및 진행 중인 요청 종료 대기
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });

    // Prisma 연결 종료
    await prisma.$disconnect();

    console.log("PostgreSQL 연결 종료");
    console.log("VMS 서버 정상 종료");

    clearTimeout(timeout);
    process.exit(0);
  } catch (error) {
    console.error("서버 종료 중 오류가 발생했습니다.");

    clearTimeout(timeout);
    process.exit(1);
  }
}

// 18. 종료 신호 처리
process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

// 19. 서버 시작
await startServer();
