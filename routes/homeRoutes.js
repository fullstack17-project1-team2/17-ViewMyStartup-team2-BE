import { Router } from "express";
import { getHomeSummary } from "../controllers/homeController.js";

const router = Router();

// 1. 랜딩페이지 통합 데이터 조회
router.get("/summary", getHomeSummary);

export default router;