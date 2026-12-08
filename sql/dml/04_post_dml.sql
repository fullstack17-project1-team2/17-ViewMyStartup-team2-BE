-- ==========================================
-- View My Startup (VMS)
-- 04_post_dml.sql
-- 개발용 게시글 데이터 삽입 (21개)
-- DBMS: PostgreSQL
-- 테스트 비밀번호: test1234
-- 운영환경 실행 금지 / 초기 개발 DB에서 1회 실행
-- ==========================================

BEGIN;

-- 시드 게시글 중복 삽입 방지
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM posts AS p
        JOIN (VALUES
            ('초기 스타트업 투자 기준이 궁금합니다', '스타트업탐험가_1'),
            ('AI 서비스의 수익 모델', '스타트업탐험가_2'),
            ('창업 아이디어 검증 방법', '스타트업탐험가_3'),
            ('핀테크 시장 전망', '스타트업탐험가_4'),
            ('팀원 모집 시 중요한 점', '스타트업탐험가_5'),
            ('정부 지원 사업 경험 공유', '스타트업탐험가_6'),
            ('서비스 출시 전 체크리스트', '스타트업탐험가_7'),
            ('고객 인터뷰 어떻게 하시나요', '스타트업탐험가_8'),
            ('스타트업 재무제표 읽는 법', '스타트업탐험가_9'),
            ('구독형 서비스 가격 고민', '스타트업탐험가_10'),
            ('친환경 스타트업 이야기', '스타트업탐험가_11'),
            ('개발자와 기획자의 협업', '스타트업탐험가_12'),
            ('초기 마케팅 채널 추천', '스타트업탐험가_13'),
            ('투자 유치 준비 과정', '스타트업탐험가_14'),
            ('헬스케어 서비스의 가능성', '스타트업탐험가_15'),
            ('실패한 프로젝트에서 배운 점', '스타트업탐험가_16'),
            ('작은 팀의 업무 관리', '스타트업탐험가_17'),
            ('해외 시장 진출 고민', '스타트업탐험가_18'),
            ('모의 투자 후기', '스타트업탐험가_19'),
            ('이번 주 스타트업 뉴스', '스타트업탐험가_20'),
            ('자유롭게 인사 나눠요', '스타트업탐험가_21')
        ) AS s(title, author_name)
            ON p.title = s.title
            AND p.author_name = s.author_name
    ) THEN
        RAISE EXCEPTION 'Seed posts already exist';
    END IF;
END $$;

