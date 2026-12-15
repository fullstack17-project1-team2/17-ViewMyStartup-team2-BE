import { object } from "superstruct";

import { BoardPasswordStruct } from "../post/createPostStruct.js";

// 1. 댓글 삭제 요청 검증
export const DeleteCommentStruct = object({
  password: BoardPasswordStruct,
});
