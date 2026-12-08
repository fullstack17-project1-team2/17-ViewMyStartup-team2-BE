import * as commentService from "../services/commentService.js";

import { successResponse, createdResponse } from "../utils/response.js";

// 2. 댓글 등록
// POST /posts/:postId/comments
export async function createComment(req, res) {
  const { postId } = req.validated.params;
  const data = req.validated.body;

  const result = await commentService.createComment(postId, data);

  return createdResponse(res, result, "댓글 등록에 성공했습니다.");
}
