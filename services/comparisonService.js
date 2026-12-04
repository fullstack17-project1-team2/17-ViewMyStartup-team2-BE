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

// 나의 기업 비교 결과 - 비교 결과 확인하기
export async function getComparisonResult({
  myCompanyId,
  targetCompanyIds,
  sortBy,
  order,
}) {
  const companyIds = [myCompanyId, ...targetCompanyIds];

  const companies = await prisma.company.findMany({
    where: {
      id: {
        in: companyIds,
      },
    },
    omit: {
      myCompareCount: true,
      compareCount: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: [{ [sortBy]: order }, { id: "asc" }],
  });

  if (companyIds.length !== companies.length) {
    throw new NotFoundException("기업을 찾을 수 없습니다.");
  }

  const myCompany = companies.find((company) => company.id === myCompanyId);

  const targets = companies.filter((company) => company.id !== myCompanyId);

  return { myCompany, targets };
}

