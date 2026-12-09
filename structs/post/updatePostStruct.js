import { object, optional, refine } from "superstruct";

import {
  TitleStruct,
  PostContentStruct,
  BoardPasswordStruct,
} from "./createPostStruct.js";

// 1. 게시글 수정 요청 검증 (title, content 중 최소 하나 필요)
export const UpdatePostStruct = refine(
  object({
    title: optional(TitleStruct),
    content: optional(PostContentStruct),
    password: BoardPasswordStruct,
  }),

  "AtLeastOneField",

  (value) => value.title !== undefined || value.content !== undefined,
);
