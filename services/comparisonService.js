import prisma from "../config/prisma.js";
import NotFoundException from "../exceptions/NotFoundException.js";

const comparisonCompanySelect = {
  id: true,
  name: true,
  category: true,
  description: true,
  logoUrl: true,
  funding: true,
  revenue: true,
  employees: true,
  myCompareCount: true,
  compareCount: true,
};

function addInvestmentRanks(companies, allCompanies) {
  const orderedFunding = [...allCompanies].sort((left, right) => {
    if (left.funding === right.funding) return 0;
    return left.funding > right.funding ? -1 : 1;
  });
  const rankByFunding = new Map();

  orderedFunding.forEach((company, index) => {
    const fundingKey = company.funding.toString();
    if (!rankByFunding.has(fundingKey)) rankByFunding.set(fundingKey, index + 1);
  });

  return companies.map((company) => ({
    ...company,
    // RANK 방식: 같은 funding은 공동 순위이고 다음 순위는 건너뜁니다.
    investmentRank: rankByFunding.get(company.funding.toString()),
  }));
}

// 비교 확정은 카운트 증가와 결과 조회가 모두 성공해야 완료됩니다.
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

    const [selectedCompanies, allCompanies] = await Promise.all([
      tx.company.findMany({
        where: { id: { in: companyIds } },
        select: comparisonCompanySelect,
      }),
      tx.company.findMany({ select: { id: true, funding: true } }),
    ]);

    const rankedCompanies = addInvestmentRanks(selectedCompanies, allCompanies);
    const companiesById = new Map(
      rankedCompanies.map((company) => [company.id, company]),
    );

    return {
      myCompany: companiesById.get(myCompanyId),
      targets: targetCompanyIds.map((id) => companiesById.get(id)),
    };
  });
}