INSERT INTO posts (title, content, author_name, password_hash, view_count, comment_count, created_at, updated_at)
VALUES
    ('초기 스타트업 투자 기준이 궁금합니다', '초기 스타트업 투자 기준이 궁금합니다에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_1', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 67, 0, TIMESTAMPTZ '2026-11-10 09:00:00+09', TIMESTAMPTZ '2026-11-10 09:00:00+09'),
    ('AI 서비스의 수익 모델', 'AI 서비스의 수익 모델에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_2', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 146, 0, TIMESTAMPTZ '2026-11-11 09:00:00+09', TIMESTAMPTZ '2026-11-11 09:00:00+09'),
    ('창업 아이디어 검증 방법', '창업 아이디어 검증 방법에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_3', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 112, 0, TIMESTAMPTZ '2026-11-12 09:00:00+09', TIMESTAMPTZ '2026-11-12 09:00:00+09'),
    ('핀테크 시장 전망', '핀테크 시장 전망에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_4', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 151, 0, TIMESTAMPTZ '2026-11-13 09:00:00+09', TIMESTAMPTZ '2026-11-13 09:00:00+09'),
    ('팀원 모집 시 중요한 점', '팀원 모집 시 중요한 점에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_5', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 161, 0, TIMESTAMPTZ '2026-11-14 09:00:00+09', TIMESTAMPTZ '2026-11-14 09:00:00+09'),
    ('정부 지원 사업 경험 공유', '정부 지원 사업 경험 공유에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_6', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 100, 0, TIMESTAMPTZ '2026-11-15 09:00:00+09', TIMESTAMPTZ '2026-11-15 09:00:00+09'),
    ('서비스 출시 전 체크리스트', '서비스 출시 전 체크리스트에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_7', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 94, 0, TIMESTAMPTZ '2026-11-16 09:00:00+09', TIMESTAMPTZ '2026-11-16 09:00:00+09'),
    ('고객 인터뷰 어떻게 하시나요', '고객 인터뷰 어떻게 하시나요에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_8', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 17, 0, TIMESTAMPTZ '2026-11-17 09:00:00+09', TIMESTAMPTZ '2026-11-17 09:00:00+09'),
    ('스타트업 재무제표 읽는 법', '스타트업 재무제표 읽는 법에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_9', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 14, 0, TIMESTAMPTZ '2026-11-18 09:00:00+09', TIMESTAMPTZ '2026-11-18 09:00:00+09'),
    ('구독형 서비스 가격 고민', '구독형 서비스 가격 고민에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_10', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 132, 0, TIMESTAMPTZ '2026-11-19 09:00:00+09', TIMESTAMPTZ '2026-11-19 09:00:00+09'),
    ('친환경 스타트업 이야기', '친환경 스타트업 이야기에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_11', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 52, 0, TIMESTAMPTZ '2026-11-20 09:00:00+09', TIMESTAMPTZ '2026-11-20 09:00:00+09'),
    ('개발자와 기획자의 협업', '개발자와 기획자의 협업에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_12', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 122, 0, TIMESTAMPTZ '2026-11-21 09:00:00+09', TIMESTAMPTZ '2026-11-21 09:00:00+09'),
    ('초기 마케팅 채널 추천', '초기 마케팅 채널 추천에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_13', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 32, 0, TIMESTAMPTZ '2026-11-22 09:00:00+09', TIMESTAMPTZ '2026-11-22 09:00:00+09'),
    ('투자 유치 준비 과정', '투자 유치 준비 과정에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_14', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 183, 0, TIMESTAMPTZ '2026-11-23 09:00:00+09', TIMESTAMPTZ '2026-11-23 09:00:00+09'),
    ('헬스케어 서비스의 가능성', '헬스케어 서비스의 가능성에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_15', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 84, 0, TIMESTAMPTZ '2026-11-24 09:00:00+09', TIMESTAMPTZ '2026-11-24 09:00:00+09'),
    ('실패한 프로젝트에서 배운 점', '실패한 프로젝트에서 배운 점에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_16', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 23, 0, TIMESTAMPTZ '2026-11-25 09:00:00+09', TIMESTAMPTZ '2026-11-25 09:00:00+09'),
    ('작은 팀의 업무 관리', '작은 팀의 업무 관리에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_17', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 177, 0, TIMESTAMPTZ '2026-11-26 09:00:00+09', TIMESTAMPTZ '2026-11-26 09:00:00+09'),
    ('해외 시장 진출 고민', '해외 시장 진출 고민에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_18', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 17, 0, TIMESTAMPTZ '2026-11-27 09:00:00+09', TIMESTAMPTZ '2026-11-27 09:00:00+09'),
    ('모의 투자 후기', '모의 투자 후기에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_19', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 114, 0, TIMESTAMPTZ '2026-11-28 09:00:00+09', TIMESTAMPTZ '2026-11-28 09:00:00+09'),
    ('이번 주 스타트업 뉴스', '이번 주 스타트업 뉴스에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_20', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 198, 0, TIMESTAMPTZ '2026-11-29 09:00:00+09', TIMESTAMPTZ '2026-11-29 09:00:00+09'),
    ('자유롭게 인사 나눠요', '자유롭게 인사 나눠요에 대해 여러분의 경험과 의견을 듣고 싶습니다.', '스타트업탐험가_21', '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty', 81, 0, TIMESTAMPTZ '2026-11-30 09:00:00+09', TIMESTAMPTZ '2026-11-30 09:00:00+09');

COMMIT;
