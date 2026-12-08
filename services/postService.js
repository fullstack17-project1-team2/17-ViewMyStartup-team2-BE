import bcrypt from "bcrypt";

import prisma from "../config/prisma.js";
import ForbiddenException from "../exceptions/ForbiddenException.js";
import NotFoundException from "../exceptions/NotFoundException.js";
import { getPagination, getPaginationData } from "../utils/pagination.js";

export const POST_NOT_FOUND_MESSAGE = "게시글을 찾을 수 없습니다.";

// select: 필요한 필드만 DB에서 가져온다. passwordHash를 처음부터 조회하지 않으면
// 실수로 응답에 섞여 나갈 일이 없다.
// Prisma _count: 댓글 수를 컬럼에 따로 저장하면 댓글 등록·삭제 때마다 값을 맞춰야 하고
// 어긋날 수 있으므로, 조회할 때 실제 댓글을 세어 사용한다.
const postSelect = {
  id: true,
  title: true,
  content: true,
  authorName: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { comments: true } },
};

// 목록 응답에는 본문을 포함하지 않는다.
const { content: _content, ...postListSelect } = postSelect;

// Prisma의 _count를 API 필드명 commentCount로 바꾼다.
function toPostResponse({ _count, createdAt, updatedAt, ...post }) {
  return { ...post, commentCount: _count.comments, createdAt, updatedAt };
}

// bcrypt: 비밀번호 원문은 저장하지 않고 단방향 해시(hash)만 저장한다.
// 10은 salt rounds이며 기존 투자 API와 같은 설정이다.
export function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

// 해시는 원문으로 되돌릴 수 없으므로, bcrypt.compare로 입력값이 맞는지만 확인한다.
export async function verifyPassword(password, passwordHash) {
  const isMatch = await bcrypt.compare(password, passwordHash);

  if (!isMatch) {
    throw new ForbiddenException(
      "비밀번호가 일치하지 않습니다.",
      "INVALID_PASSWORD",
    );
  }
}

// Prisma P2025: 수정·삭제할 행이 없을 때 발생한다.
// 존재 확인 직후 다른 요청이 먼저 삭제할 수도 있으므로 404로 바꿔 알려준다.
function toPostNotFound(error) {
  return error?.code === "P2025"
    ? new NotFoundException(POST_NOT_FOUND_MESSAGE)
    : error;
}

// LIKE 와일드카드 이스케이핑(escaping)
// Prisma contains는 SQL의 ILIKE 검색이 되는데, ILIKE에서 %는 "아무 글자 여러 개",
// _는 "아무 글자 하나"를 뜻한다. 앞에 \를 붙여 일반 문자로 검색되게 한다.
// \ 자체도 대상이며, 한 번의 replace로 처리해야 방금 붙인 \가 다시 바뀌지 않는다.
function escapeLikePattern(keyword) {
  return keyword.replace(/[\\%_]/g, "\\$&");
}

// 1. 게시글 목록 조회
export async function getPosts(query) {
  const { page, size, keyword, sortBy, order } = query;

  // skip이 안전한 정수가 아니거나 DB가 받는 범위(2147483647)를 넘으면
  // 잘못된 값으로 조회하지 않도록 getPagination이 400으로 거절한다.
  const { skip, take } = getPagination(page, size);

  // 검색어는 양끝 공백만 제거한다. 중간 공백은 검색어의 일부다.
  const trimmedKeyword = keyword?.trim();
  const pattern = trimmedKeyword && escapeLikePattern(trimmedKeyword);

  // 목록과 totalCount가 어긋나지 않도록 같은 where 조건을 사용한다.
  const where = pattern
    ? {
        OR: [
          { title: { contains: pattern, mode: "insensitive" } },
          { content: { contains: pattern, mode: "insensitive" } },
        ],
      }
    : {};

  // 관계 개수 정렬: 페이지를 자른 뒤 정렬하면 전체 순서가 틀리므로,
  // 댓글 수 정렬도 DB에서 먼저 하고 그 결과에 skip/take를 적용한다.
  const primaryOrder =
    sortBy === "commentCount"
      ? { comments: { _count: order } }
      : { [sortBy]: order };

  const [posts, totalCount] = await Promise.all([
    prisma.post.findMany({
      where,
      // 동률 정렬: 값이 같은 글의 순서가 매번 달라지면 페이지 사이에서
      // 글이 중복되거나 빠질 수 있으므로 id를 두 번째 기준으로 둔다.
      orderBy: [primaryOrder, { id: "asc" }],
      skip,
      take,
      select: postListSelect,
    }),
    prisma.post.count({ where }),
  ]);

  return getPaginationData(posts.map(toPostResponse), totalCount);
}

// 2. 게시글 상세 조회 (조회수 1 증가)
export async function getPostDetail(postId) {
  try {
    // Atomic Increment: 현재 조회수를 읽고 1을 더해 저장하면 동시 요청에서
    // 증가분이 덮어써질 수 있으므로, DB에서 직접 1을 더한다.
    // Post.updatedAt에는 @updatedAt이 없어 조회수만 바뀌고 수정 일시는 유지된다.
    const post = await prisma.post.update({
      where: { id: postId },
      data: { viewCount: { increment: 1 } },
      select: postSelect,
    });

    return toPostResponse(post);
  } catch (error) {
    throw toPostNotFound(error);
  }
}

// 3. 게시글 등록
export async function createPost(data) {
  const { title, content, authorName, password } = data;
  const passwordHash = await hashPassword(password);

  const post = await prisma.post.create({
    data: { title, content, authorName, passwordHash },
    select: postSelect,
  });

  return toPostResponse(post);
}

// 4. 게시글 수정
export async function updatePost(postId, data) {
  const { title, content, password } = data;

  const existing = await prisma.post.findUnique({
    where: { id: postId },
    select: { ...postSelect, passwordHash: true },
  });

  if (!existing) {
    throw new NotFoundException(POST_NOT_FOUND_MESSAGE);
  }

  // 변경 사항이 없어도 비밀번호는 반드시 먼저 확인한다.
  const { passwordHash, ...post } = existing;
  await verifyPassword(password, passwordHash);

  const changes = {};

  if (title !== undefined && title !== post.title) {
    changes.title = title;
  }

  if (content !== undefined && content !== post.content) {
    changes.content = content;
  }

  // 동일 내용 수정: 바뀐 것이 없으면 DB를 업데이트하지 않는다.
  // 불필요한 쓰기를 막고, 수정 일시가 이유 없이 바뀌지 않게 한다.
  if (Object.keys(changes).length === 0) {
    return toPostResponse(post);
  }

  try {
    const updatedPost = await prisma.post.update({
      where: { id: postId },
      // updatedAt: 조회수 증가와 구분하기 위해 내용이 바뀔 때만 직접 갱신한다.
      data: { ...changes, updatedAt: new Date() },
      select: postSelect,
    });

    return toPostResponse(updatedPost);
  } catch (error) {
    throw toPostNotFound(error);
  }
}

// 5. 게시글 삭제
export async function deletePost(postId, password) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { passwordHash: true },
  });

  if (!post) {
    throw new NotFoundException(POST_NOT_FOUND_MESSAGE);
  }

  await verifyPassword(password, post.passwordHash);

  try {
    // CASCADE: 댓글 FK에 ON DELETE CASCADE가 있어 게시글만 지우면
    // DB가 연결된 댓글을 함께 지운다. 댓글을 하나씩 삭제할 필요가 없다.
    await prisma.post.delete({
      where: { id: postId },
      select: { id: true },
    });
  } catch (error) {
    throw toPostNotFound(error);
  }
}
