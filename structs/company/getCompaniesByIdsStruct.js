import { array, coerce, object, refine, string } from "superstruct";

import { IdStruct } from "../common/idStruct.js";

const CompanyIdsStruct = refine(
  array(IdStruct),
  "CompanyIds",
  (ids) => ids.length >= 1 && ids.length <= 6 && new Set(ids).size === ids.length,
);

export const GetCompaniesByIdsStruct = object({
  ids: coerce(CompanyIdsStruct, string(), (value) =>
    value.split(",").map((id) => (/^\d+$/.test(id.trim()) ? Number(id) : NaN)),
  ),
});
