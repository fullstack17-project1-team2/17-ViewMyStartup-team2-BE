import { object } from "superstruct";

import { BoardPasswordStruct } from "./createPostStruct.js";

// 1. 게시글 삭제 요청 검증
export const DeletePostStruct = object({
  password: BoardPasswordStruct,
});
