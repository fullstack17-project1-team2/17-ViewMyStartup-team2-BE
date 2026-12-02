-- ==========================================
-- View My Startup (VMS)
-- 02. Investment DDL
-- 기업별 모의 투자 기록 관리
-- ==========================================

CREATE TABLE investments (

    -- 1. 투자 기록 고유 식별자
    id INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,

    -- 2. 투자 대상 기업
    company_id INTEGER NOT NULL,

    -- 3. 모의 투자 정보
    investor_name VARCHAR(100) NOT NULL,
    amount BIGINT NOT NULL,
    comment TEXT NOT NULL,

    -- 4. 투자 비밀번호 해시
    password_hash TEXT NOT NULL,

    -- 5. 생성 및 수정 일시
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- 6. 기본키 제약조건
    CONSTRAINT pk_investments
        PRIMARY KEY (id),

    -- 7. 외래키 제약조건
    CONSTRAINT fk_investments_company_id
        FOREIGN KEY (company_id)
        REFERENCES companies (id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    -- 8. 식별자 검증
    CONSTRAINT ck_investments_id
        CHECK (id > 0),

    CONSTRAINT ck_investments_company_id
        CHECK (company_id > 0),

    -- 9. 모의 투자 정보 검증
    CONSTRAINT ck_investments_investor_name
        CHECK (TRIM(investor_name) <> ''),

    CONSTRAINT ck_investments_amount
        CHECK (amount > 0),

    CONSTRAINT ck_investments_comment
        CHECK (
            TRIM(comment) <> ''
            AND CHAR_LENGTH(comment) <= 1000
        ),

    -- 10. 비밀번호 해시 검증
    CONSTRAINT ck_investments_password_hash
        CHECK (TRIM(password_hash) <> '')
);