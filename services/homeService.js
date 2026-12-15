import prisma from "../config/prisma.js";

// 1. 랜딩페이지 통계 및 주요 기업 조회
export async function getHomeSummary() {
  // 2. 데이터베이스 집계 및 TOP 3 조회
  const [companyStats, investmentStats, topCompanies] =
    await prisma.$transaction(
      [
        prisma.company.aggregate({
          _count: {
            id: true,
          },
          _sum: {
            myCompareCount: true,
          },
        }),

        prisma.investment.aggregate({
          _sum: {
            amount: true,
          },
        }),

        prisma.company.findMany({
          take: 3,
          orderBy: [
            { funding: "desc" },
            { id: "asc" },
          ],
          select: {
            id: true,
            name: true,
            category: true,
            logoUrl: true,
            funding: true,
          },
        }),
      ],
      {
        isolationLevel: "RepeatableRead",
      },
    );

  // 3. 기업 순위 추가 (동일 금액은 공동 순위)
  let rank = 0;

  const topStartups = topCompanies.map((company, index) => {
    if (
      index === 0 ||
      company.funding !== topCompanies[index - 1].funding
    ) {
      rank = index + 1;
    }

    return {
      ...company,
      rank,
    };
  });

  // 4. 최종 응답 데이터 반환
  return {
    statistics: {
      companyCount: companyStats._count.id,
      totalVirtualInvestment: investmentStats._sum.amount ?? 0n,
      totalComparisonCount: companyStats._sum.myCompareCount ?? 0,
    },
    topStartups,
  };
}