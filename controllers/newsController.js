import * as newsService from "../services/newsService.js";

import { successResponse } from "../utils/response.js";

// 1. 최신 스타트업 뉴스 조회
// GET /news
export async function getNews(req, res) {
  const result = await newsService.getNews();

  return successResponse(res, result, "뉴스 조회에 성공했습니다.");
}
