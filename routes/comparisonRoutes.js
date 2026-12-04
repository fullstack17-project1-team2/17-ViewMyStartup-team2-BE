import { Router } from "express";

import validate from "../middlewares/validate.js";

import { CreateComparisonStruct } from "../structs/comparison/createComparisonStruct.js";

import { createComparison, getComparisonResult } from "../controllers/comparisonController.js";
import { GetComparisonResultStruct } from "../structs/comparison/getComparisonResultStruct.js";

const router = Router();

/**
 * @openapi
 * /comparisons:
 *   post:
 *     tags:
 *       - Comparison
 *     summary: 비교 기업 선택 횟수 누적 및 ID 반환
 *     responses:
 *       "200":
 *         description: 비교 성공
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
 *                   $ref: "#/components/schemas/ComparisonSelectionData"
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *             example:
 *               success: true
 *               message: 기업 비교에 성공했습니다.
 *               data:
 *                 myCompanyId: 1
 *                 targetCompanyIds:
 *                   - 2
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "404":
 *         $ref: "#/components/responses/404"
 *       "429":
 *         $ref: "#/components/responses/429"
 *       "500":
 *         $ref: "#/components/responses/500"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/ComparisonRequest"
 */

// 1. 기업 비교 확정 및 결과 반환
router.post("/", validate(CreateComparisonStruct, "body"), createComparison);

/**
 * @openapi
 * /comparisons/result:
 *   get:
 *     tags:
 *       - Comparison
 *     summary: 기업 비교 결과 조회
 *     description: 내 기업과 선택한 비교 기업을 조회합니다. 조회 시 비교 횟수는 증가하지 않습니다.
 *     responses:
 *       "200":
 *         description: 비교 결과 조회 성공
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
 *                   $ref: "#/components/schemas/ComparisonResultData"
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
 *       - name: myCompanyId
 *         in: query
 *         required: true
 *         description: 내 기업 ID
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 2147483647
 *       - name: targetCompanyIds
 *         in: query
 *         required: true
 *         description: 비교 기업 ID 목록입니다. 내 기업 ID는 제외하고, 여러 개를 보낼 때는 targetCompanyIds=2&targetCompanyIds=3처럼 키를 반복합니다.
 *         style: form
 *         explode: true
 *         schema:
 *           type: array
 *           minItems: 1
 *           maxItems: 5
 *           uniqueItems: true
 *           items:
 *             type: integer
 *             minimum: 1
 *             maximum: 2147483647
 *       - name: sortBy
 *         in: query
 *         required: false
 *         description: 비교 기업 정렬 기준
 *         schema:
 *           type: string
 *           enum:
 *             - funding
 *             - revenue
 *             - employees
 *           default: funding
 *       - name: order
 *         in: query
 *         required: false
 *         description: 비교 기업 정렬 방향
 *         schema:
 *           type: string
 *           enum:
 *             - asc
 *             - desc
 *           default: desc
 */
router.get(
  "/result",
  validate(GetComparisonResultStruct, "query"),
  getComparisonResult,
);

export default router;
