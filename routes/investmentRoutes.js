import { Router } from "express";

import validate from "../middlewares/validate.js";

import { InvestmentIdParamsStruct } from "../structs/common/idStruct.js";

import { GetInvestmentStatusStruct } from "../structs/investment/getInvestmentStatusStruct.js";

import { UpdateInvestmentStruct } from "../structs/investment/updateInvestmentStruct.js";

import { DeleteInvestmentStruct } from "../structs/investment/deleteInvestmentStruct.js";

import {
  getInvestmentStatus,
  updateInvestment,
  deleteInvestment,
} from "../controllers/investmentController.js";

const router = Router();

/**
 * @openapi
 * /investments:
 *   get:
 *     tags:
 *       - Investment
 *     summary: 전체 기업 투자 현황·순위 조회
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
 *                         $ref: "#/components/schemas/InvestmentStatusItem"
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
 *                     logoUrl: null
 *                     funding: "150000000000"
 *                     virtualInvestment: "1000000"
 *                     investmentRank: 1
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
 *         description: 정렬 및 순위 기준
 *         schema:
 *           type: string
 *           enum:
 *             - virtualInvestment
 *             - funding
 *           default: virtualInvestment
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
// 1. 전체 기업 투자 현황 조회
router.get(
  "/",
  validate(GetInvestmentStatusStruct, "query"),
  getInvestmentStatus,
);

/**
 * @openapi
 * "/investments/{investmentId}":
 *   patch:
 *     tags:
 *       - Investment
 *     summary: 투자 코멘트 수정
 *     responses:
 *       "200":
 *         description: 수정 성공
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
 *       "403":
 *         $ref: "#/components/responses/403"
 *       "404":
 *         $ref: "#/components/responses/404"
 *       "429":
 *         $ref: "#/components/responses/429"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     parameters:
 *       - name: investmentId
 *         in: path
 *         required: true
 *         description: 투자 기록 ID
 *         schema:
 *           type: integer
 *           minimum: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/InvestmentUpdateRequest"
 *   delete:
 *     tags:
 *       - Investment
 *     summary: 투자 내역 삭제 (hard delete)
 *     responses:
 *       "200":
 *         description: 삭제 성공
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
 *                   nullable: true
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *             example:
 *               success: true
 *               message: 투자 삭제에 성공했습니다.
 *               data: null
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "403":
 *         $ref: "#/components/responses/403"
 *       "404":
 *         $ref: "#/components/responses/404"
 *       "429":
 *         $ref: "#/components/responses/429"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     parameters:
 *       - name: investmentId
 *         in: path
 *         required: true
 *         description: 투자 기록 ID
 *         schema:
 *           type: integer
 *           minimum: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/InvestmentDeleteRequest"
 */
// 2. 모의 투자 코멘트 수정
router.patch(
  "/:investmentId",
  validate(InvestmentIdParamsStruct, "params"),
  validate(UpdateInvestmentStruct, "body"),
  updateInvestment,
);

// 3. 모의 투자 기록 삭제
router.delete(
  "/:investmentId",
  validate(InvestmentIdParamsStruct, "params"),
  validate(DeleteInvestmentStruct, "body"),
  deleteInvestment,
);

export default router;
