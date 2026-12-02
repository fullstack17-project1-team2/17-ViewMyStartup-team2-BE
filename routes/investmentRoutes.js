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

// 1. 전체 기업 투자 현황 조회
router.get(
  "/",
  validate(GetInvestmentStatusStruct, "query"),
  getInvestmentStatus,
);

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
