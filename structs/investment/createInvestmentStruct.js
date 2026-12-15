import { object, string, size, bigint, coerce, refine } from "superstruct";

// 1. 투자자명 검증
export const InvestorNameStruct = coerce(
  size(string(), 1, 100),
  string(),
  (value) => value.trim(),
);

// 2. 코멘트 검증
export const CommentStruct = coerce(
  size(string(), 1, 1000),
  string(),
  (value) => value.trim(),
);

// 3. 투자 금액 검증
export const AmountStruct = coerce(
  refine(
    bigint(),
    "PositiveInvestmentAmount",
    (value) => value >= 1000n && value <= 9223372036854775807n,
  ),

  string(),

  (value) => {
    return /^\d{1,19}$/.test(value) ? BigInt(value) : value;
  },
);

// 4. 비밀번호 검증
export const PasswordStruct = refine(
  size(string(), 4, 20),
  "PasswordWithoutWhitespace",
  (value) => !/[\s\u0085]/.test(value),
);

// 5. 모의 투자 등록 요청 검증
export const CreateInvestmentStruct = refine(
  object({
    investorName: InvestorNameStruct,
    amount: AmountStruct,
    comment: CommentStruct,
    password: PasswordStruct,
    passwordConfirm: PasswordStruct,
  }),

  "PasswordConfirmation",

  (value) => value.password === value.passwordConfirm,
);
