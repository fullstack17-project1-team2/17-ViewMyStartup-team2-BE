import { Router } from "express";

import validate from "../middlewares/validate.js";

import { PostIdParamsStruct } from "../structs/common/idStruct.js";
import { PaginationStruct } from "../structs/common/paginationStruct.js";
import { GetPostListStruct } from "../structs/post/getPostListStruct.js";
import { CreatePostStruct } from "../structs/post/createPostStruct.js";
import { UpdatePostStruct } from "../structs/post/updatePostStruct.js";
import { DeletePostStruct } from "../structs/post/deletePostStruct.js";
import { CreateCommentStruct } from "../structs/comment/createCommentStruct.js";

import {
  getPosts,
  getPostDetail,
  createPost,
  updatePost,
  deletePost,
} from "../controllers/postController.js";
import {
  getComments,
  createComment,
} from "../controllers/commentController.js";

const router = Router();

// 1. 게시글 목록 조회
router.get("/", validate(GetPostListStruct, "query"), getPosts);

// 2. 게시글 등록
router.post("/", validate(CreatePostStruct, "body"), createPost);

// 3. 게시글 상세 조회
router.get("/:postId", validate(PostIdParamsStruct, "params"), getPostDetail);

// 4. 게시글 수정
router.patch(
  "/:postId",
  validate(PostIdParamsStruct, "params"),
  validate(UpdatePostStruct, "body"),
  updatePost,
);

// 5. 게시글 삭제
router.delete(
  "/:postId",
  validate(PostIdParamsStruct, "params"),
  validate(DeletePostStruct, "body"),
  deletePost,
);

// 6. 댓글 목록 조회
router.get(
  "/:postId/comments",
  validate(PostIdParamsStruct, "params"),
  validate(PaginationStruct, "query"),
  getComments,
);

// 7. 댓글 등록
router.post(
  "/:postId/comments",
  validate(PostIdParamsStruct, "params"),
  validate(CreateCommentStruct, "body"),
  createComment,
);

export default router;
