# View My Startup (VMS) — Backend

스타트업의 기업 정보를 조회하고, 주요 지표를 비교하며, 모의 투자를 체험하는 웹 서비스입니다. 최신 스타트업 뉴스도 제공합니다.

> 현재 상태: 팀 개발을 위한 공통 환경 및 API 스캐폴드 구축 완료. 실제 Service 로직, 뉴스 외부 API 연동 및 Postman Collection은 구현 예정입니다.

## 1. 기술 스택

| 구분 | 기술 및 버전 |
| --- | --- |
| 실행 환경 | Node.js 26.12.0 (사전작업 검증 환경), JavaScript ESM |
| 서버 | Express ^5.3.0, cors ^2.8.6, dotenv ^18.0.10 |
| 데이터베이스 | PostgreSQL 17, Docker Compose |
| ORM / Driver | Prisma ^7.10.1, @prisma/client ^7.10.1, @prisma/adapter-pg ^7.10.1, pg ^8.23.1 |
| 검증 / 보안 | Superstruct ^2.0.2, bcrypt ^6.0.0 |
| 개발 도구 | DataGrip, Postman(재구성 예정), Git/GitHub |
| 배포 | Render (예정) |

패키지 버전은 package.json의 선언 범위이며, 실제 설치 버전은 package-lock.json을 기준으로 합니다. 팀원은 가능하면 동일한 Node.js 버전과 `npm ci`를 사용합니다.

## 2. 프로젝트 구조

```text
vms-backend/
├── app.js                         # 서버 진입점, CORS, 라우터, 정적 파일, 오류 처리
├── config/
│   └── prisma.js                  # PostgreSQL 연결 및 Prisma Client 공유
├── routes/                        # HTTP Method 및 Endpoint, 검증·Controller 연결
│   ├── companyRoutes.js
│   ├── comparisonRoutes.js
│   ├── investmentRoutes.js
│   └── newsRoutes.js
├── controllers/                   # 검증된 요청 전달 및 공통 응답 반환
│   ├── companyController.js
│   ├── comparisonController.js
│   ├── investmentController.js
│   └── newsController.js
├── services/                      # 실제 비즈니스 로직 및 DB/외부 API 처리
│   ├── companyService.js
│   ├── comparisonService.js
│   ├── investmentService.js
│   └── newsService.js
├── structs/                       # Superstruct 요청 검증 규칙
│   ├── common/
│   │   ├── idStruct.js
│   │   └── paginationStruct.js
│   ├── company/
│   │   ├── getCompanyListStruct.js
│   │   ├── getCompanyRankingsStruct.js
│   │   └── getComparisonStatusStruct.js
│   ├── comparison/
│   │   └── createComparisonStruct.js
│   └── investment/
│       ├── createInvestmentStruct.js
│       ├── deleteInvestmentStruct.js
│       ├── getInvestmentStatusStruct.js
│       └── updateInvestmentStruct.js
├── middlewares/
│   ├── validate.js                # 요청 검증 및 req.validated 설정
│   ├── notFoundHandler.js         # 미등록 경로 처리
│   └── errorHandler.js            # 공통 오류 응답
├── exceptions/                    # HTTP 상태 코드별 예외 클래스
├── utils/
│   ├── pagination.js             # 페이지네이션 계산 및 목록 응답
│   ├── response.js               # 성공·생성·실패 응답 공통 함수
│   └── serializeBigInt.js         # BigInt 문자열 직렬화
├── prisma/
│   └── schema.prisma
├── generated/prisma/              # 자동 생성, Git 제외
├── sql/
│   ├── ddl/
│   │   ├── 01_company_ddl.sql
│   │   ├── 02_investment_ddl.sql
│   │   ├── 03_post_ddl.sql
│   │   └── 04_comment_ddl.sql
│   └── dml/
│       ├── 01_company_dml.sql
│       ├── 02_investment_dml.sql
│       ├── 04_post_dml.sql
│       └── 05_comment_dml.sql
├── scripts/
│   └── setup-board-db.mjs         # 게시판 DB 동기화 및 Prisma Client 생성
├── public/images/companies/       # 초기 기업 로고 20개
├── prisma7.config.ts
├── docker-compose.yml
├── .dockerignore
├── .gitignore
├── .env.example
├── package.json
├── package-lock.json
└── README.md
```

