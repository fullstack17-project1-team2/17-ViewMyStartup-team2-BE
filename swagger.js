import swaggerJSDoc from "swagger-jsdoc";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      "title": "ViewMyStartup API",
      "version": "1.3.1",
      "description": "ViewMyStartup 백엔드 API 명세입니다. 투자 비밀번호는 요청 본문으로 전달하며 HTTPS 환경에서만 사용하세요. 뉴스 API는 네이버 API HUB 연동 규격을 설명합니다."
    },
    servers: [
      {
        url: process.env.API_BASE_URL || "http://localhost:3000",
        description: "API 서버",
      },
    ],
    tags: [
      {
        "name": "Company",
        "description": "기업 목록, 상세, 순위 및 비교 현황"
      },
      {
        "name": "Comparison",
        "description": "기업 비교 확정"
      },
      {
        "name": "Investment",
        "description": "모의 투자"
      },
      {
        "name": "News",
        "description": "최신 스타트업 뉴스"
      },
      {
        "name": "Post",
        "description": "자유게시판 게시글"
      },
      {
        "name": "Comment",
        "description": "자유게시판 댓글"
      },
      {
        "name": "Home",
        "description": "랜딩페이지 통계 및 주요 스타트업"
      }
    ],
    components: {
      "schemas": {
        "HomeStatistics": {
          "type": "object",
          "required": [
            "companyCount",
            "totalVirtualInvestment",
            "totalComparisonCount"
          ],
          "properties": {
            "companyCount": {
              "type": "integer",
              "minimum": 0,
              "description": "전체 등록 스타트업 수",
              "example": 33
            },
            "totalVirtualInvestment": {
              "type": "string",
              "description": "전체 모의 투자 금액 합계(원). 투자 내역이 없는 경우 \"0\" 반환",
              "example": "175000000000"
            },
            "totalComparisonCount": {
              "type": "integer",
              "minimum": 0,
              "description": "모든 기업의 myCompareCount 합계",
              "example": 1
            }
          }
        },
        "HomeTopStartup": {
          "type": "object",
          "required": [
            "id",
            "name",
            "category",
            "logoUrl",
            "funding",
            "rank"
          ],
          "properties": {
            "id": {
              "type": "integer",
              "minimum": 1,
              "description": "기업 ID"
            },
            "name": {
              "type": "string",
              "description": "기업명"
            },
            "category": {
              "type": "string",
              "description": "기업 카테고리"
            },
            "logoUrl": {
              "type": "string",
              "nullable": true,
              "description": "기업 로고 이미지 경로"
            },
            "funding": {
              "type": "string",
              "description": "실제 투자 유치 금액(원)",
              "example": "25000000000"
            },
            "rank": {
              "type": "integer",
              "minimum": 1,
              "description": "실제 투자 유치 금액 기준 순위. 동일 금액은 공동 순위 처리"
            }
          }
        },
        "HomeSummaryData": {
          "type": "object",
          "required": [
            "statistics",
            "topStartups"
          ],
          "properties": {
            "statistics": {
              "$ref": "#/components/schemas/HomeStatistics"
            },
            "topStartups": {
              "type": "array",
              "maxItems": 3,
              "description": "실제 투자 유치 금액 내림차순으로 최대 3개 기업 조회. 동일 금액은 id 오름차순 정렬",
              "items": {
                "$ref": "#/components/schemas/HomeTopStartup"
              }
            }
          }
        },
        "Error": {
          "type": "object",
          "required": [
            "success",
            "message",
            "error"
          ],
          "properties": {
            "success": {
              "type": "boolean"
            },
            "message": {
              "type": "string"
            },
            "error": {
              "type": "object",
              "properties": {
                "code": {
                  "type": "string"
                }
              },
              "required": [
                "code"
              ]
            }
          }
        },
        "Company": {
          "type": "object",
          "required": [
            "id",
            "name",
            "category",
            "description",
            "funding",
            "revenue",
            "employees",
            "logoUrl",
            "myCompareCount",
            "compareCount",
            "createdAt",
            "updatedAt"
          ],
          "properties": {
            "id": {
              "type": "integer",
              "description": "양의 정수 ID",
              "minimum": 1
            },
            "name": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "funding": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "revenue": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "employees": {
              "type": "integer"
            },
            "logoUrl": {
              "type": "string",
              "nullable": true
            },
            "myCompareCount": {
              "type": "integer"
            },
            "compareCount": {
              "type": "integer"
            },
            "createdAt": {
              "type": "string",
              "format": "date-time"
            },
            "updatedAt": {
              "type": "string",
              "format": "date-time"
            }
          }
        },
        "CompanySummary": {
          "type": "object",
          "required": [
            "id",
            "name",
            "category",
            "description",
            "logoUrl",
            "funding",
            "revenue",
            "employees",
            "investmentRank",
            "myCompareCount",
            "compareCount"
          ],
          "properties": {
            "id": {
              "type": "integer",
              "description": "양의 정수 ID",
              "minimum": 1
            },
            "name": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "funding": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "revenue": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "employees": {
              "type": "integer"
            },
            "logoUrl": {
              "type": "string",
              "nullable": true
            },
            "myCompareCount": {
              "type": "integer"
            },
            "compareCount": {
              "type": "integer"
            },
            "createdAt": {
              "type": "string",
              "format": "date-time"
            },
            "updatedAt": {
              "type": "string",
              "format": "date-time"
            },
            "investmentRank": {
              "type": "integer",
              "description": "전체 기업 순위 (RANK 방식)"
            }
          }
        },
        "RankCompany": {
          "type": "object",
          "required": [
            "id",
            "name",
            "category",
            "description",
            "logoUrl",
            "funding",
            "revenue",
            "employees",
            "investmentRank"
          ],
          "properties": {
            "id": {
              "type": "integer",
              "description": "양의 정수 ID",
              "minimum": 1
            },
            "name": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "funding": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "revenue": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "employees": {
              "type": "integer"
            },
            "logoUrl": {
              "type": "string",
              "nullable": true
            },
            "investmentRank": {
              "type": "integer",
              "description": "요청한 지표와 방향을 기준으로 계산한 전체 기업 순위입니다. 동률에는 같은 순위를 부여하고 다음 순위를 건너뜁니다(예: 1, 2, 2, 4). 동률은 ID 오름차순으로 표시합니다."
            }
          }
        },
        "ComparisonSelectionData": {
          "type": "object",
          "required": [
            "myCompanyId",
            "targetCompanyIds"
          ],
          "properties": {
            "myCompanyId": {
              "type": "integer",
              "description": "양의 정수 ID",
              "minimum": 1
            },
            "targetCompanyIds": {
              "type": "array",
              "minItems": 1,
              "maxItems": 5,
              "items": {
                "type": "integer",
                "minimum": 1
              }
            }
          }
        },
        "CompanyListItem": {
          "type": "object",
          "required": [
            "id",
            "rank",
            "name",
            "category",
            "description",
            "funding",
            "revenue",
            "employees",
            "logoUrl",
            "myCompareCount",
            "compareCount",
            "createdAt",
            "updatedAt"
          ],
          "properties": {
            "id": {
              "type": "integer",
              "description": "양의 정수 ID",
              "minimum": 1
            },
            "rank": {
              "type": "integer",
              "minimum": 1,
              "description": "검색 및 카테고리 필터링 전, 요청한 정렬 기준과 방향에 따른 전체 기업 순위입니다. 동일한 지표 값은 공동 순위로 처리합니다.",
              "example": 1
            },
            "name": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "funding": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "revenue": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "employees": {
              "type": "integer"
            },
            "logoUrl": {
              "type": "string",
              "nullable": true
            },
            "myCompareCount": {
              "type": "integer"
            },
            "compareCount": {
              "type": "integer"
            },
            "createdAt": {
              "type": "string",
              "format": "date-time"
            },
            "updatedAt": {
              "type": "string",
              "format": "date-time"
            }
          }
        },
        "ComparisonStatusItem": {
          "type": "object",
          "properties": {
            "id": {
              "type": "integer"
            },
            "name": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "logoUrl": {
              "type": "string",
              "nullable": true
            },
            "myCompareCount": {
              "type": "integer"
            },
            "compareCount": {
              "type": "integer"
            }
          },
          "required": [
            "id",
            "name",
            "category",
            "description",
            "logoUrl",
            "myCompareCount",
            "compareCount"
          ]
        },
        "InvestmentRecord": {
          "type": "object",
          "properties": {
            "id": {
              "type": "integer"
            },
            "companyId": {
              "type": "integer"
            },
            "investorName": {
              "type": "string"
            },
            "amount": {
              "type": "string",
              "description": "원 단위 양의 정수 문자열"
            },
            "comment": {
              "type": "string"
            },
            "createdAt": {
              "type": "string",
              "format": "date-time"
            },
            "updatedAt": {
              "type": "string",
              "format": "date-time"
            }
          },
          "required": [
            "id",
            "companyId",
            "investorName",
            "amount",
            "comment",
            "createdAt",
            "updatedAt"
          ]
        },
        "InvestmentStatusItem": {
          "type": "object",
          "properties": {
            "id": {
              "type": "integer"
            },
            "name": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "logoUrl": {
              "type": "string",
              "nullable": true
            },
            "funding": {
              "type": "string"
            },
            "virtualInvestment": {
              "type": "string",
              "description": "Investment.amount 합계, 기록이 없으면 0"
            },
            "investmentRank": {
              "type": "integer",
              "description": "요청한 정렬 기준의 전체 순위"
            }
          },
          "required": [
            "id",
            "name",
            "category",
            "description",
            "logoUrl",
            "funding",
            "virtualInvestment",
            "investmentRank"
          ]
        },
        "NewsItem": {
          "type": "object",
          "properties": {
            "title": {
              "type": "string",
              "description": "HTML 태그 제거 및 엔티티 디코딩"
            },
            "description": {
              "type": "string",
              "description": "HTML 태그 제거 및 엔티티 디코딩"
            },
            "link": {
              "type": "string",
              "format": "uri",
              "nullable": true
            },
            "originalLink": {
              "type": "string",
              "format": "uri",
              "nullable": true
            },
            "publishedAt": {
              "type": "string",
              "format": "date-time",
              "nullable": true
            }
          },
          "required": [
            "title",
            "description",
            "link",
            "originalLink",
            "publishedAt"
          ]
        },
        "PaginationData": {
          "type": "object",
          "properties": {
            "list": {
              "type": "array",
              "items": {
                "type": "object"
              }
            },
            "totalCount": {
              "type": "integer",
              "description": "페이지 적용 전 총 항목 수"
            }
          },
          "required": [
            "list",
            "totalCount"
          ]
        },
        "SuccessEnvelope": {
          "type": "object",
          "properties": {
            "success": {
              "type": "boolean",
              "example": true
            },
            "message": {
              "type": "string"
            },
            "data": {
              "type": "object"
            }
          },
          "required": [
            "success",
            "message",
            "data"
          ]
        },
        "ErrorEnvelope": {
          "$ref": "#/components/schemas/Error"
        },
        "ComparisonRequest": {
          "type": "object",
          "properties": {
            "myCompanyId": {
              "type": "integer",
              "minimum": 1,
              "maximum": 2147483647
            },
            "targetCompanyIds": {
              "type": "array",
              "minItems": 1,
              "maxItems": 5,
              "uniqueItems": true,
              "items": {
                "type": "integer",
                "minimum": 1,
                "maximum": 2147483647
              }
            }
          },
          "required": [
            "myCompanyId",
            "targetCompanyIds"
          ]
        },
        "InvestmentCreateRequest": {
          "type": "object",
          "properties": {
            "investorName": {
              "type": "string",
              "description": "양끝 공백을 제거한 뒤 1~100자여야 합니다."
            },
            "amount": {
              "type": "string",
              "description": "원 단위 숫자 문자열입니다. 선행 0을 포함해 1~19자리를 허용하며, 정수로 변환한 값이 1,000원 이상 9,223,372,036,854,775,807원 이하여야 합니다.",
              "pattern": "^[0-9]{1,19}$",
              "example": "1000"
            },
            "comment": {
              "type": "string",
              "description": "양끝 공백을 제거한 뒤 1~1,000자여야 합니다."
            },
            "password": {
              "type": "string",
              "minLength": 4,
              "maxLength": 20,
              "format": "password",
              "pattern": "^[^\\s\\u0085]*$",
              "description": "4~20자여야 하며 공백 문자(앞·뒤·중간 공백, 탭, 줄바꿈, U+0085 등)를 포함할 수 없습니다."
            },
            "passwordConfirm": {
              "type": "string",
              "minLength": 4,
              "maxLength": 20,
              "format": "password",
              "pattern": "^[^\\s\\u0085]*$",
              "description": "4~20자여야 하며 공백 문자(앞·뒤·중간 공백, 탭, 줄바꿈, U+0085 등)를 포함할 수 없습니다. password와 정확히 일치해야 합니다."
            }
          },
          "required": [
            "investorName",
            "amount",
            "comment",
            "password",
            "passwordConfirm"
          ],
          "additionalProperties": false
        },
        "InvestmentUpdateRequest": {
          "type": "object",
          "properties": {
            "comment": {
              "type": "string",
              "minLength": 1,
              "maxLength": 1000
            },
            "password": {
              "type": "string",
              "minLength": 4,
              "maxLength": 20,
              "format": "password",
              "pattern": "^[^\\s\\u0085]*$",
              "description": "4~20자여야 하며 공백 문자(앞·뒤·중간 공백, 탭, 줄바꿈, U+0085 등)를 포함할 수 없습니다."
            }
          },
          "required": [
            "comment",
            "password"
          ]
        },
        "InvestmentDeleteRequest": {
          "type": "object",
          "properties": {
            "password": {
              "type": "string",
              "minLength": 4,
              "maxLength": 20,
              "format": "password",
              "pattern": "^[^\\s\\u0085]*$",
              "description": "4~20자여야 하며 공백 문자(앞·뒤·중간 공백, 탭, 줄바꿈, U+0085 등)를 포함할 수 없습니다."
            }
          },
          "required": [
            "password"
          ]
        },
        "RankingsData": {
          "type": "object",
          "properties": {
            "myCompany": {
              "$ref": "#/components/schemas/RankCompany"
            },
            "higher": {
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/RankCompany"
              },
              "description": "정렬 결과에서 내 기업 앞의 기업입니다. desc에서는 지표값이 큰 쪽, asc에서는 작은 쪽이며, 동률이면 ID가 작은 기업도 포함될 수 있습니다.",
              "maxItems": 4
            },
            "lower": {
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/RankCompany"
              },
              "description": "정렬 결과에서 내 기업 뒤의 기업입니다. desc에서는 지표값이 작은 쪽, asc에서는 큰 쪽이며, 동률이면 ID가 큰 기업도 포함될 수 있습니다.",
              "maxItems": 4
            }
          },
          "required": [
            "myCompany",
            "higher",
            "lower"
          ],
          "description": "내 기업을 포함해 최대 5개 기업을 반환합니다. 내 기업 앞뒤에서 각각 최대 2개를 우선 선택하고 한쪽이 부족하면 반대쪽에서 보충합니다. 전체 기업이 5개 미만이면 모두 반환합니다."
        },
        "ComparisonResultCompany": {
          "type": "object",
          "required": [
            "id",
            "name",
            "category",
            "description",
            "logoUrl",
            "funding",
            "revenue",
            "employees"
          ],
          "properties": {
            "id": {
              "type": "integer",
              "description": "양의 정수 ID",
              "minimum": 1
            },
            "name": {
              "type": "string"
            },
            "category": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "funding": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "revenue": {
              "type": "string",
              "description": "원 단위 정수 문자열"
            },
            "employees": {
              "type": "integer"
            },
            "logoUrl": {
              "type": "string",
              "nullable": true
            }
          }
        },
        "ComparisonResultData": {
          "type": "object",
          "properties": {
            "myCompany": {
              "$ref": "#/components/schemas/ComparisonResultCompany"
            },
            "targets": {
              "type": "array",
              "description": "요청 지표와 방향으로 정렬한 비교 기업 목록입니다. 동률은 ID 오름차순입니다.",
              "minItems": 1,
              "maxItems": 5,
              "items": {
                "$ref": "#/components/schemas/ComparisonResultCompany"
              }
            }
          },
          "required": [
            "myCompany",
            "targets"
          ]
        },
        "NewsData": {
          "type": "object",
          "properties": {
            "list": {
              "type": "array",
              "maxItems": 3,
              "items": {
                "$ref": "#/components/schemas/NewsItem"
              }
            },
            "isMock": {
              "type": "boolean",
              "description": "예시 뉴스 데이터 여부"
            }
          },
          "required": [
            "list",
            "isMock"
          ]
        },
        "DeleteData": {
          "nullable": true
        },
        "PostListItem": {
          "type": "object",
          "required": ["id", "title", "authorName", "viewCount", "commentCount", "createdAt", "updatedAt"],
          "properties": {
            "id": { "type": "integer", "minimum": 1 },
            "title": { "type": "string" },
            "authorName": { "type": "string" },
            "viewCount": { "type": "integer", "minimum": 0 },
            "commentCount": { "type": "integer", "minimum": 0, "description": "실제 댓글 수" },
            "createdAt": { "type": "string", "format": "date-time" },
            "updatedAt": { "type": "string", "format": "date-time" }
          }
        },
        "Post": {
          "allOf": [
            { "$ref": "#/components/schemas/PostListItem" },
            {
              "type": "object",
              "required": ["content"],
              "properties": { "content": { "type": "string" } }
            }
          ]
        },
        "Comment": {
          "type": "object",
          "required": ["id", "postId", "content", "authorName", "createdAt", "updatedAt"],
          "properties": {
            "id": { "type": "integer", "minimum": 1 },
            "postId": { "type": "integer", "minimum": 1 },
            "content": { "type": "string" },
            "authorName": { "type": "string" },
            "createdAt": { "type": "string", "format": "date-time" },
            "updatedAt": { "type": "string", "format": "date-time" }
          }
        },
        "PostCreateRequest": {
          "type": "object",
          "required": ["title", "content", "authorName", "password", "passwordConfirm"],
          "additionalProperties": false,
          "properties": {
            "title": { "type": "string", "description": "양끝 공백 제거 후 1~50자, NUL 문자 불가", "example": "스타트업 이야기" },
            "content": { "type": "string", "description": "양끝 공백 제거 후 1~5,000자, NUL 문자 불가", "example": "자유롭게 의견을 나눠요." },
            "authorName": { "type": "string", "description": "양끝 공백 제거 후 1~100자, NUL 문자 불가", "example": "Dana" },
            "password": {
              "type": "string",
              "format": "password",
              "minLength": 4,
              "maxLength": 20,
              "pattern": "^[^\\s\\u0085\\u0000]*$",
              "description": "4~20자, 공백 문자(\\s, U+0085)와 NUL 문자 불가",
              "example": "1234"
            },
            "passwordConfirm": {
              "type": "string",
              "format": "password",
              "minLength": 4,
              "maxLength": 20,
              "pattern": "^[^\\s\\u0085\\u0000]*$",
              "description": "password와 정확히 일치해야 합니다.",
              "example": "1234"
            }
          }
        },
        "PostUpdateRequest": {
          "type": "object",
          "description": "title, content 중 최소 하나가 필요합니다.",
          "required": ["password"],
          "minProperties": 2,
          "additionalProperties": false,
          "properties": {
            "title": { "type": "string", "description": "양끝 공백 제거 후 1~50자, NUL 문자 불가", "example": "수정된 제목" },
            "content": { "type": "string", "description": "양끝 공백 제거 후 1~5,000자, NUL 문자 불가" },
            "password": {
              "type": "string",
              "format": "password",
              "minLength": 4,
              "maxLength": 20,
              "pattern": "^[^\\s\\u0085\\u0000]*$",
              "example": "1234"
            }
          }
        },
        "CommentCreateRequest": {
          "type": "object",
          "required": ["content", "authorName", "password", "passwordConfirm"],
          "additionalProperties": false,
          "properties": {
            "content": { "type": "string", "description": "양끝 공백 제거 후 1~500자, NUL 문자 불가", "example": "좋은 글 감사합니다." },
            "authorName": { "type": "string", "description": "양끝 공백 제거 후 1~100자, NUL 문자 불가", "example": "Kim" },
            "password": {
              "type": "string",
              "format": "password",
              "minLength": 4,
              "maxLength": 20,
              "pattern": "^[^\\s\\u0085\\u0000]*$",
              "description": "4~20자, 공백 문자(\\s, U+0085)와 NUL 문자 불가",
              "example": "1234"
            },
            "passwordConfirm": {
              "type": "string",
              "format": "password",
              "minLength": 4,
              "maxLength": 20,
              "pattern": "^[^\\s\\u0085\\u0000]*$",
              "description": "password와 정확히 일치해야 합니다.",
              "example": "1234"
            }
          }
        },
        "CommentUpdateRequest": {
          "type": "object",
          "required": ["content", "password"],
          "additionalProperties": false,
          "properties": {
            "content": { "type": "string", "description": "양끝 공백 제거 후 1~500자, NUL 문자 불가", "example": "수정된 댓글" },
            "password": {
              "type": "string",
              "format": "password",
              "minLength": 4,
              "maxLength": 20,
              "pattern": "^[^\\s\\u0085\\u0000]*$",
              "example": "1234"
            }
          }
        },
        "BoardPasswordRequest": {
          "type": "object",
          "required": ["password"],
          "additionalProperties": false,
          "properties": {
            "password": {
              "type": "string",
              "format": "password",
              "minLength": 4,
              "maxLength": 20,
              "pattern": "^[^\\s\\u0085\\u0000]*$",
              "example": "1234"
            }
          }
        }
      },
      "responses": {
        "400": {
          "description": "잘못된 요청입니다.",
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/Error"
              },
              "example": {
                "success": false,
                "message": "잘못된 요청입니다.",
                "error": {
                  "code": "VALIDATION_ERROR"
                }
              }
            }
          }
        },
        "403": {
          "description": "비밀번호가 일치하지 않습니다.",
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/Error"
              },
              "example": {
                "success": false,
                "message": "비밀번호가 일치하지 않습니다.",
                "error": {
                  "code": "INVALID_PASSWORD"
                }
              }
            }
          }
        },
        "404": {
          "description": "요청한 기업 또는 투자 기록을 찾을 수 없습니다.",
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/Error"
              },
              "example": {
                "success": false,
                "message": "요청한 기업 또는 투자 기록을 찾을 수 없습니다.",
                "error": {
                  "code": "NOT_FOUND"
                }
              }
            }
          }
        },
        "429": {
          "description": "요청 빈도 제한을 초과했습니다.",
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/Error"
              },
              "example": {
                "success": false,
                "message": "요청 빈도 제한을 초과했습니다.",
                "error": {
                  "code": "RATE_LIMITED"
                }
              }
            }
          }
        },
        "500": {
          "description": "서버 내부 오류가 발생했습니다.",
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/Error"
              },
              "example": {
                "success": false,
                "message": "서버 내부 오류가 발생했습니다.",
                "error": {
                  "code": "INTERNAL_ERROR"
                }
              }
            }
          }
        },
        "502": {
          "description": "뉴스를 불러오지 못했습니다.",
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/Error"
              },
              "example": {
                "success": false,
                "message": "뉴스를 불러오지 못했습니다.",
                "error": {
                  "code": "NEWS_UPSTREAM_ERROR"
                }
              }
            }
          }
        },
        "504": {
          "description": "뉴스 API 응답 시간이 초과되었습니다.",
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/Error"
              },
              "example": {
                "success": false,
                "message": "뉴스 API 응답 시간이 초과되었습니다.",
                "error": {
                  "code": "NEWS_TIMEOUT"
                }
              }
            }
          }
        },
        "BoardValidationError": {
          "description": "요청 데이터 검증 실패. 발생 조건에 따라 메시지가 다르며 error.code는 모두 VALIDATION_ERROR입니다.",
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/Error"
              },
              "examples": {
                "validation": {
                  "summary": "일반 입력값 검증 실패",
                  "description": "경로, 쿼리, 요청 본문의 값이 검증 규칙에 맞지 않는 경우입니다.",
                  "value": {
                    "success": false,
                    "message": "요청 데이터가 올바르지 않습니다.",
                    "error": { "code": "VALIDATION_ERROR" }
                  }
                },
                "paginationRange": {
                  "summary": "페이지 조회 범위 초과 (목록 조회)",
                  "description": "목록 조회에서 (page - 1) * size 값이 2147483647을 넘는 경우입니다.",
                  "value": {
                    "success": false,
                    "message": "페이지 조회 범위를 초과했습니다.",
                    "error": { "code": "VALIDATION_ERROR" }
                  }
                },
                "invalidJson": {
                  "summary": "잘못된 JSON 형식 (요청 본문)",
                  "description": "요청 본문을 JSON으로 해석할 수 없는 경우입니다.",
                  "value": {
                    "success": false,
                    "message": "올바르지 않은 JSON 형식입니다.",
                    "error": { "code": "VALIDATION_ERROR" }
                  }
                }
              }
            }
          }
        },
        "BoardNotFound": {
          "description": "대상 게시글 또는 댓글이 없습니다.",
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/Error"
              },
              "examples": {
                "post": {
                  "summary": "게시글 없음",
                  "value": {
                    "success": false,
                    "message": "게시글을 찾을 수 없습니다.",
                    "error": { "code": "NOT_FOUND" }
                  }
                },
                "comment": {
                  "summary": "댓글 없음",
                  "value": {
                    "success": false,
                    "message": "댓글을 찾을 수 없습니다.",
                    "error": { "code": "NOT_FOUND" }
                  }
                }
              }
            }
          }
        }
      }
    },
  },
  apis: ["./routes/*.js"],
  failOnErrors: true,
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
