import prisma from "../config/prisma.js";
import NotFoundException from "../exceptions/NotFoundException.js";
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
