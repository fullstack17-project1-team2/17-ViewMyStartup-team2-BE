import { object } from "superstruct";

import { CommentStruct, PasswordStruct } from "./createInvestmentStruct.js";

// 1. 모의 투자 코멘트 수정 요청 검증
export const UpdateInvestmentStruct = object({
  comment: CommentStruct,
  password: PasswordStruct,
});
