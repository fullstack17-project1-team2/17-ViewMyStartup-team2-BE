import prisma from "../config/prisma.js";
import NotFoundException from "../exceptions/NotFoundException.js";

// 비교 확정은 기업 존재 확인과 선택 횟수 누적을 원자적으로 처리합니다.
export async function createComparison({ myCompanyId, targetCompanyIds }) {
  return prisma.$transaction(async (tx) => {
    const companyIds = [myCompanyId, ...targetCompanyIds];
    const existingCompanies = await tx.company.findMany({
      where: { id: { in: companyIds } },
      select: { id: true },
    });

    if (existingCompanies.length !== companyIds.length) {
      throw new NotFoundException("비교 대상 기업을 찾을 수 없습니다.");
    }

    await tx.company.update({
      where: { id: myCompanyId },
      data: { myCompareCount: { increment: 1 } },
    });

    for (const targetCompanyId of targetCompanyIds) {
      await tx.company.update({
        where: { id: targetCompanyId },
        data: { compareCount: { increment: 1 } },
      });
    }

    return { myCompanyId, targetCompanyIds };
  });
}
