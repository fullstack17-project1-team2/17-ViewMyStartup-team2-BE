import {
  assign,
  object,
  string,
  optional,
  enums,
  defaulted,
} from "superstruct";

import { PaginationStruct } from "../common/paginationStruct.js";

// 1. 전체 기업 목록 조회 검증
export const GetCompanyListStruct = assign(
  PaginationStruct,

  object({
    keyword: optional(string()),

    category: optional(string()),

    sortBy: defaulted(
      enums(["funding", "revenue", "employees", "createdAt"]),
      "funding",
    ),

    order: defaulted(enums(["asc", "desc"]), "desc"),
  }),
);
