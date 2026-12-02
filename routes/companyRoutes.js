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

/**
 * @openapi
 * /companies:
 *   get:
 *     tags:
 *       - Company
 *     summary: 기업 목록 조회
 *     responses:
 *       "200":
 *         description: 조회 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     list:
 *                       type: array
 *                       items:
 *                         $ref: "#/components/schemas/CompanyListItem"
 *                     totalCount:
 *                       type: integer
 *                   required:
 *                     - list
 *                     - totalCount
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *             example:
 *               success: true
 *               message: 조회에 성공했습니다.
 *               data:
 *                 list:
 *                   - id: 1
 *                     name: 토스
 *                     category: 핀테크
 *                     description: 금융 서비스 기업
 *                     funding: "150000000000"
 *                     revenue: "85000000000"
 *                     employees: 500
 *                     logoUrl: null
 *                     myCompareCount: 3
 *                     compareCount: 8
 *                     createdAt: 2026-11-30T00:00:00Z
 *                     updatedAt: 2026-11-30T00:00:00Z
 *                 totalCount: 1
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     parameters:
 *       - name: page
 *         in: query
 *         required: false
 *         description: 페이지 번호 (기본 1)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: size
 *         in: query
 *         required: false
 *         description: 페이지 크기 (기본 5, 최대 100)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 5
 *       - name: keyword
 *         in: query
 *         required: false
 *         description: 기업명 또는 카테고리 부분 검색
 *         schema:
 *           type: string
 *       - name: category
 *         in: query
 *         required: false
 *         description: 카테고리 정확히 일치
 *         schema:
 *           type: string
 *       - name: sortBy
 *         in: query
 *         required: false
 *         description: 정렬 기준
 *         schema:
 *           type: string
 *           enum:
 *             - funding
 *             - revenue
 *             - employees
 *             - createdAt
 *           default: funding
 *       - name: order
 *         in: query
 *         required: false
 *         description: 정렬 방향
 *         schema:
 *           type: string
 *           enum:
 *             - asc
 *             - desc
 *           default: desc
 */
/**
 * @openapi
 * /companies:
 *   get:
 *     tags:
 *       - Company
 *     summary: 기업 목록 조회
 *     responses:
 *       "200":
 *         description: 조회 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     list:
 *                       type: array
 *                       items:
 *                         $ref: "#/components/schemas/CompanyListItem"
 *                     totalCount:
 *                       type: integer
 *                   required:
 *                     - list
 *                     - totalCount
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *             example:
 *               success: true
 *               message: 조회에 성공했습니다.
 *               data:
 *                 list:
 *                   - id: 1
 *                     name: 토스
 *                     category: 핀테크
 *                     description: 금융 서비스 기업
 *                     funding: "150000000000"
 *                     revenue: "85000000000"
 *                     employees: 500
 *                     logoUrl: null
 *                     myCompareCount: 3
 *                     compareCount: 8
 *                     createdAt: 2026-11-30T00:00:00Z
 *                     updatedAt: 2026-11-30T00:00:00Z
 *                 totalCount: 1
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     parameters:
 *       - name: page
 *         in: query
 *         required: false
 *         description: 페이지 번호 (기본 1)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: size
 *         in: query
 *         required: false
 *         description: 페이지 크기 (기본 5, 최대 100)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 5
 *       - name: keyword
 *         in: query
 *         required: false
 *         description: 기업명 또는 카테고리 부분 검색
 *         schema:
 *           type: string
 *       - name: category
 *         in: query
 *         required: false
 *         description: 카테고리 정확히 일치
 *         schema:
 *           type: string
 *       - name: sortBy
 *         in: query
 *         required: false
 *         description: 정렬 기준
 *         schema:
 *           type: string
 *           enum:
 *             - funding
 *             - revenue
 *             - employees
 *             - createdAt
 *           default: funding
 *       - name: order
 *         in: query
 *         required: false
 *         description: 정렬 방향
 *         schema:
 *           type: string
 *           enum:
 *             - asc
 *             - desc
 *           default: desc
 */
// 1. 전체 기업 목록 조회
router.get("/", validate(GetCompanyListStruct, "query"), getCompanies);

