// ==========================================
// View My Startup (VMS)
// 자유게시판 DB 동기화 (로컬 Docker PostgreSQL 전용)
// 실행: npm run db:board:setup
//
// - 기존 데이터는 수정하거나 삭제하지 않음
// - 동시에 여러 세션에서 실행하지 않음
// ==========================================

import "dotenv/config";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const ROOT_DIR = fileURLToPath(new URL("..", import.meta.url));
const SERVICE = "postgres";

const DDL_FILES = ["sql/ddl/03_post_ddl.sql", "sql/ddl/04_comment_ddl.sql"];
const POST_DML_FILE = "sql/dml/04_post_dml.sql";
const COMMENT_DML_FILE = "sql/dml/05_comment_dml.sql";

// DDL 파일 기준의 예상 테이블 구조
// 컬럼: [이름, 타입, NOT NULL, identity, 기본값]
const EXPECTED_TABLES = {
  posts: {
    columns: [
      ["id", "integer", true, "a", null],
      ["title", "character varying(50)", true, "", null],
      ["content", "text", true, "", null],
      ["author_name", "character varying(100)", true, "", null],
      ["password_hash", "text", true, "", null],
      ["view_count", "integer", true, "", "0"],
      ["comment_count", "integer", true, "", "0"],
      ["created_at", "timestamp with time zone", true, "", "now()"],
      ["updated_at", "timestamp with time zone", true, "", "now()"],
    ],
    constraints: [
      "p pk_posts (id)",
      "c ck_posts_id",
      "c ck_posts_title",
      "c ck_posts_content",
      "c ck_posts_author_name",
      "c ck_posts_password_hash",
      "c ck_posts_view_count",
      "c ck_posts_comment_count",
    ],
  },
  comments: {
    columns: [
      ["id", "integer", true, "a", null],
      ["post_id", "integer", true, "", null],
      ["content", "text", true, "", null],
      ["author_name", "character varying(100)", true, "", null],
      ["password_hash", "text", true, "", null],
      ["created_at", "timestamp with time zone", true, "", "now()"],
      ["updated_at", "timestamp with time zone", true, "", "now()"],
    ],
    constraints: [
      "p pk_comments (id)",
      // c = CASCADE (ON UPDATE, ON DELETE 순서)
      "f fk_comments_post_id (post_id) posts (id) c c",
      "c ck_comments_id",
      "c ck_comments_post_id",
      "c ck_comments_content",
      "c ck_comments_author_name",
      "c ck_comments_password_hash",
    ],
  },
};

// 테이블 구조 조회 (읽기 전용)
const TABLE_INFO_SQL = `
SELECT COALESCE(json_object_agg(t.relname, json_build_object(
  'kind', t.relkind,
  'columns', (
    SELECT json_agg(json_build_array(
      a.attname,
      format_type(a.atttypid, a.atttypmod),
      a.attnotnull,
      a.attidentity,
      pg_get_expr(d.adbin, d.adrelid)
    ))
    FROM pg_attribute a
    LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
    WHERE a.attrelid = t.oid AND a.attnum > 0 AND NOT a.attisdropped
  ),
  'constraints', (
    SELECT json_agg(json_build_object(
      'type', k.contype,
      'name', k.conname,
      'columns', (
        SELECT string_agg(a.attname, ',') FROM pg_attribute a
        WHERE a.attrelid = k.conrelid AND a.attnum = ANY (k.conkey)
      ),
      'refTable', (SELECT r.relname FROM pg_class r WHERE r.oid = k.confrelid),
      'refColumns', (
        SELECT string_agg(a.attname, ',') FROM pg_attribute a
        WHERE a.attrelid = k.confrelid AND a.attnum = ANY (k.confkey)
      ),
      'onUpdate', k.confupdtype,
      'onDelete', k.confdeltype
    ))
    FROM pg_constraint k
    WHERE k.conrelid = t.oid AND k.contype IN ('p', 'f', 'c', 'u', 'x')
  )
)), '{}'::json)
FROM pg_class t
JOIN pg_namespace n ON n.oid = t.relnamespace
WHERE n.nspname = 'public'
  AND t.relname IN ('companies', 'investments', 'posts', 'comments');
`;

