import * as postService from "../services/postService.js";

import { successResponse, createdResponse } from "../utils/response.js";

// 1. 게시글 목록 조회
// GET /posts
export async function getPosts(req, res) {
  const query = req.validated.query;

  const result = await postService.getPosts(query);

  return successResponse(res, result, "게시글 조회에 성공했습니다.");
}

// 3. 게시글 등록
// POST /posts
export async function createPost(req, res) {
  const data = req.validated.body;

  const result = await postService.createPost(data);

  return createdResponse(res, result, "게시글 등록에 성공했습니다.");
}
