// 1. 기본 뉴스 카테고리
export const DEFAULT_NEWS_CATEGORY = "all";

// 2. 카테고리별 네이버 뉴스 검색어
export const NEWS_CATEGORY_KEYWORDS = Object.freeze({
  all: "스타트업",
  startup: "스타트업 창업",
  venture: "스타트업 벤처투자",
  ai: "AI 스타트업",
  fintech: "핀테크 스타트업",
  edutech: "에듀테크 스타트업",
});

// 3. 허용된 뉴스 카테고리 목록
export const NEWS_CATEGORIES = Object.freeze(
  Object.keys(NEWS_CATEGORY_KEYWORDS),
);