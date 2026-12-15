import { coerce, object, refine, size, string } from "superstruct";

import {
  AuthorNameStruct,
  BoardPasswordStruct,
  hasNoNul,
} from "../post/createPostStruct.js";

// 1. 댓글 본문 검증 (trim 후 1~500자, NUL 문자 금지)
export const CommentContentStruct = refine(
  coerce(size(string(), 1, 500), string(), (value) => value.trim()),
  "NoNulCharacter",
  hasNoNul,
);

// 2. 댓글 등록 요청 검증
export const CreateCommentStruct = refine(
  object({
    content: CommentContentStruct,
    authorName: AuthorNameStruct,
    password: BoardPasswordStruct,
    passwordConfirm: BoardPasswordStruct,
  }),

  "PasswordConfirmation",

  (value) => value.password === value.passwordConfirm,
);
