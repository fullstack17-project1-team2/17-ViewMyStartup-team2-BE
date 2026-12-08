import { Router } from "express";

import validate from "../middlewares/validate.js";

import { GetPostListStruct } from "../structs/post/getPostListStruct.js";
import { CreatePostStruct } from "../structs/post/createPostStruct.js";

import {
  getPosts,
  createPost,
} from "../controllers/postController.js";

const router = Router();

// 1. 게시글 목록 조회
router.get("/", validate(GetPostListStruct, "query"), getPosts);

// 2. 게시글 등록
router.post("/", validate(CreatePostStruct, "body"), createPost);

export default router;
