import { Router } from "express";

import validate from "../middlewares/validate.js";

import {
  IdParamsStruct,
  CompanyIdParamsStruct,
} from "../structs/common/idStruct.js";

import { PaginationStruct } from "../structs/common/paginationStruct.js";

import { GetCompanyListStruct } from "../structs/company/getCompanyListStruct.js";

import { GetCompanyRankingsStruct } from "../structs/company/getCompanyRankingsStruct.js";

import { GetComparisonStatusStruct } from "../structs/company/getComparisonStatusStruct.js";

import {
  getCompanies,
  getCompanyDetail,
  getCompanyRankings,
  getComparisonStatus,
} from "../controllers/companyController.js";

import {
  getCompanyInvestments,
  createInvestment,
} from "../controllers/investmentController.js";

import { CreateInvestmentStruct } from "../structs/investment/createInvestmentStruct.js";

const router = Router();

// 1. 전체 기업 목록 조회
router.get("/", validate(GetCompanyListStruct, "query"), getCompanies);

// 2. 전체 기업 비교 현황 조회
router.get(
  "/comparison-status",
  validate(GetComparisonStatusStruct, "query"),
  getComparisonStatus,
);

// 3. 내 기업 기준 주변 순위 조회
router.get(
  "/:id/rankings",
  validate(IdParamsStruct, "params"),
  validate(GetCompanyRankingsStruct, "query"),
  getCompanyRankings,
);

// 4. 기업별 모의 투자 내역 조회
router.get(
  "/:companyId/investments",
  validate(CompanyIdParamsStruct, "params"),
  validate(PaginationStruct, "query"),
  getCompanyInvestments,
);

// 5. 모의 투자 등록
router.post(
  "/:companyId/investments",
  validate(CompanyIdParamsStruct, "params"),
  validate(CreateInvestmentStruct, "body"),
  createInvestment,
);

// 6. 기업 상세 정보 조회
router.get("/:id", validate(IdParamsStruct, "params"), getCompanyDetail);

export default router;
