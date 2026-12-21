import { Router } from 'express';
import {
    getLikedVideos,
    toggleCommentLike,
    toggleVideoLike,
    toggleTweetLike,
} from "../controllers/like.controller.js"
import {verifyJWT} from "../middlewares/auth.middleware.js"

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Likes
 *     description: Like and unlike videos, comments, and tweets
 */

router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file

/**
 * @swagger
 * /api/v1/likes/toggle/v/{videoId}:
 *   post:
 *     summary: Toggle like on a video
 *     description: Adds a like to the video for the authenticated user, or removes the existing like.
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Video like added or removed
 *       400:
 *         description: Invalid video ID
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.route("/toggle/v/:videoId").post(toggleVideoLike);

/**
 * @swagger
 * /api/v1/likes/toggle/c/{commentId}:
 *   post:
 *     summary: Toggle like on a comment
 *     description: Adds a like to the comment for the authenticated user, or removes the existing like.
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Comment like added or removed
 *       400:
 *         description: Invalid comment ID
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.route("/toggle/c/:commentId").post(toggleCommentLike);

/**
 * @swagger
 * /api/v1/likes/toggle/t/{tweetId}:
 *   post:
 *     summary: Toggle like on a tweet
 *     description: Adds a like to the tweet for the authenticated user, or removes the existing like.
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tweetId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Tweet like added or removed
 *       400:
 *         description: Invalid tweet ID
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.route("/toggle/t/:tweetId").post(toggleTweetLike);

/**
 * @swagger
 * /api/v1/likes/videos:
 *   get:
 *     summary: Get videos liked by the authenticated user
 *     description: Returns the authenticated user's liked videos that are currently published.
 *     tags: [Likes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liked videos fetched successfully. An empty array is returned when there are no matching liked videos.
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.route("/videos").get(getLikedVideos);

export default router