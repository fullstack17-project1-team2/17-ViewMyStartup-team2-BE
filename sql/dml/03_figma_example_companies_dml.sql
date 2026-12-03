-- ==========================================
-- View My Startup (VMS)
-- 03. Figma 화면 재현용 기업 데이터
-- 기존 로컬 DB에도 반복 적용할 수 있도록 이름 중복을 방지합니다.
-- 지표는 화면 및 기능 확인을 위한 개발용 예시 값입니다.
-- ==========================================

BEGIN;

INSERT INTO companies (name, description, category, logo_url, funding, revenue, employees)
SELECT source.name, source.description, source.category, NULL, source.funding, source.revenue, source.employees
FROM (VALUES
    ('코드잇', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '에듀테크', 12000000000::BIGINT, 5000000000::BIGINT, 95),
    ('팀스파르타', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '에듀테크', 15000000000::BIGINT, 7000000000::BIGINT, 130),
    ('스파르타코딩클럽', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '에듀테크', 15000000000::BIGINT, 7000000000::BIGINT, 130),
    ('코드스테이츠', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '에듀테크', 10000000000::BIGINT, 4200000000::BIGINT, 80),
    ('블루코드', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '기계장비', 8000000000::BIGINT, 3500000000::BIGINT, 55),
    ('씨코드', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '솔루션', 6000000000::BIGINT, 2400000000::BIGINT, 42),
    ('에어코드', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '솔루션', 7000000000::BIGINT, 3100000000::BIGINT, 48),
    ('엔코드', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '전자상거래', 5000000000::BIGINT, 2600000000::BIGINT, 36),
    ('엘리스', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '에듀테크', 13000000000::BIGINT, 6200000000::BIGINT, 110),
    ('밀당PT', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '에듀테크', 9000000000::BIGINT, 4800000000::BIGINT, 70),
    ('매스프레소', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '에듀테크', 18000000000::BIGINT, 8500000000::BIGINT, 150),
    ('뤼이드', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '에듀테크', 16000000000::BIGINT, 7400000000::BIGINT, 125),
    ('코딧', 'Figma 화면 재현을 위한 개발용 예시 기업입니다.', '에듀테크', 7500000000::BIGINT, 3300000000::BIGINT, 50)
) AS source(name, description, category, funding, revenue, employees)
WHERE NOT EXISTS (
    SELECT 1 FROM companies AS existing WHERE existing.name = source.name
);

COMMIT;
