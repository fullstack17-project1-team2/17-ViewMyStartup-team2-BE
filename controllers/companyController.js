import * as companyService from "../services/companyService.js";

import { successResponse } from "../utils/response.js";

// 1. 전체 기업 목록 조회
// GET /companies
export async function getCompanies(req, res) {
  const query = req.validated.query;

  const result = await companyService.getCompanies(query);

  return successResponse(res, result, "기업 목록 조회에 성공했습니다.");
}

// GET /companies/by-ids?ids=1,2
export async function getCompaniesByIds(req, res) {
  const { ids } = req.validated.query;
  const result = await companyService.getCompaniesByIds(ids);

  return successResponse(res, result, "기업 정보 조회에 성공했습니다.");
}

// 2. 기업 상세 정보 조회
// GET /companies/:id
export async function getCompanyDetail(req, res) {
  const { id } = req.validated.params;

  const result = await companyService.getCompanyDetail(id);

  return successResponse(res, result, "기업 상세 정보 조회에 성공했습니다.");
}

// 3. 내 기업 기준 주변 순위 조회
// GET /companies/:id/rankings
export async function getCompanyRankings(req, res) {
  const { id } = req.validated.params;
  const query = req.validated.query;

  const result = await companyService.getCompanyRankings(id, query);

  return successResponse(res, result, "기업 순위 조회에 성공했습니다.");
}

// 4. 전체 기업 비교 현황 조회
// GET /companies/comparison-status
export async function getComparisonStatus(req, res) {
  const query = req.validated.query;

  const result = await companyService.getComparisonStatus(query);

  return successResponse(res, result, "비교 현황 조회에 성공했습니다.");
}
