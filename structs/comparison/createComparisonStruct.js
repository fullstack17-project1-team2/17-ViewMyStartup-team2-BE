import { object, array, size, refine } from "superstruct";

import { IdStruct } from "../common/idStruct.js";

// 1. 비교 대상 기업 ID 배열 검증
export const TargetIdsStruct = refine(
  size(array(IdStruct), 1, 5),
  "UniqueCompanyIds",
  (ids) => new Set(ids).size === ids.length,
);

// 2. 기업 비교 확정 요청 검증
export const CreateComparisonStruct = refine(
  object({
    myCompanyId: IdStruct,
    targetCompanyIds: TargetIdsStruct,
  }),

  "ExcludeMyCompany",

  (value) => !value.targetCompanyIds.includes(value.myCompanyId),
);
