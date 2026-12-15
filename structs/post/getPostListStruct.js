import {
  assign,
  object,
  string,
  optional,
  enums,
  defaulted,
  refine,
} from "superstruct";

import { PaginationStruct } from "../common/paginationStruct.js";
import { hasNoNul } from "./createPostStruct.js";

// 1. 게시글 목록 조회 검증
export const GetPostListStruct = assign(
  PaginationStruct,

  object({
    keyword: optional(refine(string(), "NoNulCharacter", hasNoNul)),

    sortBy: defaulted(
      enums(["createdAt", "viewCount", "commentCount"]),
      "createdAt",
    ),

    order: defaulted(enums(["asc", "desc"]), "desc"),
  }),
);
