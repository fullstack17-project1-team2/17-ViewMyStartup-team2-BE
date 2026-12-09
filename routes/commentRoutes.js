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

/**
 * @openapi
 * "/comments/{commentId}":
 *   parameters:
 *     - name: commentId
 *       in: path
 *       required: true
 *       description: 댓글 ID
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   patch:
 *     tags:
 *       - Comment
 *     summary: 댓글 수정
 *     description: 비밀번호 확인 후 내용이 기존과 같아도 저장하고 updatedAt을 갱신합니다. 동시 수정은 마지막으로 반영된 값이 저장됩니다.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CommentUpdateRequest"
 *     responses:
 *       "200":
 *         description: 수정 성공
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: "#/components/schemas/SuccessEnvelope"
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: "#/components/schemas/Comment"
 *             example:
 *               success: true
 *               message: 댓글 수정에 성공했습니다.
 *               data:
 *                 id: 10
 *                 postId: 1
 *                 content: 수정된 댓글
 *                 authorName: Kim
 *                 createdAt: "2026-12-05T01:00:00.000Z"
 *                 updatedAt: "2026-12-05T02:00:00.000Z"
 *       "400":
 *         $ref: "#/components/responses/BoardValidationError"
 *       "403":
 *         $ref: "#/components/responses/403"
 *       "404":
 *         $ref: "#/components/responses/BoardNotFound"
 *       "500":
 *         $ref: "#/components/responses/500"
 *   delete:
 *     tags:
 *       - Comment
 *     summary: 댓글 삭제
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/BoardPasswordRequest"
 *     responses:
 *       "200":
 *         description: 삭제 성공
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required: [success, message, data]
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   nullable: true
 *             example:
 *               success: true
 *               message: 댓글 삭제에 성공했습니다.
 *               data: null
 *       "400":
 *         $ref: "#/components/responses/BoardValidationError"
 *       "403":
 *         $ref: "#/components/responses/403"
 *       "404":
 *         $ref: "#/components/responses/BoardNotFound"
 *       "500":
 *         $ref: "#/components/responses/500"
 */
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
