import { Router } from "express";

import { getNews } from "../controllers/newsController.js";

const router = Router();

// 1. 최신 스타트업 뉴스 조회
router.get("/", getNews);

export default router;