/**
 * @openapi
 * /companies/comparison-status:
 *   get:
 *     tags:
 *       - Company
 *     summary: 전체 기업 비교 현황 조회
 *     responses:
 *       "200":
 *         description: 조회 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     list:
 *                       type: array
 *                       items:
 *                         $ref: "#/components/schemas/ComparisonStatusItem"
 *                     totalCount:
 *                       type: integer
 *                   required:
 *                     - list
 *                     - totalCount
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *             example:
 *               success: true
 *               message: 조회에 성공했습니다.
 *               data:
 *                 list:
 *                   - id: 1
 *                     name: 기업 A
 *                     category: 핀테크
 *                     description: 서비스 기업
 *                     logoUrl: null
 *                     myCompareCount: 4
 *                     compareCount: 8
 *                 totalCount: 1
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     parameters:
 *       - name: page
 *         in: query
 *         required: false
 *         description: 페이지 번호 (기본 1)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: size
 *         in: query
 *         required: false
 *         description: 페이지 크기 (기본 5, 최대 100)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 5
 *       - name: sortBy
 *         in: query
 *         required: false
 *         description: 정렬 기준
 *         schema:
 *           type: string
 *           enum:
 *             - compareCount
 *             - myCompareCount
 *           default: compareCount
 *       - name: order
 *         in: query
 *         required: false
 *         description: 정렬 방향
 *         schema:
 *           type: string
 *           enum:
 *             - asc
 *             - desc
 *           default: desc
 */
// 2. 전체 기업 비교 현황 조회
router.get(
  "/comparison-status",
  validate(GetComparisonStatusStruct, "query"),
  getComparisonStatus,
);

/**
 * @openapi
 * "/companies/{id}/rankings":
 *   get:
 *     tags:
 *       - Company
 *     summary: 내 기업 기준 주변 순위 조회
 *     responses:
 *       "200":
 *         description: 조회 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: "#/components/schemas/RankingsData"
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "404":
 *         $ref: "#/components/responses/404"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: 기업 ID
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - name: sortBy
 *         in: query
 *         required: false
 *         description: 순위 기준
 *         schema:
 *           type: string
 *           enum:
 *             - revenue
 *             - employees
 *           default: revenue
 *       - name: order
 *         in: query
 *         required: false
 *         description: 정렬 방향
 *         schema:
 *           type: string
 *           enum:
 *             - asc
 *             - desc
 *           default: desc
 */
// 3. 내 기업 기준 주변 순위 조회
router.get(
  "/:id/rankings",
  validate(IdParamsStruct, "params"),
  validate(GetCompanyRankingsStruct, "query"),
  getCompanyRankings,
);

/**
 * @openapi
 * "/companies/{companyId}/investments":
 *   get:
 *     tags:
 *       - Investment
 *     summary: 기업별 투자 내역 조회
 *     responses:
 *       "200":
 *         description: 조회 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     list:
 *                       type: array
 *                       items:
 *                         $ref: "#/components/schemas/InvestmentRecord"
 *                     totalCount:
 *                       type: integer
 *                   required:
 *                     - list
 *                     - totalCount
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *             example:
 *               success: true
 *               message: 조회에 성공했습니다.
 *               data:
 *                 list:
 *                   - id: 10
 *                     companyId: 1
 *                     investorName: 김투자
 *                     amount: "1000000"
 *                     comment: 성장 가능성이 기대됩니다.
 *                     createdAt: 2026-11-30T00:00:00Z
 *                     updatedAt: 2026-11-30T00:00:00Z
 *                 totalCount: 1
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "404":
 *         $ref: "#/components/responses/404"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     parameters:
 *       - name: companyId
 *         in: path
 *         required: true
 *         description: 기업 ID
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - name: page
 *         in: query
 *         required: false
 *         description: 페이지 번호 (기본 1)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: size
 *         in: query
 *         required: false
 *         description: 페이지 크기 (기본 5, 최대 100)
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 5
 *   post:
 *     tags:
 *       - Investment
 *     summary: 모의 투자 등록
 *     responses:
 *       "201":
 *         description: 투자 등록 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: "#/components/schemas/InvestmentRecord"
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "404":
 *         $ref: "#/components/responses/404"
 *       "429":
 *         $ref: "#/components/responses/429"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     parameters:
 *       - name: companyId
 *         in: path
 *         required: true
 *         description: 기업 ID
 *         schema:
 *           type: integer
 *           minimum: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/InvestmentCreateRequest"
 */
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

/**
 * @openapi
 * "/companies/{id}":
 *   get:
 *     tags:
 *       - Company
 *     summary: 기업 상세 조회
 *     responses:
 *       "200":
 *         description: 조회 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: "#/components/schemas/Company"
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "404":
 *         $ref: "#/components/responses/404"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: 기업 ID
 *         schema:
 *           type: integer
 *           minimum: 1
 */
// 6. 기업 상세 정보 조회
router.get("/:id", validate(IdParamsStruct, "params"), getCompanyDetail);

export default router;
