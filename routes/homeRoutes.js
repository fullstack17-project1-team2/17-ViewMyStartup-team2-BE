
import { Router } from "express";
import { getHomeSummary } from "../controllers/homeController.js";

const router = Router();

/**
 * @openapi
 * /home/summary:
 *   get:
 *     tags:
 *       - Home
 *     summary: 랜딩페이지 통계 및 주요 스타트업 조회
 *     description: 전체 등록 기업 수, 누적 모의 투자 금액, 전체 기업 비교 횟수 및 실제 투자 유치 금액 기준 TOP 3 기업을 조회합니다.
 *     responses:
 *       "200":
 *         description: 랜딩페이지 데이터 조회 성공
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
 *                   $ref: "#/components/schemas/HomeSummaryData"
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *             example:
 *               success: true
 *               message: 랜딩페이지 데이터 조회에 성공했습니다.
 *               data:
 *                 statistics:
 *                   companyCount: 33
 *                   totalVirtualInvestment: "175000000000"
 *                   totalComparisonCount: 1
 *                 topStartups:
 *                   - id: 11
 *                     name: 무브링크
 *                     category: 모빌리티
 *                     logoUrl: /images/companies/move-link.png
 *                     funding: "25000000000"
 *                     rank: 1
 *                   - id: 3
 *                     name: 핀브릿지
 *                     category: 핀테크
 *                     logoUrl: /images/companies/fin-bridge.png
 *                     funding: "22000000000"
 *                     rank: 2
 *                   - id: 17
 *                     name: 그린퓨처
 *                     category: 친환경
 *                     logoUrl: /images/companies/green-future.png
 *                     funding: "19500000000"
 *                     rank: 3
 *       "500":
 *         $ref: "#/components/responses/500"
 */

// 1. 랜딩페이지 통합 데이터 조회
router.get("/summary", getHomeSummary);

export default router;
