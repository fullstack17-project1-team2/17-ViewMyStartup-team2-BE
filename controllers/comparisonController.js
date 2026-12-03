import * as comparisonService from "../services/comparisonService.js";

import { successResponse } from "../utils/response.js";

// 1. 기업 비교 확정 및 결과 반환
// POST /comparisons
export async function createComparison(req, res) {
  const data = req.validated.body;

  const result = await comparisonService.createComparison(data);

  return successResponse(res, result, "기업 비교에 성공했습니다.");
}

export async function getComparisonResult(req, res) {
  const data = req.validated.query;

  const result = await comparisonService.getComparisonResult(data);

  return successResponse(res, result, "기업 비교 결과 조회에 성공했습니다.");
}
