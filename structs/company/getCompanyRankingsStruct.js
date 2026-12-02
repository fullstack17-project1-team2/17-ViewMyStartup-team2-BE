import { object, enums, defaulted } from "superstruct";

// 1. 내 기업 기준 주변 순위 조회 검증
export const GetCompanyRankingsStruct = object({
  sortBy: defaulted(enums(["revenue", "employees"]), "revenue"),

  order: defaulted(enums(["asc", "desc"]), "desc"),
});
