-- ==========================================
-- View My Startup (VMS)
-- 04. Comment DDL
-- 자유게시판 게시글별 댓글 관리
-- ==========================================

CREATE TABLE comments (

    -- 1. 댓글 고유 식별자
    id INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,

    -- 2. 댓글 대상 게시글
    post_id INTEGER NOT NULL,

    -- 3. 댓글 기본 정보
    content TEXT NOT NULL,
    author_name VARCHAR(100) NOT NULL,

    -- 4. 댓글 비밀번호 해시
    password_hash TEXT NOT NULL,

    -- 5. 생성 및 수정 일시
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- 6. 기본키 제약조건
    CONSTRAINT pk_comments
        PRIMARY KEY (id),

    -- 7. 외래키 제약조건
    CONSTRAINT fk_comments_post_id
        FOREIGN KEY (post_id)
        REFERENCES posts (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    -- 8. 식별자 검증
    CONSTRAINT ck_comments_id
        CHECK (id > 0),

    CONSTRAINT ck_comments_post_id
        CHECK (post_id > 0),

    -- 9. 댓글 기본 정보 검증
    CONSTRAINT ck_comments_content
        CHECK (
            TRIM(content) <> ''
            AND CHAR_LENGTH(content) <= 500
        ),

    CONSTRAINT ck_comments_author_name
        CHECK (TRIM(author_name) <> ''),

    -- 10. 비밀번호 해시 검증
    CONSTRAINT ck_comments_password_hash
        CHECK (TRIM(password_hash) <> '')
);
