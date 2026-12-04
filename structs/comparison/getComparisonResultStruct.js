import {
  object,
  array,
  coerce,
  string,
  refine,
  defaulted,
  enums,
  create,
} from "superstruct";
import { PathIdStruct } from "../common/idStruct.js";
import { TargetIdsStruct } from "./createComparisonStruct.js";

// 쿼리 파라미터로 전달받은 비교 기업 ID 변환
const QueryTargetIdsStruct = coerce(
  TargetIdsStruct,
  array(string()),
  (values) => values.map((value) => create(value, PathIdStruct)),
);

// 비교 기업이 1개일 경우에도 배열로 변환
const QueryTargetIdsArrayStruct = coerce(
  QueryTargetIdsStruct,
  string(),
  (value) => [value],
);

// 기업 비교 결과 조회 유효성 검사
export const GetComparisonResultStruct = refine(
  object({
    myCompanyId: PathIdStruct,
    targetCompanyIds: QueryTargetIdsArrayStruct,
    sortBy: defaulted(enums(["funding", "revenue", "employees"]), "funding"),
    order: defaulted(enums(["asc", "desc"]), "desc"),
  }),
  "ExcludeMyCompany",
  (value) => !value.targetCompanyIds.includes(value.myCompanyId),
);
