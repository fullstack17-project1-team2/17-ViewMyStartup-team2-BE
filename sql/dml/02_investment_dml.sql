-- ==========================================
-- View My Startup (VMS)
-- 02_investment_dml.sql
-- 개발용 모의 투자 데이터 삽입 (50개)
-- DBMS: PostgreSQL
-- 금액 단위: 원(KRW)
-- 테스트 비밀번호: test1234
-- 운영환경 실행 금지
-- ==========================================

BEGIN;

-- 1. 기업별 투자 기록 개수 설정
WITH investment_plan (company_name, investment_count) AS (
    VALUES
        ('뉴럴랩', 12),
        ('딥브레인랩', 8),
        ('핀브릿지', 6),
        ('머니플로우', 3),
        ('메디링크', 1),
        ('헬스웨이브', 0),
        ('마켓브릿지', 4),
        ('픽앤샵', 3),
        ('러닝웨이', 2),
        ('스킬업랩', 1),
        ('무브링크', 2),
        ('로드테크', 1),
        ('클라우드워크', 2),
        ('팀플로우', 1),
        ('크리에이트랩', 1),
        ('스토리웨이브', 0),
        ('그린퓨처', 2),
        ('에코사이클', 0),
        ('세이프넷랩', 1),
        ('제로가드', 0)
),

-- 2. 기업 정보와 투자 기록 연결
investment_data AS (
    SELECT
        c.id AS company_id,
        s.n AS investment_number
    FROM investment_plan AS p
    JOIN companies AS c
        ON c.name = p.company_name
    CROSS JOIN LATERAL
        generate_series(1, p.investment_count) AS s(n)
)

-- 3. 모의 투자 데이터 삽입
INSERT INTO investments (
    company_id,
    investor_name,
    amount,
    comment,
    password_hash,
    created_at,
    updated_at
)
SELECT
    company_id,

    -- 투자자 이름
    '테스트투자자_' || company_id || '_' || investment_number,

    -- 모의 투자 금액 (10억 원 단위)
investment_number * 1000000000::BIGINT,

    -- 투자 코멘트
    (ARRAY[
        '기업의 성장 가능성이 기대됩니다.',
        '장기적인 발전 가능성을 보고 투자합니다.',
        '서비스의 경쟁력이 인상적입니다.',
        '시장 확장 가능성이 높다고 판단했습니다.',
        '기술력과 사업 모델이 기대됩니다.'
    ])[1 + ((investment_number - 1) % 5)],

    -- bcrypt 비밀번호 해시
    '$2b$12$Ri4AlteI4O5VeKGM6Gtla.EkKbyg3b4dXnWMJi0UAO0I4b0e4d6ty',

    -- 투자 생성 일시
    NOW() - ((investment_number - 1) / 2) * INTERVAL '1 day',

    -- 투자 수정 일시
    NOW() - ((investment_number - 1) / 2) * INTERVAL '1 day'

FROM investment_data
ORDER BY company_id, investment_number;

COMMIT;