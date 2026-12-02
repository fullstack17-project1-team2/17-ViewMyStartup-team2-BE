import { object } from "superstruct";

import { PasswordStruct } from "./createInvestmentStruct.js";

export const DeleteInvestmentStruct = object({
  password: PasswordStruct,
});
