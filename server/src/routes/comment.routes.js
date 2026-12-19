import { Router } from 'express';
import {
    addComment,
    deleteComment,
    getVideoComments,
    updateComment,
} from "../controllers/comment.controller.js"
import {verifyJWT} from "../middlewares/auth.middleware.js"

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Comments
 *     description: Create, retrieve and manage video comments
 */

router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file

/**
 * @swagger
 * /api/v1/comments/{videoId}:
 *   get:
 *     summary: Get comments for a video
 *     description: Returns paginated comments for the specified video, including each comment owner's username and avatar.
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         description: MongoDB ObjectId of the video
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 10
 *         description: Number of comments per page
 *     responses:
 *       200:
 *         description: Comments fetched successfully. An empty result is returned when the video has no comments.
 *       400:
 *         description: Invalid video ID or pagination parameters
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to fetch comments
 *   post:
 *     summary: Add a comment to a video
 *     description: Creates a comment for the specified video using the authenticated user's account.
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         description: MongoDB ObjectId of the video to comment on
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 example: This is a great video!
 *     responses:
 *       201:
 *         description: Comment created successfully
 *       400:
 *         description: Comment content is missing or invalid, or video ID is invalid
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Video not found
 *       500:
 *         description: Failed to create comment
 */
router.route("/:videoId").get(getVideoComments).post(addComment);

/**
 * @swagger
 * /api/v1/comments/c/{commentId}:
 *   patch:
 *     summary: Update a comment
 *     description: Updates the content of a comment. The authenticated user must own the comment.
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         description: MongoDB ObjectId of the comment to update
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 example: Updated comment content
 *     responses:
 *       200:
 *         description: Comment updated successfully
 *       400:
 *         description: Invalid comment ID or comment content
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: User is not authorized to update this comment
 *       404:
 *         description: Comment not found
 *   delete:
 *     summary: Delete a comment
 *     description: Deletes a comment. The authenticated user must own the comment.
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         description: MongoDB ObjectId of the comment to delete
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Comment deleted successfully
 *       400:
 *         description: Invalid comment ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: User is not authorized to delete this comment
 *       404:
 *         description: Comment not found
 */
router.route("/c/:commentId").delete(deleteComment).patch(updateComment);

export default router