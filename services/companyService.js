import prisma from "../config/prisma.js";
import NotImplementedException from "../exceptions/NotImplementedException.js";
import { getPagination, getPaginationData } from "../utils/pagination.js";

const companyListSelect = {
  id: true,
  name: true,
  category: true,
  description: true,
  funding: true,
  revenue: true,
  employees: true,
  logoUrl: true,
  myCompareCount: true,
  compareCount: true,
  createdAt: true,
  updatedAt: true,
};

const comparisonStatusSelect = {
  id: true,
  name: true,
  category: true,
  description: true,
  logoUrl: true,
  myCompareCount: true,
  compareCount: true,
};

// 기업 선택 화면에서 사용할 전체 기업 목록
export async function getCompanies(query) {
  const { page, size, keyword, category, sortBy, order } = query;
  const { skip, take } = getPagination(page, size);
  const where = {
    ...(category ? { category } : {}),
    ...(keyword?.trim()
      ? {
          OR: [
            { name: { contains: keyword.trim(), mode: "insensitive" } },
            { category: { contains: keyword.trim(), mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [list, totalCount] = await Promise.all([
    prisma.company.findMany({
      where,
      select: companyListSelect,
      orderBy: [{ [sortBy]: order }, { id: "asc" }],
      skip,
      take,
    }),
    prisma.company.count({ where }),
  ]);

  return getPaginationData(list, totalCount);
}

// 기업 상세 정보 조회
export async function getCompanyDetail() {
  throw new NotImplementedException();
}

// 내 기업 기준 주변 순위 조회
export async function getCompanyRankings() {
  throw new NotImplementedException();
}

// 전체 기업 비교 현황 조회
export async function getComparisonStatus(query) {
  const { page, size, sortBy, order } = query;
  const { skip, take } = getPagination(page, size);

  const [list, totalCount] = await Promise.all([
    prisma.company.findMany({
      select: comparisonStatusSelect,
      orderBy: [{ [sortBy]: order }, { id: "asc" }],
      skip,
      take,
    }),
    prisma.company.count(),
  ]);

  return getPaginationData(list, totalCount);
}
