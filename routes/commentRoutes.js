import { Router } from "express";

import validate from "../middlewares/validate.js";

import { CommentIdParamsStruct } from "../structs/common/idStruct.js";
import { UpdateCommentStruct } from "../structs/comment/updateCommentStruct.js";
import { DeleteCommentStruct } from "../structs/comment/deleteCommentStruct.js";

import {
  updateComment,
  deleteComment,
} from "../controllers/commentController.js";

const router = Router();

// 1. 댓글 수정
router.patch(
  "/:commentId",
  validate(CommentIdParamsStruct, "params"),
  validate(UpdateCommentStruct, "body"),
  updateComment,
);

// 2. 댓글 삭제
router.delete(
  "/:commentId",
  validate(CommentIdParamsStruct, "params"),
  validate(DeleteCommentStruct, "body"),
  deleteComment,
);

export default router;
