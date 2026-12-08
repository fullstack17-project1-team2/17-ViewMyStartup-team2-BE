import { Router } from "express";

import validate from "../middlewares/validate.js";

import { CreatePostStruct } from "../structs/post/createPostStruct.js";

import {
  createPost,
} from "../controllers/postController.js";

const router = Router();

// 2. 게시글 등록
router.post("/", validate(CreatePostStruct, "body"), createPost);

export default router;
