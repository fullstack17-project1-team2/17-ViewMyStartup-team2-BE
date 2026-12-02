import * as comparisonService from "../services/comparisonService.js";

import { successResponse } from "../utils/response.js";

// 1. 기업 비교 확정 및 결과 반환
// POST /comparisons
export async function createComparison(req, res) {
  const data = req.validated.body;

  const result = await comparisonService.createComparison(data);

  return successResponse(res, result, "기업 비교에 성공했습니다.");
}
