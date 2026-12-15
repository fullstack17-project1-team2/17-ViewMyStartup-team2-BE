import prisma from "../config/prisma.js";
import bcrypt from "bcrypt";
import NotFoundException from "../exceptions/NotFoundException.js";
// import NotImplementedException from "../exceptions/NotImplementedException.js";
import ForbiddenException from "../exceptions/ForbiddenException.js";
import { getPagination, getPaginationData } from "../utils/pagination.js";

const investmentPublicSelect = {
  id: true,
  companyId: true,
  investorName: true,
  amount: true,
  comment: true,
  createdAt: true,
  updatedAt: true,
};

// 1. 기업별 모의 투자 내역 조회
export async function getCompanyInvestments(companyId, query = {}) {
  const { page = 1, size = 5 } = query;
  const { skip, take } = getPagination(page, size);

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    select: { id: true },
  });

  if (!company) {
    throw new NotFoundException("기업을 찾을 수 없습니다.");
  }

  const where = { companyId };

  const [list, totalCount, totalAmount] = await Promise.all([
    prisma.investment.findMany({
      where,
      select: investmentPublicSelect,
      orderBy: [{ amount: "desc" }, { id: "asc" }],
      skip,
      take,
    }),

    prisma.investment.count({ where }),

    prisma.investment.aggregate({
      where,
      _sum: {
        amount: true,
      },
    }),
  ]);

  return {
    ...getPaginationData(list, totalCount),
    totalVirtualInvestment: (totalAmount._sum.amount ?? 0n).toString(),
  };
}

// 2. 모의 투자 등록
export async function createInvestment(companyId, data) {
  const { investorName, amount, comment, password } = data;

  const company = await prisma.company.findUnique({
    where: { id: companyId },
  });

  if (!company) {
    throw new NotFoundException("기업을 찾을 수 없습니다");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    return await prisma.investment.create({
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
  } catch (error) {
    // 투자의 외래키는 기업 ID뿐입니다.
    if (error?.code === "P2003") {
      throw new NotFoundException("기업을 찾을 수 없습니다");
    }

    throw error;
  }
}

// 3. 모의 투자 코멘트 수정
export async function updateInvestment(investmentId, data) {
  const { comment, password } = data;

  const investment = await prisma.investment.findUnique({
    where: { id: investmentId },
    select: {
      id: true,
      passwordHash: true,
    },
  });

  if (!investment) {
    throw new NotFoundException("투자 내역을 찾을 수 없습니다.");
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    investment.passwordHash,
  );
  if (!isPasswordValid) {
    throw new ForbiddenException("비밀번호가 일치하지 않습니다.");
  }

  return prisma.investment.update({
    where: { id: investmentId },
    data: { comment },
    select: investmentPublicSelect,
  });
}

// 4. 모의 투자 기록 삭제
export async function deleteInvestment(investmentId, password) {
  const investment = await prisma.investment.findUnique({
    where: { id: investmentId },
    select: {
      id: true,
      passwordHash: true,
    },
  });

  if (!investment) {
    throw new NotFoundException("투자 내역을 찾을 수 없습니다.");
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    investment.passwordHash,
  );
  if (!isPasswordValid) {
    throw new ForbiddenException("비밀번호가 일치하지 않습니다.");
  }

  await prisma.investment.delete({
    where: { id: investmentId },
  });
}

// 5. 전체 기업 투자 현황 조회
export async function getInvestmentStatus(query) {
  const { page, size, sortBy, order } = query;
  const companies = await prisma.company.findMany({
    select: {
      id: true,
      name: true,
      category: true,
      description: true,
      funding: true,
      logoUrl: true,
      investments: {
        select: {
          amount: true,
        },
      },
    },
  });
  // 기업별 투자자 투자금액 합 구하기
  const companiesWithTotal = companies.map((company) => {
    const { investments, ...companyInfo } = company;

    const totalInvestment = investments.reduce((sum, investment) => {
      return sum + investment.amount;
    }, 0n);

    return { ...companyInfo, virtualInvestment: totalInvestment };
  });

  // 정렬
  companiesWithTotal.sort((a, b) => {
    if (a[sortBy] === b[sortBy]) {
      return a.id - b.id;
    }
    const comparison = a[sortBy] > b[sortBy] ? 1 : -1;

    return order === "asc" ? comparison : -comparison;
  });

  let rank = 0;
  // 기업 순위 계산
  const rankedCompanies = companiesWithTotal.map((company, index) => {
    if (index === 0) {
      rank = 1;
    } else if (company[sortBy] !== companiesWithTotal[index - 1][sortBy]) {
      rank = index + 1;
    }

    return { ...company, investmentRank: rank };
  });

  // 페이지네이션
  const startIndex = (page - 1) * size;
  const endIndex = startIndex + size;
  const paginatedCompanies = rankedCompanies.slice(startIndex, endIndex);

  return {
    list: paginatedCompanies,
    totalCount: rankedCompanies.length,
  };
}
