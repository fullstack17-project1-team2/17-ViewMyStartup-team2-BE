import { Router } from "express";

import { getNews } from "../controllers/newsController.js";
import validate from "../middlewares/validate.js";
import { GetNewsStruct } from "../structs/news/getNewsStruct.js";

const router = Router();

/**
 * @openapi
 * /news:
 *   get:
 *     tags:
 *       - News
 *     summary: 최신 스타트업 뉴스 조회
 *     description: 카테고리별 최신 뉴스 최대 3개를 조회합니다.
 *     parameters:
 *       - in: query
 *         name: category
 *         required: false
 *         description: 뉴스 검색 카테고리
 *         schema:
 *           type: string
 *           enum:
 *             - all
 *             - startup
 *             - venture
 *             - ai
 *             - fintech
 *             - edutech
 *           default: all
 *     responses:
 *       "200":
 *         description: 최신순 뉴스 최대 3개. 결과가 없으면 빈 배열.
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
 *                   $ref: "#/components/schemas/NewsData"
 *               required:
 *                 - success
 *                 - message
 *                 - data
 *             example:
 *               success: true
 *               message: 뉴스 조회에 성공했습니다.
 *               data:
 *                 list:
 *                   - title: 스타트업 관련 뉴스 제목
 *                     description: 뉴스 기사 요약 내용
 *                     link: https://example.com/news/1
 *                     originalLink: https://example.com/article/1
 *                     publishedAt: "2026-12-01T01:00:00Z"
 *                 isMock: false
 *       "400":
 *         $ref: "#/components/responses/400"
 *       "429":
 *         $ref: "#/components/responses/429"
 *       "500":
 *         $ref: "#/components/responses/500"
 *       "502":
 *         $ref: "#/components/responses/502"
 *       "504":
 *         $ref: "#/components/responses/504"
 */
// 1. 최신 스타트업 뉴스 조회
router.get(
  "/",
  validate(GetNewsStruct, "query"),
  getNews,
);

export default router;