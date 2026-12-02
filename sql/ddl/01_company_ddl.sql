-- ==========================================
-- View My Startup (VMS)
-- 01. Company DDL
-- 기업 정보 및 누적 비교 횟수 관리
-- ==========================================

CREATE TABLE companies (

    -- 1. 기업 고유 식별자
    id INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,

    -- 2. 기업 기본 정보
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,

    -- 3. 기업 주요 지표
    funding BIGINT NOT NULL,
    revenue BIGINT NOT NULL,
    employees INTEGER NOT NULL,

    -- 4. 기업 로고
    logo_url TEXT,

    -- 5. 누적 비교 횟수
    my_compare_count INTEGER NOT NULL DEFAULT 0,
    compare_count INTEGER NOT NULL DEFAULT 0,

    -- 6. 생성 및 수정 일시
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- 7. 기본키 제약조건
    CONSTRAINT pk_companies
        PRIMARY KEY (id),

    -- 8. 기업 기본 정보 검증
    CONSTRAINT ck_companies_id
        CHECK (id > 0),

    CONSTRAINT ck_companies_name
        CHECK (TRIM(name) <> ''),

    CONSTRAINT ck_companies_category
        CHECK (TRIM(category) <> ''),

    CONSTRAINT ck_companies_description
        CHECK (TRIM(description) <> ''),

    -- 9. 기업 주요 지표 검증
    CONSTRAINT ck_companies_funding
        CHECK (funding >= 0),

    CONSTRAINT ck_companies_revenue
        CHECK (revenue >= 0),

    CONSTRAINT ck_companies_employees
        CHECK (employees >= 0),

    -- 10. 누적 비교 횟수 검증
    CONSTRAINT ck_companies_my_compare_count
        CHECK (my_compare_count >= 0),

    CONSTRAINT ck_companies_compare_count
        CHECK (compare_count >= 0)
);