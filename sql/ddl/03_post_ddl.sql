-- ==========================================
-- View My Startup (VMS)
-- 03. Post DDL
-- 자유게시판 게시글 관리
-- ==========================================

CREATE TABLE posts (

    -- 1. 게시글 고유 식별자
    id INTEGER GENERATED ALWAYS AS IDENTITY NOT NULL,

    -- 2. 게시글 기본 정보
    title VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    author_name VARCHAR(100) NOT NULL,

    -- 3. 게시글 비밀번호 해시
    password_hash TEXT NOT NULL,

    -- 4. 조회수 및 댓글 수
    view_count INTEGER NOT NULL DEFAULT 0,
    comment_count INTEGER NOT NULL DEFAULT 0,

    -- 5. 생성 및 수정 일시
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- 6. 기본키 제약조건
    CONSTRAINT pk_posts
        PRIMARY KEY (id),

    -- 7. 식별자 검증
    CONSTRAINT ck_posts_id
        CHECK (id > 0),

    -- 8. 게시글 기본 정보 검증
    CONSTRAINT ck_posts_title
        CHECK (TRIM(title) <> ''),

    CONSTRAINT ck_posts_content
        CHECK (
            TRIM(content) <> ''
            AND CHAR_LENGTH(content) <= 5000
        ),

    CONSTRAINT ck_posts_author_name
        CHECK (TRIM(author_name) <> ''),

    -- 9. 비밀번호 해시 검증
    CONSTRAINT ck_posts_password_hash
        CHECK (TRIM(password_hash) <> ''),

    -- 10. 조회수 및 댓글 수 검증
    CONSTRAINT ck_posts_view_count
        CHECK (view_count >= 0),

    CONSTRAINT ck_posts_comment_count
        CHECK (comment_count >= 0)
);
