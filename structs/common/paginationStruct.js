import {
  integer,
  min,
  max,
  string,
  coerce,
  defaulted,
  object,
} from "superstruct";

// 1. 문자열을 정수로 변환
export const IntegerQueryStruct = coerce(integer(), string(), (value) => {
  return /^\d+$/.test(value) ? Number(value) : NaN;
});

// 2. 공통 페이지네이션 검증
export const PaginationStruct = object({
  page: defaulted(max(min(IntegerQueryStruct, 1), Number.MAX_SAFE_INTEGER), 1),

  size: defaulted(max(min(IntegerQueryStruct, 1), 100), 5),
});