주요 개발 파일 기준이며, 도구가 생성한 `.agents/`, `skills-lock.json` 등 보조 파일 및 설치 결과물은 생략했습니다.

## 3. 로컬 개발 환경 설정

Node.js, npm, Git, Docker Desktop 또는 Docker Engine 및 Compose가 필요합니다. 백엔드 저장소를 clone하고 저장소 루트에서 실행합니다. Docker는 PostgreSQL만 실행하며 Express는 로컬 Node.js에서 실행합니다.

### 3-1. 패키지 및 환경변수

```bash
npm ci
cp .env.example .env
```

Windows PowerShell에서는 `Copy-Item .env.example .env`를 사용합니다. 기존 `.env`가 있다면 덮어쓰지 않습니다.

```dotenv
NODE_ENV=development
PORT=3000
POSTGRES_HOST=localhost
POSTGRES_PORT=5433
POSTGRES_USER=vms_user
POSTGRES_PASSWORD=YOUR_DB_PASSWORD
POSTGRES_DB=vms_db
DATABASE_URL="postgresql://vms_user:YOUR_DB_PASSWORD@localhost:5433/vms_db?schema=public"
CLIENT_URL=http://localhost:5173
NAVER_CLIENT_ID=
NAVER_CLIENT_SECRET=
```

`YOUR_DB_PASSWORD`를 개인 비밀번호로 변경하고 DATABASE_URL에도 같은 비밀번호를 반영합니다(URL 예약 문자는 연결 문자열에서 퍼센트 인코딩). 뉴스 인증 정보는 실제 연동 전까지 비워 둘 수 있습니다. 기존 볼륨의 DB 비밀번호는 `.env` 변경만으로 바뀌지 않습니다.

### 3-2. PostgreSQL 실행

Docker를 실행한 다음 다음 명령을 실행합니다.

```bash
npm run db:up
npm run db:status
```

`vms-postgres`가 `healthy`인지 확인합니다. 포트 충돌이 있으면 POSTGRES_PORT와 DATABASE_URL 등을 함께 조정합니다.

| DataGrip 항목 | 값 |
| --- | --- |
| Host | localhost |
| Port | 5433 (컨테이너 내부 5432) |
| Database | vms_db |
| User | vms_user |
| Password | 개인 .env의 비밀번호 |

### 3-3. Prisma 및 서버 실행

```bash
npm run prisma:validate
npm run prisma:generate
npm run dev
```

Prisma Client는 `generated/prisma/`에 생성됩니다. 생성 코드는 Git에 공유하지 않습니다. 일반적인 최초 실행에는 `prisma:pull`이 필요하지 않습니다.

### 3-4. 연결 확인

| URL | 현재 예상 결과 |
| --- | --- |
| http://localhost:3000/health | 200 |
| http://localhost:3000/health/db | 200, DB 연결 확인 |
| http://localhost:3000/images/companies/neural-lab.png | 200, 이미지 |
| http://localhost:3000/companies | 501, Service 미구현 |
| http://localhost:3000/companies?page=0 | 400 |
| http://localhost:3000/unknown | 404 |

## 4. 데이터베이스 및 Prisma 관리 규칙

### 4-1. 최종 ERD

```mermaid
erDiagram
    COMPANIES ||--o{ INVESTMENTS : has
    COMPANIES {
        int id PK
        string name
        string category
        text description
        bigint funding
        bigint revenue
        int employees
        text logo_url
        int my_compare_count
        int compare_count
        timestamptz created_at
        timestamptz updated_at
    }
    INVESTMENTS {
        int id PK
        int company_id FK
        string investor_name
        bigint amount
        text comment
        text password_hash
        timestamptz created_at
        timestamptz updated_at
    }
```

