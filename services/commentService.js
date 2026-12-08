import prisma from "../config/prisma.js";
import NotFoundException from "../exceptions/NotFoundException.js";
import { getPagination, getPaginationData } from "../utils/pagination.js";
import {
  POST_NOT_FOUND_MESSAGE,
  hashPassword,
  verifyPassword,
} from "./postService.js";

const COMMENT_NOT_FOUND_MESSAGE = "댓글을 찾을 수 없습니다.";

// select: passwordHash를 뺀 응답용 필드만 가져온다.
const commentSelect = {
  id: true,
  postId: true,
  content: true,
  authorName: true,
  createdAt: true,
  updatedAt: true,
};

async function findPost(postId) {
  return prisma.post.findUnique({
    where: { id: postId },
    select: { id: true },
  });
}

// 비밀번호 확인에 필요한 해시까지 조회한다.
async function findCommentWithHash(commentId) {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { ...commentSelect, passwordHash: true },
  });

  if (!comment) {
    throw new NotFoundException(COMMENT_NOT_FOUND_MESSAGE);
  }

  return comment;
}

// Prisma P2025: 확인한 직후 다른 요청이 댓글(또는 게시글)을 삭제한 경우다.
function toCommentNotFound(error) {
  return error?.code === "P2025"
    ? new NotFoundException(COMMENT_NOT_FOUND_MESSAGE)
    : error;
}

// 1. 댓글 목록 조회
export async function getComments(postId, query) {
  const { page, size } = query;
  const { skip, take } = getPagination(page, size);

  // "게시글 없음(404)"과 "댓글 없음(빈 목록)"을 구분한다.
  if (!(await findPost(postId))) {
    throw new NotFoundException(POST_NOT_FOUND_MESSAGE);
  }

  const where = { postId };
  const [comments, totalCount] = await Promise.all([
    prisma.comment.findMany({
      where,
      // 작성 시각이 같아도 페이지 순서가 흔들리지 않도록 id를 함께 정렬한다.
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      skip,
      take,
      select: commentSelect,
    }),
    prisma.comment.count({ where }),
  ]);

  return getPaginationData(comments, totalCount);
}

// 2. 댓글 등록
export async function createComment(postId, data) {
  const { content, authorName, password } = data;

  if (!(await findPost(postId))) {
    throw new NotFoundException(POST_NOT_FOUND_MESSAGE);
  }

  const passwordHash = await hashPassword(password);

  try {
    return await prisma.comment.create({
      data: { postId, content, authorName, passwordHash },
      select: commentSelect,
    });
  } catch (error) {
    // Prisma P2003: 외래키(FK) 위반. 게시글을 확인한 뒤 저장하기 전에
    // 그 게시글이 삭제되면 발생한다. 다른 원인까지 404로 숨기지 않도록
    // 게시글이 정말 없어졌는지 다시 확인한다.
    if (error?.code === "P2003" && !(await findPost(postId))) {
      throw new NotFoundException(POST_NOT_FOUND_MESSAGE);
    }

    throw error;
  }
}

// 3. 댓글 수정
export async function updateComment(commentId, data) {
  const { content, password } = data;
  const { passwordHash, ...comment } = await findCommentWithHash(commentId);

  await verifyPassword(password, passwordHash);

  // 동일 내용 수정: update를 호출하면 @updatedAt이 수정 일시를 바꾸므로 생략한다.
  if (content === comment.content) {
    return comment;
  }

  try {
    // updatedAt은 Comment 모델의 @updatedAt이 자동으로 갱신한다.
    // 게시글은 수정하지 않으므로 게시글의 조회수와 수정 일시는 그대로다.
    return await prisma.comment.update({
      where: { id: commentId },
      data: { content },
      select: commentSelect,
    });
  } catch (error) {
    throw toCommentNotFound(error);
  }
}

// 4. 댓글 삭제
export async function deleteComment(commentId, password) {
  const { passwordHash } = await findCommentWithHash(commentId);

  await verifyPassword(password, passwordHash);

  try {
    await prisma.comment.delete({
      where: { id: commentId },
      select: { id: true },
    });
  } catch (error) {
    throw toCommentNotFound(error);
  }
}
