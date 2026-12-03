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

router.get(
  "/result",
  validate(GetComparisonResultStruct, "query"),
  getComparisonResult,
);

export default router;
