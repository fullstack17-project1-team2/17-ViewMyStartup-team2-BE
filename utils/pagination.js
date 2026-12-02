import BadRequestException from "../exceptions/BadRequestException.js";

// 1. 페이지네이션 기본 설정
export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 5;
export const MAX_PAGE_SIZE = 100;

// 2. Prisma 페이지네이션 계산
export function getPagination(page = DEFAULT_PAGE, size = DEFAULT_PAGE_SIZE) {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new BadRequestException("페이지 번호는 1 이상의 정수여야 합니다.");
  }

  if (!Number.isSafeInteger(size) || size < 1 || size > MAX_PAGE_SIZE) {
    throw new BadRequestException(
      "페이지 크기는 1 이상 100 이하의 정수여야 합니다.",
    );
  }

  const skip = (page - 1) * size;
  const take = size;

  if (!Number.isSafeInteger(skip) || skip > 2147483647) {
    throw new BadRequestException("페이지 조회 범위를 초과했습니다.");
  }

  return {
    skip,
    take,
  };
}

// 3. 페이지네이션 응답 데이터 생성
export function getPaginationData(list, totalCount) {
  return {
    list,
    totalCount,
  };
}
