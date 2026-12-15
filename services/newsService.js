import {
  DEFAULT_NEWS_CATEGORY,
  NEWS_CATEGORY_KEYWORDS,
  NEWS_CATEGORIES,
} from "../constants/newsCategories.js";

import { MOCK_NEWS } from "../data/mockNews.js";

import HttpException from "../exceptions/HttpException.js";
import InternalServerException from "../exceptions/InternalServerException.js";
import BadGatewayException from "../exceptions/BadGatewayException.js";
import GatewayTimeoutException from "../exceptions/GatewayTimeoutException.js";
import TooManyRequestsException from "../exceptions/TooManyRequestsException.js";
import { getOrFetchNews } from "../utils/newsCache.js";
import { reserveNewsRequest } from "../utils/newsRateLimit.js";

// 1. 환경변수 로딩 및 검증
function getNewsConfig() {
  const clientId = process.env.NAVER_CLIENT_ID?.trim();
  const clientSecret = process.env.NAVER_CLIENT_SECRET?.trim();
  const baseUrl = process.env.NAVER_NEWS_BASE_URL?.trim();

  const display = Number(process.env.NAVER_NEWS_DISPLAY ?? 3);
  const timeoutMs = Number(process.env.NAVER_NEWS_TIMEOUT_MS ?? 5000);

  // 1-1. 인증 정보 검증
  if (!clientId || !clientSecret) {
    throw new InternalServerException(
      "네이버 뉴스 API 인증 정보가 설정되지 않았습니다.",
    );
  }

  // 1-2. API 주소 검증
  if (
    baseUrl !== "https://naverapihub.apigw.ntruss.com/search/v1/news"
  ) {
    throw new InternalServerException(
      "네이버 뉴스 API 주소가 올바르지 않습니다.",
    );
  }

  // 1-3. 뉴스 조회 개수 검증
  if (!Number.isInteger(display) || display < 1 || display > 3) {
    throw new InternalServerException(
      "뉴스 조회 개수 설정이 올바르지 않습니다.",
    );
  }

  // 1-4. 요청 제한 시간 검증
  if (
    !Number.isInteger(timeoutMs) ||
    timeoutMs < 1 ||
    timeoutMs > 30000
  ) {
    throw new InternalServerException(
      "뉴스 API 요청 제한 시간이 올바르지 않습니다.",
    );
  }

  return {
    clientId,
    clientSecret,
    baseUrl,
    display,
    timeoutMs,
  };
}

// 2. Mock 뉴스 조회
function getMockNews(category) {
  const list =
    category === "all"
      ? MOCK_NEWS
      : MOCK_NEWS.filter((news) => news.category === category);

  return {
    list: list.slice(0, 3).map(({ category, ...news }) => news),
    isMock: true,
  };
}

// 3. 뉴스 제목 및 요약 정리
function cleanNewsText(value) {
  const entities = {
    "&amp;": "&",
    "&quot;": '"',
    "&#39;": "'",
    "&apos;": "'",
    "&lt;": "<",
    "&gt;": ">",
    "&nbsp;": " ",
  };

  return String(value ?? "")
    .replace(/<[^>]*>/g, "")
    .replace(
      /&(?:amp|quot|apos|lt|gt|nbsp|#39);/g,
      (entity) => entities[entity],
    )
    .trim();
}

// 4. 뉴스 링크 검증
function normalizeNewsUrl(value) {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  try {
    const url = new URL(value);

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

// 5. 네이버 뉴스 응답 데이터 가공
function normalizeNewsItem(item) {
  const publishedDate = new Date(item.pubDate);

  return {
    title: cleanNewsText(item.title),
    description: cleanNewsText(item.description),
    link: normalizeNewsUrl(item.link),
    originalLink: normalizeNewsUrl(item.originallink),
    publishedAt: Number.isNaN(publishedDate.getTime())
      ? null
      : publishedDate.toISOString(),
  };
}

// 6. 네이버 뉴스 API 요청
async function fetchNaverNews(category, config) {
  const {
    clientId,
    clientSecret,
    baseUrl,
    display,
    timeoutMs,
  } = config;

  // 6-1. 요청 URL 구성
  const url = new URL(baseUrl);

  url.searchParams.set(
    "query",
    NEWS_CATEGORY_KEYWORDS[category],
  );
  url.searchParams.set("display", String(display));
  url.searchParams.set("start", "1");
  url.searchParams.set("sort", "date");
  url.searchParams.set("format", "json");

  // 6-2. 외부 API 요청
  const signal = AbortSignal.timeout(timeoutMs);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "X-NCP-APIGW-API-KEY-ID": clientId,
        "X-NCP-APIGW-API-KEY": clientSecret,
      },
      signal,
      redirect: "error",
    });

    // 6-3. 외부 API 호출 한도 초과
    if (response.status === 429) {
      throw new TooManyRequestsException(
        "네이버 뉴스 API 호출 한도를 초과했습니다.",
      );
    }

    // 6-4. 외부 API 오류 응답
    if (!response.ok) {
      throw new BadGatewayException(
        "네이버 뉴스 API 요청에 실패했습니다.",
      );
    }

    // 6-5. JSON 응답 변환
    const data = await response.json();

    // 6-6. 응답 데이터 검증
    if (!Array.isArray(data?.items)) {
      throw new BadGatewayException(
        "네이버 뉴스 API 응답 형식이 올바르지 않습니다.",
      );
    }

    // 6-7. VMS 응답 형식으로 변환
    const list = data.items
      .filter((item) => item && typeof item === "object")
      .slice(0, display)
      .map(normalizeNewsItem);

    return {
      list,
      isMock: false,
    };
  } catch (error) {
    // 6-8. 기존 HTTP 예외 유지
    if (error instanceof HttpException) {
      throw error;
    }

    // 6-9. 응답 시간 초과
    if (signal.aborted || error?.name === "TimeoutError") {
      throw new GatewayTimeoutException(
        "네이버 뉴스 API 응답 시간이 초과되었습니다.",
      );
    }

    // 6-10. 네트워크 및 기타 외부 API 오류
    throw new BadGatewayException(
      "네이버 뉴스 API와 통신하는 중 오류가 발생했습니다.",
    );
  }
}

// 7. 최신 스타트업 뉴스 조회
export async function getNews(
  category = DEFAULT_NEWS_CATEGORY,
) {
  // 7-1. 카테고리 유효성 검사
  if (!NEWS_CATEGORIES.includes(category)) {
    throw new HttpException(
      400,
      "지원하지 않는 뉴스 카테고리입니다.",
      "VALIDATION_ERROR",
    );
  }

  // 7-2. 외부 API 비활성화 시 Mock 데이터 반환
  if (process.env.NAVER_NEWS_ENABLED !== "true") {
    return getMockNews(category);
  }

  // 7-3. 환경변수 검증
  const config = getNewsConfig();

  // 7-4. 캐싱 및 동시 중복 요청 방지
  return getOrFetchNews(category, async () => {
    // 7-5. 외부 API 호출 한도 확인 및 증가
    reserveNewsRequest();

    // 7-6. 네이버 뉴스 API 호출
    return fetchNaverNews(category, config);
  });
}