const ROW_COUNT_SQL = `
SELECT json_build_object(
  'posts', (SELECT COUNT(*) FROM public.posts),
  'comments', (SELECT COUNT(*) FROM public.comments)
);
`;

// 사용자에게 안내하고 종료하는 오류
class SetupError extends Error {}

// 호스트 셸을 거치지 않고 명령 실행 (인자는 배열로 전달)
function run(command, args, options = {}) {
  return spawnSync(command, args, {
    cwd: ROOT_DIR,
    encoding: "utf8",
    ...options,
  });
}

function docker(args, failMessage, options) {
  const result = run("docker", args, options);

  if (result.error || result.status !== 0) {
    const detail = (result.stderr || result.error?.message || "").trim();
    throw new SetupError(detail ? `${failMessage}\n${detail}` : failMessage);
  }

  return result.stdout.trim();
}

// 컨테이너 내부 psql에 SQL을 표준 입력으로 전달
// 접속 계정과 DB명은 컨테이너의 환경변수를 사용
function psql(sql, failMessage) {
  return docker(
    [
      "compose",
      "exec",
      "-T",
      "-e",
      "PGCLIENTENCODING=UTF8",
      "-e",
      "PGOPTIONS=-c search_path=public",
      SERVICE,
      "sh",
      "-c",
      'exec psql -X -q -A -t -v ON_ERROR_STOP=1 -v VERBOSITY=terse -U "$POSTGRES_USER" -d "$POSTGRES_DB"',
    ],
    failMessage,
    { input: sql },
  );
}

function readSql(file) {
  return readFileSync(new URL(`../${file}`, import.meta.url), "utf8").replace(
    /^﻿/,
    "",
  );
}

// 1. Docker 및 Docker Compose 확인 (로컬 Docker만 허용)
function checkDocker() {
  docker(["--version"], "Docker를 찾을 수 없습니다. Docker를 설치해 주세요.");
  docker(["compose", "version"], "Docker Compose를 사용할 수 없습니다.");

  const endpoints = [
    process.env.DOCKER_HOST,
    docker(
      ["context", "inspect", "--format", "{{.Endpoints.docker.Host}}"],
      "Docker 접속 대상을 확인할 수 없습니다.",
    ),
  ].filter(Boolean);

  const isLocal = endpoints.every(
    (endpoint) =>
      endpoint.startsWith("unix://") || endpoint.startsWith("npipe://"),
  );

  if (!isLocal) {
    throw new SetupError(
      "로컬 Docker가 아닌 대상이 설정되어 있어 중단합니다. DOCKER_HOST 및 docker context를 확인해 주세요.",
    );
  }

  docker(
    ["version", "--format", "{{.Server.Version}}"],
    "Docker가 실행 중이 아닙니다. Docker를 실행한 뒤 npm run db:up 을 실행해 주세요.",
  );
}

// 2. PostgreSQL 컨테이너 실행 및 준비 상태 확인
async function checkContainer() {
  const guide = "npm run db:up 실행 후 npm run db:status 로 확인해 주세요.";
  const containerId = docker(
    ["compose", "ps", "-q", "--status", "running", SERVICE],
    `PostgreSQL 컨테이너 상태를 확인할 수 없습니다. ${guide}`,
  );

  if (!containerId) {
    throw new SetupError(`PostgreSQL 컨테이너가 실행 중이 아닙니다. ${guide}`);
  }

  for (let attempt = 1; attempt <= 15; attempt += 1) {
    const result = run("docker", [
      "compose",
      "exec",
      "-T",
      SERVICE,
      "sh",
      "-c",
      'pg_isready -h 127.0.0.1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"',
    ]);

    if (result.status === 0) {
      return;
    }

    await sleep(2000);
  }

  throw new SetupError(`PostgreSQL이 준비되지 않았습니다. ${guide}`);
}

