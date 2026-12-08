import { object, enums, defaulted } from "superstruct";

import {
  DEFAULT_NEWS_CATEGORY,
  NEWS_CATEGORIES,
} from "../../constants/newsCategories.js";

// 1. 뉴스 조회 요청 검증
export const GetNewsStruct = object({
  category: defaulted(
    enums(NEWS_CATEGORIES),
    DEFAULT_NEWS_CATEGORY,
  ),
});