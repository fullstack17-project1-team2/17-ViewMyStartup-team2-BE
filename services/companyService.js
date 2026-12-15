import prisma from "../config/prisma.js";
import { Prisma } from "../generated/prisma/client.ts";
import BadRequestException from "../exceptions/BadRequestException.js";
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

// 주변 순위 정렬 조건 (허용된 4가지 조합만 SQL 조각으로 미리 정의)
// Map을 사용하여 __proto__ 등 상속 프로퍼티가 정렬 조건으로 선택되지 않도록 한다.
const rankingOrderSql = new Map([
  ["revenue:asc", Prisma.sql`revenue ASC`],
  ["revenue:desc", Prisma.sql`revenue DESC`],
  ["employees:asc", Prisma.sql`employees ASC`],
  ["employees:desc", Prisma.sql`employees DESC`],
]);

// 나의 기업 비교 결과 - 기업 순위 확인하기
export async function getCompanyRankings(id, query) {
  const { sortBy, order } = query;

  // 허용된 정렬 조건만 선택 (사용자 입력을 SQL 문자열에 직접 넣지 않음)
  const orderSql = rankingOrderSql.get(`${sortBy}:${order}`);

  if (!orderSql) {
    throw new BadRequestException("요청 데이터가 올바르지 않습니다.");
  }

  // PostgreSQL에서 전체 기업 순위 계산 후 주변 기업 최대 5개만 조회
  // - RANK(): 경쟁 순위 (정렬 기준값만 사용)
  // - ROW_NUMBER(): 정렬된 위치 (정렬 기준값 + id ASC)
  // - 시작 위치: GREATEST(1, LEAST(내 위치 - 2, 전체 수 - 4))
  const rows = await prisma.$queryRaw`
    WITH ranked_companies AS (
      SELECT
        id,
        RANK() OVER (ORDER BY ${orderSql}) AS investment_rank,
        ROW_NUMBER() OVER (ORDER BY ${orderSql}, id ASC) AS row_num,
        COUNT(*) OVER () AS total_count
      FROM public.companies
    ),
    target_company AS (
      SELECT
        row_num,
        total_count
      FROM ranked_companies
      WHERE id = ${id}
    ),
    window_bounds AS (
      SELECT
        GREATEST(1, LEAST(row_num - 2, total_count - 4)) AS start_row
      FROM target_company
    ),
    nearby_companies AS (
      SELECT
        r.id,
        r.investment_rank,
        r.row_num
      FROM ranked_companies r
      CROSS JOIN window_bounds w
      WHERE r.row_num BETWEEN w.start_row AND w.start_row + 4
    )
    SELECT
      c.id,
      c.name,
      c.category,
      c.description,
      c.funding,
      c.revenue,
      c.employees,
      c.logo_url AS "logoUrl",
      n.investment_rank AS "investmentRank",
      n.row_num
    FROM nearby_companies n
    JOIN public.companies c
      ON c.id = n.id
    ORDER BY n.row_num ASC
  `;

  // 내 기업의 인덱스 찾기
  const myCompanyIndex = rows.findIndex((row) => {
    return row.id === id;
  });

  // 존재하지 않는 기업 예외 처리
  if (myCompanyIndex === -1) {
    throw new NotFoundException("기업을 찾을 수 없습니다.");
  }

  // 기존 응답 형식으로 변환 (row_num 제외, 순위는 number로 변환, 금액은 BigInt 유지)
  const rankedCompanies = rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    funding: row.funding,
    revenue: row.revenue,
    employees: row.employees,
    logoUrl: row.logoUrl,
    investmentRank: Number(row.investmentRank),
  }));

  const myCompany = rankedCompanies[myCompanyIndex];
  const higher = rankedCompanies.slice(0, myCompanyIndex);
  const lower = rankedCompanies.slice(myCompanyIndex + 1);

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