기업 1개는 투자 기록 0개 이상을 가질 수 있습니다. 투자는 반드시 하나의 기업에 속합니다. FK는 `ON DELETE RESTRICT`, `ON UPDATE CASCADE`입니다. 비교 이력 테이블 및 visitorKey는 사용하지 않습니다. DB는 snake_case, Prisma 모델 및 API 필드는 camelCase 매핑을 사용합니다. CHECK 제약조건은 DDL에서 관리합니다.

### 4-2. 초기 SQL 실행 순서

| 순서 | 원본 SQL | 역할 |
| --- | --- | --- |
| 1 | sql/ddl/01_company_ddl.sql | 기업 테이블 생성 |
| 2 | sql/ddl/02_investment_ddl.sql | 투자 테이블 생성 |
| 3 | sql/dml/01_company_dml.sql | 초기 기업 20개 삽입 |
| 4 | sql/dml/03_figma_example_companies_dml.sql | Figma 화면 예시 기업 13개 추가 |
| 5 | sql/dml/02_investment_dml.sql | 개발용 모의 투자 50개 삽입 |
| 6 | sql/ddl/03_post_ddl.sql | 게시글 테이블 생성 |
| 7 | sql/ddl/04_comment_ddl.sql | 댓글 테이블 생성 |
| 8 | sql/dml/04_post_dml.sql | 게시글 시드 데이터 삽입 |
| 9 | sql/dml/05_comment_dml.sql | 댓글 시드 데이터 삽입 |

Compose가 최초 빈 데이터 디렉터리 초기화 시 위 SQL을 실행합니다. 초기 개발 데이터 기준 기업 33개(기존 20개와 Figma 예시 13개), 투자 50개, 투자 기업 16개, 모의 투자 총액 175,000,000,000원입니다. Figma 예시 기업의 지표는 개발용 임시 값이며 로고는 등록되어 있지 않습니다. 기존 데이터는 `vms_postgres_v2_data`라는 Compose 볼륨에 유지됩니다(실제 이름에는 프로젝트 접두사가 붙을 수 있습니다).

기존 DB 볼륨을 사용하는 경우 초기화 스크립트가 자동 재실행되지 않습니다. 해당 DB에서 `sql/dml/03_figma_example_companies_dml.sql`을 한 번 실행하면 중복 없이 Figma 예시 기업을 추가할 수 있습니다.

기존 볼륨에서는 초기 SQL이 자동 재실행되지 않습니다. `docker compose down -v`는 볼륨 삭제를 수반하므로 임의 실행하지 않습니다. 초기화 실패 시 로그와 데이터 상태를 확인하고 팀과 협의하여 복구합니다.

### 4-3. 스키마 변경 절차

**DDL SQL을 DB 구조의 기준으로 사용합니다. Prisma Migration 및 db push를 사용하지 않습니다.**

1. 변경 내용을 팀원과 합의하고 데이터 백업 및 적용 절차를 준비합니다.
2. DDL/DML을 수정하고 기존 DB에는 필요한 ALTER 등 변경 SQL을 별도로 적용합니다.
3. `npm run prisma:pull`로 실제 DB 구조를 가져옵니다.
4. 기존 모델명, `@map`, `@@map`, `@updatedAt` 등 애플리케이션 규칙이 유지되는지 검토합니다.
5. `npm run prisma:format`, `npm run prisma:validate`, `npm run prisma:generate`를 실행합니다.
6. SQL과 Schema 변경을 함께 공유하고 관련 API를 검증합니다.

### 4-4. 자유게시판 DB 동기화

#### 기존 DB를 사용하는 팀원

최신 develop을 반영한 뒤 저장소 루트에서 실행합니다. **PostgreSQL 컨테이너가 실행 중이어야 합니다**(`npm run db:status`, 중지 상태라면 `npm run db:up`).

macOS 및 일반 터미널:

```bash
npm run db:board:setup
```

Windows PowerShell에서 npm 실행 정책 오류가 발생하는 경우:

