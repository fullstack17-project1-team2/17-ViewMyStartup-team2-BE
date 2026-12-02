import { Router } from "express";

import validate from "../middlewares/validate.js";

import { CreateComparisonStruct } from "../structs/comparison/createComparisonStruct.js";

import { createComparison } from "../controllers/comparisonController.js";

const router = Router();

/**
 * @openapi
 * /comparisons:
 *   post:
 *     tags:
 *       - Comparison
 *     summary: 기업 비교 확정 및 결과 반환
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
 *                   $ref: "#/components/schemas/ComparisonResultData"
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *             example:
 *               success: true
 *               message: 기업 비교에 성공했습니다.
 *               data:
 *                 myCompany:
 *                   id: 1
 *                   name: 기업 A
 *                   category: 핀테크
 *                   description: 금융 서비스 기업
 *                   logoUrl: null
 *                   funding: "150000000000"
 *                   revenue: "85000000000"
 *                   employees: 500
 *                   myCompareCount: 4
 *                   compareCount: 8
 *                   investmentRank: 1
 *                 targets:
 *                   - id: 2
 *                     name: 기업 B
 *                     category: 에듀테크
 *                     description: 온라인 학습 기업
 *                     logoUrl: null
 *                     funding: "90000000000"
 *                     revenue: "42000000000"
 *                     employees: 320
 *                     myCompareCount: 0
 *                     compareCount: 1
 *                     investmentRank: 2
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

export default router;
