import { assign, object, enums, defaulted } from "superstruct";

import { PaginationStruct } from "../common/paginationStruct.js";

// 1. 전체 기업 투자 현황 조회 검증
export const GetInvestmentStatusStruct = assign(
  PaginationStruct,

  object({
    sortBy: defaulted(
      enums(["virtualInvestment", "funding"]),
      "virtualInvestment",
    ),

    order: defaulted(enums(["asc", "desc"]), "desc"),
  }),
);
