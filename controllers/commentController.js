import * as commentService from "../services/commentService.js";

import { successResponse, createdResponse } from "../utils/response.js";

// 1. 댓글 목록 조회
// GET /posts/:postId/comments
export async function getComments(req, res) {
  const { postId } = req.validated.params;
  const query = req.validated.query;

  const result = await commentService.getComments(postId, query);

  return successResponse(res, result, "댓글 조회에 성공했습니다.");
}

// 2. 댓글 등록
// POST /posts/:postId/comments
export async function createComment(req, res) {
  const { postId } = req.validated.params;
  const data = req.validated.body;

  const result = await commentService.createComment(postId, data);

  return createdResponse(res, result, "댓글 등록에 성공했습니다.");
}

// 3. 댓글 수정
// PATCH /comments/:commentId
export async function updateComment(req, res) {
  const { commentId } = req.validated.params;
  const data = req.validated.body;

  const result = await commentService.updateComment(commentId, data);

  return successResponse(res, result, "댓글 수정에 성공했습니다.");
}

// 4. 댓글 삭제
// DELETE /comments/:commentId
export async function deleteComment(req, res) {
  const { commentId } = req.validated.params;
  const { password } = req.validated.body;

  await commentService.deleteComment(commentId, password);

  return successResponse(res, null, "댓글 삭제에 성공했습니다.");
}