```powershell
npm.cmd run db:board:setup
```

완료 후 백엔드 서버를 재시작합니다. 이 명령은 게시판 테이블과 시드를 필요한 경우에만 적용하고 `prisma:validate`, `prisma:generate`를 실행합니다.

| DB 상태 | 처리 |
| --- | --- |
| 게시판 테이블 없음 | DDL 및 시드 적용 |
| 게시판 테이블이 있고 비어 있음 | 시드 적용 (게시글과 댓글을 모두 삭제한 경우도 해당) |
| 게시글과 댓글이 있음 | SQL 생략 |
| 게시글만 있고 댓글 0개 | 경고 후 SQL 생략 |
| 기업·투자 테이블 없음, 게시판 테이블이 하나만 있음, 구조가 다름 | 변경 없이 중단 |

#### 신규 개발 환경

새 Docker 볼륨을 사용하면 초기화 과정(4-2)에서 게시판 DDL/DML까지 자동 적용됩니다. 이후 동기화 명령을 실행해도 시드는 중복 생성되지 않습니다.

#### 시드 데이터 (개발용 테스트 데이터)

- 게시글 21개, 댓글 74개 (게시글별 댓글 0~6개)
- 테스트 비밀번호: `test1234`

#### 댓글 수

댓글 수는 DB 컬럼에 저장하지 않고 게시글을 조회할 때 Prisma `_count`(`_count: { select: { comments: true } }`)로 계산합니다. API 응답 필드명은 `commentCount`를 유지합니다.

#### 이전 게시판 구조를 적용한 DB

`posts.comment_count` 컬럼이 있는 DB만 해당합니다. 새 볼륨이나 게시판 테이블이 없는 DB는 별도 작업이 없습니다.

1. 최신 코드를 반영합니다.
2. DataGrip에서 로컬 DB에 접속해 다음 SQL을 한 번 실행합니다.

   ```sql
   ALTER TABLE public.posts DROP COLUMN comment_count;
   ```

3. `npm run db:board:setup`을 실행합니다.
4. 백엔드 서버를 재시작합니다.

게시글과 댓글은 유지되고 `comment_count` 값만 삭제되며, 해당 컬럼의 CHECK 제약조건도 함께 삭제됩니다. 2번을 실행하지 않고 3번을 실행하면 "구조가 DDL과 다릅니다"로 중단되고 데이터는 변경되지 않습니다.

#### 주의사항

- 기존 Docker 볼륨을 삭제할 필요가 없으며, 기존 기업·투자 데이터는 유지됩니다. **`docker compose down -v`는 실행하지 않습니다.**
- 컨테이너를 재시작해도 기존 볼륨에는 신규 초기화 SQL이 적용되지 않습니다.
- `prisma:pull`은 필요하지 않으며 Prisma Migration 및 db push는 사용하지 않습니다.
- 동기화 명령을 여러 세션에서 동시에 실행하지 않습니다.
- SQL 일부만 적용된 경우 임의로 재실행하지 말고 오류 내용을 먼저 확인합니다.
- "게시글만 있고 댓글 0개" 경고는 직접 작성한 글만 있거나 댓글을 삭제한 정상 상태일 수 있습니다. 댓글 시드가 적용되지 않은 부분 적용 상태로 확인된 경우에만 `sql/dml/05_comment_dml.sql`을 한 번 실행합니다.
- 로컬 Docker DB 전용입니다. 원격 DB 및 배포 DB에는 사용하지 않습니다.

## 5. API 구현 기준

기준 문서: **★VMS_API_1.2.1_Revised.pdf (2026-12-01, 18페이지)**. 팀 공유 문서를 참조합니다. 저장소 내 문서 경로는 아직 확정되지 않았습니다. Swagger UI는 서버 실행 후 `/api-docs/`에서, OpenAPI JSON은 `/openapi.json`에서 확인합니다.

자유게시판·댓글 API(`/posts`, `/comments`)의 상세 요청·응답 및 검증 정책은 **자유게시판 API 명세서 v1.6**(독립 설계본, 팀 최종 승인 전)과 Swagger를 참조합니다.

