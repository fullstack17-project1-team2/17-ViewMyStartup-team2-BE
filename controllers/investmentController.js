import * as investmentService from "../services/investmentService.js";
import NotImplementedException from "../exceptions/NotImplementedException.js";

import { successResponse, createdResponse } from "../utils/response.js";

// // 1. 특정 기업의 모의 투자 내역 조회
// // GET /companies/:companyId/investments
// export async function getCompanyInvestments(req, res) {
//   const { companyId } = req.validated.params;
//   const query = req.validated.query;

//   const result = await investmentService.getCompanyInvestments(
//     companyId,
//     query,
//   );

//   return successResponse(res, result, "투자 내역 조회에 성공했습니다.");
// }

// 2. 모의 투자 등록
// POST /companies/:companyId/investments
export async function createInvestment(req, res) {
  const { companyId } = req.validated.params;
  const data = req.validated.body;

  const result = await investmentService.createInvestment(companyId, data);

  return createdResponse(res, result, "투자 등록에 성공했습니다.");
}

// // 3. 모의 투자 코멘트 수정
// // PATCH /investments/:investmentId
// export async function updateInvestment(req, res) {
//   const { investmentId } = req.validated.params;
//   const data = req.validated.body;

//   const result = await investmentService.updateInvestment(investmentId, data);

//   return successResponse(res, result, "투자 수정에 성공했습니다.");
// }

// // 4. 모의 투자 기록 삭제
// // DELETE /investments/:investmentId
// export async function deleteInvestment(req, res) {
//   const { investmentId } = req.validated.params;
//   const { password } = req.validated.body;

//   await investmentService.deleteInvestment(investmentId, password);

//   return successResponse(res, null, "투자 삭제에 성공했습니다.");
// }

// // 5. 전체 기업 투자 현황 조회
// // GET /investments
// export async function getInvestmentStatus(req, res) {
//   const query = req.validated.query;

//   const result = await investmentService.getInvestmentStatus(query);

//   return successResponse(res, result, "투자 현황 조회에 성공했습니다.");
// }

// 서버가 안열려서 임의로 만들어둔 api 요청 함수들입니다. - 박수진
export async function getCompanyInvestments(req, res) {
  throw new NotImplementedException();
}

export async function getInvestmentStatus(req, res) {
  throw new NotImplementedException();
}

export async function updateInvestment(req, res) {
  throw new NotImplementedException();
}

export async function deleteInvestment(req, res) {
  throw new NotImplementedException();
}
