-- ==========================================
-- View My Startup (VMS)
-- 05_comment_dml.sql
-- 개발용 댓글 데이터 삽입 (74개)
-- DBMS: PostgreSQL
-- 테스트 비밀번호: test1234
-- 운영환경 실행 금지 / 초기 개발 DB에서 1회 실행
-- ==========================================

BEGIN;



-- 게시글 제목과 작성자명으로 연결하며, 대상 게시글은 각각 정확히 1개여야 함.
CREATE TEMP TABLE board_seed_plan (title TEXT, author_name TEXT, comment_count INTEGER) ON COMMIT DROP;
INSERT INTO board_seed_plan VALUES
    ('초기 스타트업 투자 기준이 궁금합니다', '스타트업탐험가_1', 0),
    ('AI 서비스의 수익 모델', '스타트업탐험가_2', 6),
    ('창업 아이디어 검증 방법', '스타트업탐험가_3', 5),
    ('핀테크 시장 전망', '스타트업탐험가_4', 0),
    ('팀원 모집 시 중요한 점', '스타트업탐험가_5', 4),
    ('정부 지원 사업 경험 공유', '스타트업탐험가_6', 6),
    ('서비스 출시 전 체크리스트', '스타트업탐험가_7', 5),
    ('고객 인터뷰 어떻게 하시나요', '스타트업탐험가_8', 2),
    ('스타트업 재무제표 읽는 법', '스타트업탐험가_9', 2),
    ('구독형 서비스 가격 고민', '스타트업탐험가_10', 0),
    ('친환경 스타트업 이야기', '스타트업탐험가_11', 4),
    ('개발자와 기획자의 협업', '스타트업탐험가_12', 3),
    ('초기 마케팅 채널 추천', '스타트업탐험가_13', 1),
    ('투자 유치 준비 과정', '스타트업탐험가_14', 4),
    ('헬스케어 서비스의 가능성', '스타트업탐험가_15', 4),
    ('실패한 프로젝트에서 배운 점', '스타트업탐험가_16', 4),
    ('작은 팀의 업무 관리', '스타트업탐험가_17', 4),
    ('해외 시장 진출 고민', '스타트업탐험가_18', 6),
    ('모의 투자 후기', '스타트업탐험가_19', 5),
    ('이번 주 스타트업 뉴스', '스타트업탐험가_20', 5),
    ('자유롭게 인사 나눠요', '스타트업탐험가_21', 4);

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM board_seed_plan s LEFT JOIN posts p
        ON p.title = s.title AND p.author_name = s.author_name
        GROUP BY s.title, s.author_name HAVING COUNT(p.id) <> 1
    ) THEN
        RAISE EXCEPTION 'Seed posts missing or duplicated';
    END IF;
    IF EXISTS (SELECT 1 FROM comments c JOIN posts p ON p.id = c.post_id JOIN board_seed_plan s ON p.title = s.title AND p.author_name = s.author_name) THEN
        RAISE EXCEPTION 'Seed posts already have comments';
    END IF;
END $$;

INSERT INTO comments (post_id, content, author_name, password_hash, created_at, updated_at)
SELECT p.id,
    (ARRAY['좋은 주제네요. 저도 궁금했습니다.', '실제 사례도 찾아보면 도움이 될 것 같아요.', '경험을 공유해 주셔서 감사합니다.', '다른 관점에서도 생각해 보면 좋겠습니다.', '작게 시작해서 검증하는 방법을 추천합니다.', '앞으로의 이야기도 기대하겠습니다.'])[n],
    '테스트댓글_' || p.id || '_' || n,
    '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty',
    p.created_at + n * INTERVAL '1 hour',
    p.created_at + n * INTERVAL '1 hour'
FROM board_seed_plan s JOIN posts p ON p.title = s.title AND p.author_name = s.author_name
CROSS JOIN LATERAL generate_series(1, s.comment_count) AS g(n);

UPDATE posts p SET comment_count = (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id)
FROM board_seed_plan s WHERE p.title = s.title AND p.author_name = s.author_name;

COMMIT;