// 3. DATABASE_URL이 위 컨테이너를 가리키는지 확인 (접속 정보는 출력하지 않음)
function checkDatabaseUrl() {
  let url;

  try {
    url = new URL(process.env.DATABASE_URL);
  } catch {
    throw new SetupError(
      ".env의 DATABASE_URL이 없거나 형식이 올바르지 않습니다.",
    );
  }

  const publishedPort = docker(
    ["compose", "port", SERVICE, "5432"],
    "PostgreSQL 컨테이너의 포트를 확인할 수 없습니다.",
  )
    .split(":")
    .pop();
  const containerUser = docker(
    ["compose", "exec", "-T", SERVICE, "printenv", "POSTGRES_USER"],
    "컨테이너의 DB 설정을 확인할 수 없습니다.",
  );
  const containerDb = docker(
    ["compose", "exec", "-T", SERVICE, "printenv", "POSTGRES_DB"],
    "컨테이너의 DB 설정을 확인할 수 없습니다.",
  );

  const checks = {
    프로토콜: ["postgresql:", "postgres:"].includes(url.protocol),
    "호스트(localhost)": ["localhost", "127.0.0.1"].includes(url.hostname),
    포트: (url.port || "5432") === publishedPort,
    계정: decodeURIComponent(url.username) === containerUser,
    DB명: decodeURIComponent(url.pathname.slice(1)) === containerDb,
    "스키마(public)": (url.searchParams.get("schema") ?? "public") === "public",
    "접속 대상 덮어쓰기 옵션": !["host", "hostaddr", "port", "user", "dbname"]
      .some((key) => url.searchParams.has(key)),
  };

  const mismatches = Object.keys(checks).filter((key) => !checks[key]);

  if (mismatches.length > 0) {
    throw new SetupError(
      `DATABASE_URL이 로컬 Docker DB와 일치하지 않아 중단합니다.\n확인할 항목: ${mismatches.join(", ")}`,
    );
  }
}

function getTables() {
  return JSON.parse(psql(TABLE_INFO_SQL, "테이블 정보를 조회하지 못했습니다."));
}

function getRowCounts() {
  return JSON.parse(
    psql(ROW_COUNT_SQL, "게시판 데이터 수를 조회하지 못했습니다."),
  );
}

// 순서와 관계없이 같은 항목인지 비교
function isSameList(actual, expected) {
  const normalize = (list) => list.map((item) => JSON.stringify(item)).sort();

  return normalize(actual).join() === normalize(expected).join();
}

function describeConstraint(constraint) {
  const { type, name, columns, refTable, refColumns, onUpdate, onDelete } =
    constraint;

  if (type === "p") {
    return `p ${name} (${columns})`;
  }

  if (type === "f") {
    return `f ${name} (${columns}) ${refTable} (${refColumns}) ${onUpdate} ${onDelete}`;
  }

  return `${type} ${name}`;
}

// 게시판 테이블 구조가 DDL과 같은지 확인
function checkBoardStructure(tables) {
  for (const [tableName, expected] of Object.entries(EXPECTED_TABLES)) {
    const table = tables[tableName];
    const isExpected =
      table.kind === "r" &&
      isSameList(table.columns ?? [], expected.columns) &&
      isSameList(
        (table.constraints ?? []).map(describeConstraint),
        expected.constraints,
      );

    if (!isExpected) {
      throw new SetupError(
        `${tableName} 테이블 구조가 DDL과 다릅니다. 자동으로 변경하지 않으니 팀에 확인해 주세요.`,
      );
    }
  }
}

// DDL 두 파일을 하나의 트랜잭션으로 적용
function applyDdl() {
  console.log("게시판 테이블을 생성합니다.");

  psql(
    ["BEGIN;", ...DDL_FILES.map(readSql), "COMMIT;"].join("\n"),
    "DDL 적용에 실패했습니다. 트랜잭션이 취소되어 게시판 테이블은 생성되지 않았습니다.",
  );
}

