import bcrypt from "bcrypt";

import prisma from "../config/prisma.js";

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

// Prisma의 _count를 API 필드명 commentCount로 바꾼다.
function toPostResponse({ _count, createdAt, updatedAt, ...post }) {
  return { ...post, commentCount: _count.comments, createdAt, updatedAt };
}

// bcrypt: 비밀번호 원문은 저장하지 않고 단방향 해시(hash)만 저장한다.
// 10은 salt rounds이며 기존 투자 API와 같은 설정이다.
export function hashPassword(password) {
  return bcrypt.hash(password, 10);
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
