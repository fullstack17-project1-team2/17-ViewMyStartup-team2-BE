import prisma from "../config/prisma.js";
import bcrypt from "bcrypt";
import NotFoundException from "../exceptions/NotFoundException.js";
// import NotImplementedException from "../exceptions/NotImplementedException.js";

// // 1. 기업별 모의 투자 내역 조회
// export async function getCompanyInvestments(companyId, query) {
//   throw new NotImplementedException();
// }

// 2. 모의 투자 등록
export async function createInvestment(companyId, data) {
  const { investorName, amount, comment, password } = data;

  const company = await prisma.company.findUnique({
    where: { id: companyId },
  });

  console.log("기업 조회 결과:", company);

  if (!company) {
    console.log("기업 없음 - 예외 발생 직전");
    throw new NotFoundException("기업을 찾을 수 없습니다");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const investor = await prisma.investment.create({
    data: {
      companyId,
      investorName,
      amount,
      comment,
      passwordHash,
    },
    omit: {
      passwordHash: true,
    },
  });

  return investor;
}

// // 3. 모의 투자 코멘트 수정
// export async function updateInvestment(investmentId, data) {
//   throw new NotImplementedException();
// }

// // 4. 모의 투자 기록 삭제
// export async function deleteInvestment(investmentId, password) {
//   throw new NotImplementedException();
// }

// // 5. 전체 기업 투자 현황 조회
// export async function getInvestmentStatus(query) {
//   throw new NotImplementedException();
// }
