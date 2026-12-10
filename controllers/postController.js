import * as postService from "../services/postService.js";

import { successResponse, createdResponse } from "../utils/response.js";

// 1. 게시글 목록 조회
// GET /posts
export async function getPosts(req, res) {
  const query = req.validated.query;

  const result = await postService.getPosts(query);

  return successResponse(res, result, "게시글 조회에 성공했습니다.");
}

// 2. 게시글 상세 조회
// GET /posts/:postId
export async function getPostDetail(req, res) {
  const { postId } = req.validated.params;

  const result = await postService.getPostDetail(postId);

  return successResponse(res, result, "게시글 조회에 성공했습니다.");
}

// 3. 게시글 등록
// POST /posts
export async function createPost(req, res) {
  const data = req.validated.body;

  const result = await postService.createPost(data);

  return createdResponse(res, result, "게시글 등록에 성공했습니다.");
}

// 4. 게시글 수정
// PATCH /posts/:postId
export async function updatePost(req, res) {
  const { postId } = req.validated.params;
  const data = req.validated.body;

  const result = await postService.updatePost(postId, data);

  return successResponse(res, result, "게시글 수정에 성공했습니다.");
}

// 5. 게시글 삭제
// DELETE /posts/:postId
export async function deletePost(req, res) {
  const { postId } = req.validated.params;
  const { password } = req.validated.body;

  await postService.deletePost(postId, password);

  return successResponse(res, null, "게시글 삭제에 성공했습니다.");
}