Base URL: `http://localhost:3000` (별도 `/api` 접두사 없음). 로그인/JWT를 사용하지 않습니다.

| Method | Endpoint | 용도 | 구현 후 성공 상태 |
| --- | --- | --- | --- |
| GET | `/companies` | 기업 목록 | 200 |
| GET | `/companies/:id` | 기업 상세 | 200 |
| GET | `/companies/:id/rankings` | 내 기업 주변 순위 | 200 |
| GET | `/companies/comparison-status` | 비교 현황 | 200 |
| GET | `/companies/:companyId/investments` | 기업별 투자 내역 | 200 |
| POST | `/companies/:companyId/investments` | 모의 투자 등록 | 201 |
| POST | `/comparisons` | 비교 확정 및 결과 | 200 |
| GET | `/investments` | 전체 기업 투자 현황 | 200 |
| PATCH | `/investments/:investmentId` | 투자 코멘트 수정 | 200 |
| DELETE | `/investments/:investmentId` | 투자 삭제 | 200 |
| GET | `/news` | 최신 스타트업 뉴스 | 200 |
| GET | `/posts` | 게시글 목록 | 200 |
| GET | `/posts/:postId` | 게시글 상세 | 200 |
| POST | `/posts` | 게시글 등록 | 201 |
| PATCH | `/posts/:postId` | 게시글 수정 | 200 |
| DELETE | `/posts/:postId` | 게시글 삭제 | 200 |
| GET | `/posts/:postId/comments` | 댓글 목록 | 200 |
| POST | `/posts/:postId/comments` | 댓글 등록 | 201 |
| PATCH | `/comments/:commentId` | 댓글 수정 | 200 |
| DELETE | `/comments/:commentId` | 댓글 삭제 | 200 |

위 상태는 구현 완료 후의 목표입니다. 현재 정상 요청은 Service의 `NotImplementedException`에 의해 501을 반환합니다. 정적 경로 `/companies/comparison-status`는 동적 `/:id`보다 먼저 등록합니다.

자유게시판·댓글 API 9개는 구현되어 있으며, 위 501 설명의 대상이 아닙니다.

### 5-1. 공통 요청·응답

- ID: 양의 INTEGER, 최대 2147483647. URL ID는 검증 후 정수로 변환합니다.
- 금액: 원(KRW) 단위의 10진 정수 문자열, PostgreSQL BIGINT 범위. 투자 등록 amount는 양수입니다.
- 날짜: ISO 8601 UTC 문자열.
- 페이지네이션: page 기본 1, size 기본 5(1~100). 목록은 `list`, `totalCount`를 사용하며 전체 건수는 페이지 적용 전 기준입니다.
- 정렬: `order=asc|desc`, 동률 표시 순서는 ID 오름차순입니다.

성공 응답 예시:

```json
{"success":true,"message":"조회에 성공했습니다.","data":{"list":[],"totalCount":0}}
```

실패 응답 예시:

```json
{"success":false,"message":"잘못된 요청입니다.","error":{"code":"VALIDATION_ERROR"}}
```

투자 삭제 성공은 204가 아닌 200이며 `data: null`입니다. `serializeBigInt`는 BigInt를 문자열로 바꾸지만 비밀번호 필드를 자동 제거하지 않으므로 반환 필드를 명시적으로 선택합니다. 원시 SQL의 순위 값은 정수형 응답으로, SUM 결과는 정밀도가 유지되는 문자열로 변환합니다.

### 5-2. 기능별 주요 규칙

