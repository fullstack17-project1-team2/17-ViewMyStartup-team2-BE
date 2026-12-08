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

/**
 * @openapi
 * /posts:
 *   get:
 *     tags:
 *       - Post
 *     summary: 게시글 목록 조회
 *     description: 제목 또는 본문 부분 검색, 정렬, 페이지네이션을 지원합니다. 목록에는 본문이 없습니다. 정렬 값이 같으면 id 오름차순입니다.
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: (page - 1) * size 값이 2147483647을 넘으면 400입니다.
 *       - name: size
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 5
 *       - name: keyword
 *         in: query
 *         schema:
 *           type: string
 *         description: 양끝 공백을 제거하며, 비어 있으면 검색하지 않습니다. %, _, 역슬래시는 일반 문자로 검색합니다. 영문 대소문자를 구분하지 않습니다. NUL 문자는 400입니다.
 *       - name: sortBy
 *         in: query
 *         schema:
 *           type: string
 *           enum: [createdAt, viewCount, commentCount]
 *           default: createdAt
 *       - name: order
 *         in: query
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *     responses:
 *       "200":
 *         description: 조회 성공
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: "#/components/schemas/SuccessEnvelope"
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       required: [list, totalCount]
 *                       properties:
 *                         list:
 *                           type: array
 *                           items:
 *                             $ref: "#/components/schemas/PostListItem"
 *                         totalCount:
 *                           type: integer
 *                           description: 페이지 적용 전 총 항목 수
 *             example:
 *               success: true
 *               message: 게시글 조회에 성공했습니다.
 *               data:
 *                 list:
 *                   - id: 1
 *                     title: 스타트업 이야기
 *                     authorName: Dana
 *                     viewCount: 0
 *                     commentCount: 0
 *                     createdAt: "2026-12-05T01:00:00.000Z"
 *                     updatedAt: "2026-12-05T01:00:00.000Z"
 *                 totalCount: 1
 *       "400":
 *         $ref: "#/components/responses/BoardValidationError"
 *       "500":
 *         $ref: "#/components/responses/500"
 *   post:
 *     tags:
 *       - Post
 *     summary: 게시글 등록
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/PostCreateRequest"
 *     responses:
 *       "201":
 *         description: 등록 성공
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: "#/components/schemas/SuccessEnvelope"
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: "#/components/schemas/Post"
 *             example:
 *               success: true
 *               message: 게시글 등록에 성공했습니다.
 *               data:
 *                 id: 1
 *                 title: 스타트업 이야기
 *                 content: 자유롭게 의견을 나눠요.
 *                 authorName: Dana
 *                 viewCount: 0
 *                 commentCount: 0
 *                 createdAt: "2026-12-05T01:00:00.000Z"
 *                 updatedAt: "2026-12-05T01:00:00.000Z"
 *       "400":
 *         $ref: "#/components/responses/BoardValidationError"
 *       "500":
 *         $ref: "#/components/responses/500"
 */
// 1. 게시글 목록 조회
router.get("/", validate(GetPostListStruct, "query"), getPosts);

// 2. 게시글 등록
router.post("/", validate(CreatePostStruct, "body"), createPost);

/**
 * @openapi
 * "/posts/{postId}":
 *   parameters:
 *     - name: postId
 *       in: path
 *       required: true
 *       description: 게시글 ID
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   get:
 *     tags:
 *       - Post
 *     summary: 게시글 상세 조회 (조회수 1 증가)
 *     responses:
 *       "200":
 *         description: 조회 성공
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: "#/components/schemas/SuccessEnvelope"
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: "#/components/schemas/Post"
 *             example:
 *               success: true
 *               message: 게시글 조회에 성공했습니다.
 *               data:
 *                 id: 1
 *                 title: 스타트업 이야기
 *                 content: 자유롭게 의견을 나눠요.
 *                 authorName: Dana
 *                 viewCount: 1
 *                 commentCount: 0
 *                 createdAt: "2026-12-05T01:00:00.000Z"
 *                 updatedAt: "2026-12-05T01:00:00.000Z"
 *       "400":
 *         $ref: "#/components/responses/BoardValidationError"
 *       "404":
 *         $ref: "#/components/responses/BoardNotFound"
 *       "500":
 *         $ref: "#/components/responses/500"
 *   patch:
 *     tags:
 *       - Post
 *     summary: 게시글 수정
 *     description: 비밀번호 확인 후 요청에 포함된 title, content를 기존 값과 같아도 저장하고 updatedAt을 갱신합니다. 보내지 않은 필드는 유지하며, 동일 필드의 동시 수정은 마지막으로 반영된 값이 저장됩니다.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/PostUpdateRequest"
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
 *                       $ref: "#/components/schemas/Post"
 *             example:
 *               success: true
 *               message: 게시글 수정에 성공했습니다.
 *               data:
 *                 id: 1
 *                 title: 수정된 제목
 *                 content: 자유롭게 의견을 나눠요.
 *                 authorName: Dana
 *                 viewCount: 0
 *                 commentCount: 0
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
 *       - Post
 *     summary: 게시글 삭제 (댓글 함께 삭제)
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
 *               message: 게시글 삭제에 성공했습니다.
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

/**
 * @openapi
 * "/posts/{postId}/comments":
 *   parameters:
 *     - name: postId
 *       in: path
 *       required: true
 *       description: 게시글 ID
 *       schema:
 *         type: integer
 *         minimum: 1
 *         maximum: 2147483647
 *   get:
 *     tags:
 *       - Comment
 *     summary: 댓글 목록 조회
 *     description: 작성순(createdAt 오름차순, 같으면 id 오름차순)입니다.
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: (page - 1) * size 값이 2147483647을 넘으면 400입니다.
 *       - name: size
 *         in: query
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 5
 *     responses:
 *       "200":
 *         description: 조회 성공
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: "#/components/schemas/SuccessEnvelope"
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       required: [list, totalCount]
 *                       properties:
 *                         list:
 *                           type: array
 *                           items:
 *                             $ref: "#/components/schemas/Comment"
 *                         totalCount:
 *                           type: integer
 *                           description: 페이지 적용 전 총 항목 수
 *             example:
 *               success: true
 *               message: 댓글 조회에 성공했습니다.
 *               data:
 *                 list:
 *                   - id: 10
 *                     postId: 1
 *                     content: 좋은 글 감사합니다.
 *                     authorName: Kim
 *                     createdAt: "2026-12-05T01:00:00.000Z"
 *                     updatedAt: "2026-12-05T01:00:00.000Z"
 *                 totalCount: 1
 *       "400":
 *         $ref: "#/components/responses/BoardValidationError"
 *       "404":
 *         $ref: "#/components/responses/BoardNotFound"
 *       "500":
 *         $ref: "#/components/responses/500"
 *   post:
 *     tags:
 *       - Comment
 *     summary: 댓글 등록
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/CommentCreateRequest"
 *     responses:
 *       "201":
 *         description: 등록 성공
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
 *               message: 댓글 등록에 성공했습니다.
 *               data:
 *                 id: 10
 *                 postId: 1
 *                 content: 좋은 글 감사합니다.
 *                 authorName: Kim
 *                 createdAt: "2026-12-05T01:00:00.000Z"
 *                 updatedAt: "2026-12-05T01:00:00.000Z"
 *       "400":
 *         $ref: "#/components/responses/BoardValidationError"
 *       "404":
 *         $ref: "#/components/responses/BoardNotFound"
 *       "500":
 *         $ref: "#/components/responses/500"
 */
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
