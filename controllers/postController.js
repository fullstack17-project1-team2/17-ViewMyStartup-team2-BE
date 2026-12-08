import * as postService from "../services/postService.js";

import { successResponse, createdResponse } from "../utils/response.js";

// 3. 게시글 등록
// POST /posts
export async function createPost(req, res) {
  const data = req.validated.body;

  const result = await postService.createPost(data);

  return createdResponse(res, result, "게시글 등록에 성공했습니다.");
}