// DML은 파일 안의 BEGIN / COMMIT을 그대로 사용
function applySeed() {
  console.log("게시글 시드를 적용합니다.");
  psql(
    readSql(POST_DML_FILE),
    `${POST_DML_FILE} 적용에 실패하여 중단합니다. 댓글 DML은 실행하지 않았습니다.`,
  );

  console.log("댓글 시드를 적용합니다.");

  try {
    psql(readSql(COMMENT_DML_FILE), `${COMMENT_DML_FILE} 적용에 실패했습니다.`);
  } catch (error) {
    // 적용 상태를 확인한 뒤, 부분 적용이 확인된 경우에만 수동 실행 안내
    let counts;

    try {
      counts = getRowCounts();
    } catch {
      // 상태 조회까지 실패하면 원래 SQL 오류를 그대로 안내
      throw error;
    }

    const state = `현재 상태: 게시글 ${counts.posts}개, 댓글 ${counts.comments}개`;
    const guide =
      counts.posts > 0 && counts.comments === 0
        ? `게시글 시드만 적용된 상태입니다. 게시글 DML은 다시 실행하지 마세요.\n오류 원인을 해결한 뒤 ${COMMENT_DML_FILE} 파일만 한 번 실행해 주세요.`
        : "자동으로 복구하지 않으니 데이터 상태를 확인해 주세요.";

    throw new SetupError(`${error.message}\n${state}\n${guide}`);
  }
}

// 4~7. DB 상태 확인 및 필요한 SQL 적용
function syncBoardTables() {
  let tables = getTables();

  if (tables.companies?.kind !== "r" || tables.investments?.kind !== "r") {
    throw new SetupError(
      "기존 companies, investments 테이블이 없습니다. DB 초기화 상태를 확인해 주세요.",
    );
  }

  if (Boolean(tables.posts) !== Boolean(tables.comments)) {
    throw new SetupError(
      "posts, comments 중 하나만 존재합니다. 자동으로 변경하지 않으니 DB 상태를 확인해 주세요.",
    );
  }

  if (!tables.posts) {
    applyDdl();
    tables = getTables();
  }

  checkBoardStructure(tables);

  const counts = getRowCounts();

  if (counts.posts === 0 && counts.comments === 0) {
    applySeed();
  } else if (counts.posts > 0 && counts.comments === 0) {
    console.warn(
      [
        "[경고] 게시글은 있지만 댓글이 0개입니다.",
        "  댓글 시드가 적용되지 않았을 수도 있고, 정상적인 사용자 데이터일 수도 있습니다.",
        "  데이터는 변경하지 않고 DDL/DML 적용을 생략합니다. (README 4-4 참고)",
      ].join("\n"),
    );
  } else if (counts.posts > 0) {
    console.log("게시판 데이터가 이미 있어 DDL/DML 적용을 생략합니다.");
  } else {
    throw new SetupError(
      "데이터 상태를 안전하게 판단할 수 없어 중단합니다. DB 상태를 확인해 주세요.",
    );
  }

  const result = getRowCounts();
  console.log(`게시글 ${result.posts}개, 댓글 ${result.comments}개`);
}

// 8~9. Prisma Validate 및 Client 생성
// npm.cmd 대신 node로 npm을 실행하여 Windows, macOS에서 동일하게 동작
function runNpmScript(script) {
  const result = run(
    process.execPath,
    [process.env.npm_execpath, "run", script],
    { stdio: "inherit" },
  );

  if (result.status !== 0) {
    throw new SetupError(
      `${script} 실행에 실패했습니다. DB 확인은 끝났으므로 원인을 해결한 뒤 다시 실행해 주세요.`,
    );
  }
}

async function main() {
  // SQL 적용 전에 확인
  if (!process.env.npm_execpath) {
    throw new SetupError("npm run db:board:setup 명령으로 실행해 주세요.");
  }

  checkDocker();
  await checkContainer();
  checkDatabaseUrl();
  syncBoardTables();
  runNpmScript("prisma:validate");
  runNpmScript("prisma:generate");

  console.log(
    "게시판 DB 동기화가 완료되었습니다. 백엔드 서버를 재시작해 주세요.",
  );
}

try {
  await main();
} catch (error) {
  const message = error instanceof SetupError ? error.message : error.stack;
  console.error(`[중단] ${message}`);
  process.exitCode = 1;
}
