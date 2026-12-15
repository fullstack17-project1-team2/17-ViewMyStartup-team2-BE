import { integer, min, max, string, coerce, object } from "superstruct";

// 1. 공통 ID 검증
export const IdStruct = max(min(integer(), 1), 2147483647);

// 2. URL 경로의 ID 변환 및 검증
export const PathIdStruct = coerce(IdStruct, string(), (value) => {
  return /^\d+$/.test(value) ? Number(value) : NaN;
});

// 3. 기업 상세 및 순위 조회 ID 검증
export const IdParamsStruct = object({
  id: PathIdStruct,
});

// 4. 투자 대상 기업 ID 검증
export const CompanyIdParamsStruct = object({
  companyId: PathIdStruct,
});

// 5. 투자 기록 ID 검증
export const InvestmentIdParamsStruct = object({
  investmentId: PathIdStruct,
});

// 6. 게시글 ID 검증
export const PostIdParamsStruct = object({
  postId: PathIdStruct,
});

// 7. 댓글 ID 검증
export const CommentIdParamsStruct = object({
  commentId: PathIdStruct,
});
