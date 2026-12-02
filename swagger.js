import swaggerJSDoc from "swagger-jsdoc";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      "title": "ViewMyStartup API",
      "version": "1.2.1",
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
      }
    ],
    components: {
      "schemas": {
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
              "description": "sortBy 기준 전체 기업 순위 (RANK 방식)"
            }
          }
        },
        "ComparisonCompany": {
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
        "CompanyListItem": {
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
              "format": "uri"
            },
            "originalLink": {
              "type": "string",
              "format": "uri"
            },
            "publishedAt": {
              "type": "string",
              "format": "date-time"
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
              "minLength": 1,
              "maxLength": 100
            },
            "amount": {
              "type": "string",
              "description": "BIGINT 범위 내 양의 정수 문자열",
              "pattern": "^[1-9][0-9]{0,18}$"
            },
            "comment": {
              "type": "string",
              "minLength": 1,
              "maxLength": 1000
            },
            "password": {
              "type": "string",
              "minLength": 4,
              "maxLength": 20,
              "format": "password"
            },
            "passwordConfirm": {
              "type": "string",
              "minLength": 4,
              "maxLength": 20,
              "format": "password"
            }
          },
          "required": [
            "investorName",
            "amount",
            "comment",
            "password",
            "passwordConfirm"
          ]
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
              "format": "password"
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
              "format": "password"
            }
          },
          "required": [
            "password"
          ]
        },
        "ComparisonResultData": {
          "type": "object",
          "properties": {
            "myCompany": {
              "$ref": "#/components/schemas/ComparisonCompany"
            },
            "targets": {
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/ComparisonCompany"
              }
            }
          },
          "required": [
            "myCompany",
            "targets"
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
              }
            },
            "lower": {
              "type": "array",
              "items": {
                "$ref": "#/components/schemas/RankCompany"
              }
            }
          },
          "required": [
            "myCompany",
            "higher",
            "lower"
          ]
        },
        "NewsData": {
          "type": "object",
          "properties": {
            "list": {
              "type": "array",
              "maxItems": 4,
              "items": {
                "$ref": "#/components/schemas/NewsItem"
              }
            }
          },
          "required": [
            "list"
          ]
        },
        "DeleteData": {
          "nullable": true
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
        }
      }
    },
  },
  apis: ["./routes/*.js"],
  failOnErrors: true,
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;
