import { object } from "superstruct";

import { BoardPasswordStruct } from "../post/createPostStruct.js";
import { CommentContentStruct } from "./createCommentStruct.js";

// 1. 댓글 수정 요청 검증
export const UpdateCommentStruct = object({
  content: CommentContentStruct,
  password: BoardPasswordStruct,
});
