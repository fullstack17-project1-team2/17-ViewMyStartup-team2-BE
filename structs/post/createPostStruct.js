import { coerce, object, refine, size, string } from "superstruct";

import { PasswordStruct } from "../investment/createInvestmentStruct.js";

// 1. NUL 문자(\u0000) 확인
// PostgreSQL의 문자열 타입은 NUL 문자를 저장할 수 없다.
// DB까지 보내면 500 오류가 되므로, DB에 접근하기 전에 400으로 거절한다.
// 문자를 몰래 지우면 사용자가 보낸 값과 저장된 값이 달라지므로 지우지 않는다.
export const hasNoNul = (value) => !value.includes("\u0000");

// 2. 입력값 정규화(normalization)
// 길이를 검사하기 "전에" trim을 적용해야 공백만 입력한 값이 걸러진다.
const trimmedText = (maxLength) =>
  refine(
    coerce(size(string(), 1, maxLength), string(), (value) => value.trim()),
    "NoNulCharacter",
    hasNoNul,
  );

export const TitleStruct = trimmedText(50);
export const PostContentStruct = trimmedText(5000);
export const AuthorNameStruct = trimmedText(100);

// 3. 비밀번호 검증
// 비밀번호는 trim하지 않는다. 앞뒤 공백을 지우면 사용자가 정한 값이 바뀌기 때문이다.
// 투자 API의 검증(4~20자, 공백 문자 금지)에 NUL 문자 검사만 더한다.
export const BoardPasswordStruct = refine(
  PasswordStruct,
  "PasswordWithoutNul",
  hasNoNul,
);

// 4. 게시글 등록 요청 검증
export const CreatePostStruct = refine(
  object({
    title: TitleStruct,
    content: PostContentStruct,
    authorName: AuthorNameStruct,
    password: BoardPasswordStruct,
    passwordConfirm: BoardPasswordStruct,
  }),

  "PasswordConfirmation",

  (value) => value.password === value.passwordConfirm,
);
