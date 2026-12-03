import { StructError } from "superstruct";
import { Prisma } from "../generated/prisma/client.ts";
import HttpException from "../exceptions/HttpException.js";
import { errorResponse } from "../utils/response.js";

export default function errorHandler(err, req, res, next) {
  // 1. 이미 응답을 전송하기 시작한 경우
  if (res.headersSent) {
    return next(err);
  }

  // 2. Superstruct 유효성 검사 오류
  if (err instanceof StructError) {
    console.log(err.failures());
    return errorResponse(
      res,
      400,
      "요청 데이터가 올바르지 않습니다.",
      "VALIDATION_ERROR",
    );
  }

  // 3. 잘못된 JSON 요청
  if (err?.type === "entity.parse.failed") {
    return errorResponse(
      res,
      400,
      "올바르지 않은 JSON 형식입니다.",
      "VALIDATION_ERROR",
    );
  }

  // 4. 요청 본문 크기 초과
  if (err?.type === "entity.too.large") {
    return errorResponse(
      res,
      413,
      "요청 데이터의 크기가 너무 큽니다.",
      "PAYLOAD_TOO_LARGE",
    );
  }

  // 5. 직접 정의한 HTTP 예외
  if (err instanceof HttpException) {
    if (err.statusCode >= 500) {
      console.error("[Server Error]", {
        statusCode: err.statusCode,
      });
    }

    return errorResponse(
      res,
      err.statusCode,
      err.statusCode === 500 ? "서버 내부 오류가 발생했습니다." : err.message,
      err.code,
    );
  }

  // 6. Prisma 데이터베이스 오류
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      // UNIQUE 제약조건 위반
      case "P2002":
        return errorResponse(
          res,
          409,
          "이미 존재하는 데이터입니다.",
          "CONFLICT",
        );

      // 외래키 제약조건 위반
      case "P2003":
        return errorResponse(
          res,
          409,
          "관련 데이터로 인해 요청을 처리할 수 없습니다.",
          "CONFLICT",
        );

      // 필요한 데이터가 존재하지 않는 경우
      case "P2025":
        return errorResponse(
          res,
          404,
          "요청한 데이터를 찾을 수 없습니다.",
          "NOT_FOUND",
        );
    }
  }

  // 7. 예상하지 못한 서버 내부 오류
  console.error("[Server Error] Unexpected error", err);

  return errorResponse(
    res,
    500,
    "서버 내부 오류가 발생했습니다.",
    "INTERNAL_ERROR",
  );
}