| API | 주요 기준 |
| --- | --- |
| 기업 목록 | keyword는 기업명 또는 카테고리 부분 일치, category는 정확히 일치. 동시 요청은 AND. sortBy: funding(기본), revenue, employees, createdAt; order 기본 desc |
| 주변 순위 | sortBy: revenue(기본), employees; order 기본 desc. 전체 RANK 계산 후 내 기업 포함 최대 5개, 한쪽 부족 시 반대쪽 보충. 카운트 증가 없음 |
| 비교 확정 | myCompanyId 및 targetCompanyIds(1~5개, 중복·내 기업 제외). 모든 기업 존재 확인 후 트랜잭션으로 내 기업 myCompareCount, 각 대상 compareCount 증가. funding 내림차순 RANK 반환. 실패 시 롤백 |
| 비교 현황 | sortBy: compareCount(기본), myCompareCount; order 기본 desc |
| 투자 현황 | sortBy: virtualInvestment(기본), funding; order 기본 desc. 투자 없는 기업 포함, 모의 투자 합계는 "0". 전체 기업 RANK 계산 후 페이지네이션 |
| 기업별 투자 내역 | createdAt 내림차순, id 오름차순. totalCount는 해당 기업의 투자 기록 수 |
| 투자 등록 | investorName trim 1~100자, amount 양의 정수 문자열, comment trim 1~1000자, password 4~20자, passwordConfirm 일치 |
| 투자 수정·삭제 | 기존 비밀번호 검증, 수정은 comment만 허용, 삭제는 hard delete |
| 뉴스 | Path/Query/Body 없음, 최신순 최대 4개, 페이지네이션 및 totalCount 없음, DB 저장 없음 |

비교 결과와 선택 ID, 시각은 성공 후 프론트엔드 localStorage에 저장합니다. 동일 조합 재확정은 새 비교로 집계하며 로컬 이력 삭제는 서버 카운트를 감소시키지 않습니다.

### 5-3. 요청 처리 계층

```mermaid
flowchart TD
    A[HTTP Request] --> B[Router]
    B --> C[Superstruct / validate]
    C --> D[Controller]
    D --> E[Service]
    E --> F[Prisma / PostgreSQL 또는 외부 API]
    F --> E
    E --> D
    D --> G[공통 response / JSON]
    C -. 검증 오류 .-> H[errorHandler]
    E -. 처리 오류 .-> H
    H --> G
```

| 계층 | 담당 역할 |
| --- | --- |
| Router | 경로, Method 및 검증·Controller 연결 |
| Superstruct / Middleware | params, query, body 검증 및 `req.validated` 저장 |
| Controller | 검증된 데이터를 Service에 전달하고 공통 응답 반환 |
| Service | 비즈니스 규칙, Prisma 쿼리, 트랜잭션, 외부 API 호출 |
| Exceptions / Utils | 공통 오류 및 응답·페이지네이션·직렬화 처리 |

Service의 501 예외는 실제 기능 구현 시 교체합니다. 기존 Controller 인자와 공통 응답 형식을 유지하고, 변경이 필요하면 관련 담당자와 협의합니다. 금액 입력은 API에서는 문자열이며 현재 검증 계층에서 내부 BigInt로 변환하는 방식이 적용되어 있으므로 Service 작성 시 실제 Struct를 확인합니다.

### 5-4. 오류 및 보안

| HTTP | 대표 의미 |
| --- | --- |
| 400 | VALIDATION_ERROR |
| 403 | 투자 비밀번호 불일치 |
| 404 | 기업/투자 기록 또는 API 경로 없음 |
| 429 | 요청 빈도 제한 (구현 예정) |
| 500 | INTERNAL_ERROR |
| 501 | NOT_IMPLEMENTED (현재 스캐폴드) |
| 502 | 뉴스 외부 API 실패 (구현 예정) |
| 504 | 뉴스 외부 API 시간 초과 (구현 예정) |

상세 error.code는 최종 명세를 따릅니다. 비교의 RATE_LIMITED와 뉴스의 RATE_LIMIT_EXCEEDED는 명세상 표기가 다르므로 임의로 통합하지 않습니다. 투자 비밀번호는 bcrypt로 해싱하고 원문·확인값·해시를 응답 및 로그에서 제외합니다. bcrypt 입력 길이 제한(UTF-8 72바이트)도 확인합니다. 배포에서는 HTTPS를 사용하고 비밀번호는 Body로만 전달합니다. 요청 빈도 제한, 해싱·검증의 실제 동작은 기능 구현 후 테스트해야 합니다.

