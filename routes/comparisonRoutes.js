import { Router } from "express";

import validate from "../middlewares/validate.js";

import { CreateComparisonStruct } from "../structs/comparison/createComparisonStruct.js";

import { createComparison } from "../controllers/comparisonController.js";

const router = Router();

// 1. 기업 비교 확정 및 결과 반환
router.post("/", validate(CreateComparisonStruct, "body"), createComparison);

export default router;
