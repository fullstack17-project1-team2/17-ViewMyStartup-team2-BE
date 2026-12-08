import InternalServerException from "../exceptions/InternalServerException.js";
import TooManyRequestsException from "../exceptions/TooManyRequestsException.js";

// 1. 외부 API 호출량 상태
let currentDay = "";
let currentMonth = "";

let dailyCount = 0;
let monthlyCount = 0;

// 2. 한국 시간 기준 날짜 생성
function getKoreanDate() {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const parts = formatter.formatToParts(new Date());

  const year = parts.find(
    (part) => part.type === "year",
  ).value;

  const month = parts.find(
    (part) => part.type === "month",
  ).value;

  const day = parts.find(
    (part) => part.type === "day",
  ).value;

  return {
    dayKey: `${year}-${month}-${day}`,
    monthKey: `${year}-${month}`,
  };
}

// 3. 일별·월별 호출량 초기화
function resetExpiredCounts() {
  const { dayKey, monthKey } = getKoreanDate();

  // 날짜가 변경된 경우
  if (currentDay !== dayKey) {
    currentDay = dayKey;
    dailyCount = 0;
  }

  // 월이 변경된 경우
  if (currentMonth !== monthKey) {
    currentMonth = monthKey;
    monthlyCount = 0;
  }
}

// 4. 호출 한도 환경변수 검증
function getLimits() {
  const dailyLimit = Number(
    process.env.NAVER_NEWS_DAILY_LIMIT ?? 500,
  );

  const monthlyLimit = Number(
    process.env.NAVER_NEWS_MONTHLY_LIMIT ?? 10000,
  );

  if (
    !Number.isInteger(dailyLimit) ||
    dailyLimit < 1 ||
    dailyLimit > 500 ||
    !Number.isInteger(monthlyLimit) ||
    monthlyLimit < 1 ||
    monthlyLimit > 10000
  ) {
    throw new InternalServerException(
      "뉴스 API 호출 한도 설정이 올바르지 않습니다.",
    );
  }

  return { dailyLimit, monthlyLimit };
}

// 5. API 호출 가능 여부 확인 및 호출량 증가
export function reserveNewsRequest() {
  resetExpiredCounts();

  const { dailyLimit, monthlyLimit } = getLimits();

  // 5-1. 일일 호출 한도 확인
  if (dailyCount >= dailyLimit) {
    throw new TooManyRequestsException(
      "뉴스 API 일일 호출 한도를 초과했습니다.",
    );
  }

  // 5-2. 월간 호출 한도 확인
  if (monthlyCount >= monthlyLimit) {
    throw new TooManyRequestsException(
      "뉴스 API 월간 호출 한도를 초과했습니다.",
    );
  }

  // 5-3. 외부 API 요청 전 호출량 증가
  dailyCount += 1;
  monthlyCount += 1;
}

// 6. 현재 호출량 조회
export function getNewsUsage() {
  resetExpiredCounts();

  const { dailyLimit, monthlyLimit } = getLimits();

  return {
    dailyCount,
    dailyLimit,
    monthlyCount,
    monthlyLimit,
  };
}