### 5-5. 뉴스 외부 연동 (보류)

`GET /news`의 Router/Controller/Service 뼈대만 존재합니다. 명세상 NAVER API HUB 뉴스 검색, query=스타트업, display=4, start=1, sort=date, format=json을 사용하도록 계획되어 있습니다. 인증키는 서버 환경변수에만 보관합니다. 외부 요청 제한 시간 5초는 제안값이며, 실제 인증키 발급·호출·URL 검증·HTML 제거·엔티티 디코딩·오류 매핑은 별도 구현 및 검증합니다. 뉴스 결과는 title, description, link, originalLink, publishedAt 필드를 반환하도록 구현합니다.

## 6. 실행 명령어 및 테스트

| 명령어 | 역할 |
| --- | --- |
| npm ci | lockfile 기준 설치 |
| npm run dev | 개발 서버 및 변경 감지 |
| npm start | 서버 실행 |
| npm run db:up | PostgreSQL 실행 |
| npm run db:down | 컨테이너 종료(볼륨 유지) |
| npm run db:status | 컨테이너 상태 |
| npm run db:logs | PostgreSQL 로그 |
| npm run db:board:setup | 게시판 DB 동기화 및 Client 생성 |
| npm run prisma:generate | Client 생성 |
| npm run prisma:pull | DB 구조 introspection |
| npm run prisma:validate | Schema 검사 |
| npm run prisma:format | Schema 정렬 |
| npm run prisma:studio | DB 관리 UI |

현재 백엔드 package.json에는 별도 lint/test/build 스크립트가 없습니다. 사전작업에서 Docker/Prisma/health/DB/정적 이미지 및 정상 GET 501, 대표 오류 400/404를 확인했습니다(팀장 확인 기준). POST/PATCH/DELETE Body 검증과 실제 CRUD·트랜잭션·보안 테스트는 남아 있습니다. Postman Collection은 기존 파일을 제거한 상태이며 새 명세 기준으로 재구성 예정입니다. 변경 테스트는 격리 DB 또는 폐기 가능한 테스트 데이터로 수행합니다.

## 7. Git 협업 가이드 (팀 합의안)

프론트엔드와 백엔드 저장소를 분리하고 페이지별 Vertical Slice 방식으로 담당 기능의 FE/BE를 함께 구현합니다. develop 중심 협업을 기본안으로 사용하며 저장소 설정은 팀 합의 후 확정합니다.

```bash
git switch develop
git pull --ff-only origin develop
git switch -c feat/company-list
# 구현 및 테스트 후 필요한 파일만 stage, commit
git push -u origin feat/company-list
```

기능 브랜치에서 develop 대상으로 PR을 생성합니다. 리뷰 후 develop에 병합하고 최종 통합 검증을 거친 뒤 develop을 main에 병합합니다. 브랜치 보호 및 리뷰 인원은 팀 규칙으로 확정합니다. 공통 API·DB·유틸리티 변경은 사전 공유합니다.

## 8. 파일 공유 및 배포

- 공유: 소스, SQL, Schema, Compose, .env.example, package.json, package-lock.json, 기업 이미지.
- 제외: 실제 .env, 인증키, node_modules, generated, 로그, OS 임시 파일.
- Git 업로드 전 실제 staged 파일과 비밀정보 포함 여부를 확인합니다.
- Render 배포 예정이며 관리형 PostgreSQL에 DDL 및 초기 기업 DML을 적용하는 방안을 사용합니다. 개발용 모의 투자 DML은 운영 DB에 자동 적용하지 않습니다.
- 배포 환경의 DATABASE_URL, CLIENT_URL, 뉴스 인증정보를 설정하고 Prisma Client를 생성합니다. 실제 빌드/시작 명령, 배포 URL 및 DB 초기화 방식은 배포 단계에서 검증·확정합니다.

프론트엔드 저장소 및 배포 URL: 생성 후 추가 예정.
