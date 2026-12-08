import prisma from "../config/prisma.js";
import NotFoundException from "../exceptions/NotFoundException.js";
import { getPagination, getPaginationData } from "../utils/pagination.js";
import {
  POST_NOT_FOUND_MESSAGE,
  hashPassword,
} from "./postService.js";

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
