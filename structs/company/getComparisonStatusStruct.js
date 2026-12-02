import { assign, object, enums, defaulted } from "superstruct";

import { PaginationStruct } from "../common/paginationStruct.js";

// 1. 전체 기업 비교 현황 조회 검증
export const GetComparisonStatusStruct = assign(
  PaginationStruct,

  object({
    sortBy: defaulted(
      enums(["compareCount", "myCompareCount"]),
      "compareCount",
    ),

    order: defaulted(enums(["asc", "desc"]), "desc"),
  }),
);
