import InternalServerException from "../exceptions/InternalServerException.js";

// 1. 카테고리별 뉴스 캐시
const newsCache = new Map();

// 2. 현재 진행 중인 외부 API 요청
const pendingRequests = new Map();

// 3. 캐시 유지 시간 설정 및 검증
function getCacheTtl() {
  const ttl = Number(
    process.env.NAVER_NEWS_CACHE_TTL_MS ?? 600000,
  );

  if (
    !Number.isInteger(ttl) ||
    ttl < 0 ||
    ttl > 600000
  ) {
    throw new InternalServerException(
      "뉴스 캐시 유지 시간 설정이 올바르지 않습니다.",
    );
  }

  return ttl;
}

// 4. 캐시 삭제
function deleteCachedNews(category) {
  const cached = newsCache.get(category);

  if (cached) {
    clearTimeout(cached.timer);
  }

  newsCache.delete(category);
}

// 5. 캐시 조회
function getCachedNews(category) {
  const cached = newsCache.get(category);

  if (!cached) {
    return null;
  }

  // 5-1. 캐시 만료 여부 확인
  if (Date.now() >= cached.expiresAt) {
    deleteCachedNews(category);
    return null;
  }

  return cached.data;
}

// 6. 뉴스 캐시 저장
function setCachedNews(category, data, ttl) {
  deleteCachedNews(category);

  // TTL이 0이면 캐싱하지 않음
  if (ttl === 0) {
    return;
  }

  // 6-1. 캐시 자동 삭제 타이머
  const timer = setTimeout(() => {
    newsCache.delete(category);
  }, ttl);

  timer.unref();

  // 6-2. 캐시 데이터 저장
  newsCache.set(category, {
    data,
    expiresAt: Date.now() + ttl,
    timer,
  });
}

// 7. 캐시 조회 및 동시 중복 요청 방지
export async function getOrFetchNews(category, fetcher) {
  const ttl = getCacheTtl();

  // 7-1. 유효한 캐시가 있으면 즉시 반환
  if (ttl > 0) {
    const cached = getCachedNews(category);

    if (cached !== null) {
      return cached;
    }
  } else {
    deleteCachedNews(category);
  }

  // 7-2. 동일 카테고리 요청이 진행 중이면 재사용
  if (pendingRequests.has(category)) {
    return pendingRequests.get(category);
  }

  // 7-3. 새로운 외부 요청 생성
  const request = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      // 정상 응답만 캐싱
      setCachedNews(category, data, ttl);

      return data;
    })
    .finally(() => {
      // 성공 또는 실패 후 진행 중인 요청 제거
      pendingRequests.delete(category);
    });

  // 7-4. 진행 중인 요청 등록
  pendingRequests.set(category, request);

  return request;
}