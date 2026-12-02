import serializeBigInt from "./serializeBigInt.js";

// 1. 공통 성공 응답
export function successResponse(
  res,
  data = null,
  message = "요청이 성공했습니다.",
  statusCode = 200,
) {
  return res.status(statusCode).json({
    success: true,
    message,
    data: serializeBigInt(data),
  });
}

// 2. 리소스 생성 성공 응답
export function createdResponse(
  res,
  data = null,
  message = "데이터가 생성되었습니다.",
) {
  return successResponse(res, data, message, 201);
}

// 3. 공통 실패 응답
export function errorResponse(
  res,
  statusCode = 500,
  message = "서버 내부 오류가 발생했습니다.",
  code = "INTERNAL_ERROR",
) {
  return res.status(statusCode).json({
    success: false,
    message,
    error: {
      code,
    },
  });
}
