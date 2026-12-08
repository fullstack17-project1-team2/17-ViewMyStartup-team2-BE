import prisma from "../config/prisma.js";
import NotFoundException from "../exceptions/NotFoundException.js";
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

  // 1. 검색 조건 설정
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

  // 2. 정렬 조건 설정
  const orderBy = [{ [sortBy]: order }, { id: "asc" }];

  // 3. 전체 순위 계산용 데이터 및 기업 목록 조회
  const [allCompanies, list, totalCount] = await prisma.$transaction(
    [
      prisma.company.findMany({
        select: {
          id: true,
          [sortBy]: true,
        },
        orderBy,
      }),

      prisma.company.findMany({
        where,
        select: companyListSelect,
        orderBy,
        skip,
        take,
      }),

      prisma.company.count({ where }),
    ],
    {
      isolationLevel: "RepeatableRead",
    },
  );

  // 4. 전체 기업 기준 순위 계산
  const rankMap = new Map();
  let rank = 0;

  allCompanies.forEach((company, index) => {
    const currentValue = company[sortBy];
    const previousValue = allCompanies[index - 1]?.[sortBy];

    // Date 객체는 시간값으로 변환하여 비교
    const current =
      currentValue instanceof Date ? currentValue.getTime() : currentValue;

    const previous =
      previousValue instanceof Date ? previousValue.getTime() : previousValue;

    // 동일한 지표 값은 공동 순위 부여
    if (index === 0 || current !== previous) {
      rank = index + 1;
    }

    rankMap.set(company.id, rank);
  });

  // 5. 조회된 기업에 전체 순위 추가
  const rankedList = list.map((company) => ({
    ...company,
    rank: rankMap.get(company.id),
  }));

  // 6. 페이지네이션 응답 반환
  return getPaginationData(rankedList, totalCount);
}

// 기업 상세 정보 조회
export async function getCompanyDetail(id) {
  const company = await prisma.company.findUnique({
    where: { id },
    select: companyListSelect,
  });

  if (!company) {
    throw new NotFoundException("기업을 찾을 수 없습니다.");
  }

  return company;
}

// 나의 기업 비교 결과 - 기업 순위 확인하기
export async function getCompanyRankings(id, query) {
  const { sortBy, order } = query;

  // 전체 기업 조회 및 정렬
  const companies = await prisma.company.findMany({
    omit: {
      myCompareCount: true,
      compareCount: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: [{ [sortBy]: order }, { id: "asc" }],
  });

  let rank = 0;

  // 전체 기업 순위 부여
  const rankedCompanies = companies.map((company, index) => {
    if (index === 0) {
      rank = 1;
    } else if (company[sortBy] !== companies[index - 1][sortBy]) {
      rank = index + 1;
    }

    return { ...company, investmentRank: rank };
  });

  // 내 기업의 인덱스 찾기
  const myCompanyIndex = rankedCompanies.findIndex((company) => {
    return company.id === id;
  });

  // 존재하지 않는 기업 예외 처리
  if (myCompanyIndex === -1) {
    throw new NotFoundException("기업을 찾을 수 없습니다.");
  }

  // 주변 기업 조회 범위 계산하기
  let startIndex = myCompanyIndex - 2;
  let endIndex = myCompanyIndex + 3;

  if (startIndex < 0) {
    startIndex = 0;
    endIndex = 5;
  }
  if (endIndex > rankedCompanies.length) {
    startIndex = rankedCompanies.length - 5;
    endIndex = rankedCompanies.length;
  }

  // 전체 기업이 5개 미만일 경우
  if (rankedCompanies.length < 5) {
    startIndex = 0;
    endIndex = rankedCompanies.length;
  }

  const myCompany = rankedCompanies[myCompanyIndex];
  const higher = rankedCompanies.slice(startIndex, myCompanyIndex);
  const lower = rankedCompanies.slice(myCompanyIndex + 1, endIndex);

  return { myCompany, higher, lower };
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
