import { Router } from "express";

import validate from "../middlewares/validate.js";

import { PostIdParamsStruct } from "../structs/common/idStruct.js";
import { GetPostListStruct } from "../structs/post/getPostListStruct.js";
import { CreatePostStruct } from "../structs/post/createPostStruct.js";

import {
  getPosts,
  getPostDetail,
  createPost,
} from "../controllers/postController.js";

const router = Router();

// 1. 게시글 목록 조회
router.get("/", validate(GetPostListStruct, "query"), getPosts);

// 2. 게시글 등록
router.post("/", validate(CreatePostStruct, "body"), createPost);

// 3. 게시글 상세 조회
router.get("/:postId", validate(PostIdParamsStruct, "params"), getPostDetail);

export default router;
