import * as homeService from "../services/homeService.js";
import { successResponse } from "../utils/response.js";

// 1. 랜딩페이지 통합 데이터 조회
// GET /home/summary
export async function getHomeSummary(req, res) {
  const result = await homeService.getHomeSummary();

  return successResponse(
    res,
    result,
    "랜딩페이지 데이터 조회에 성공했습니다.",
  );
}