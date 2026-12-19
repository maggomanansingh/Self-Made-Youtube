import { Router } from 'express';
import {
    deleteVideo,
    getAllVideos,
    getVideoById,
    publishAVideo,
    togglePublishStatus,
    updateVideo,
} from "../controllers/video.controller.js"
import {verifyJWT} from "../middlewares/auth.middleware.js"
import {upload} from "../middlewares/multer.middleware.js"

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Videos
 *     description: Video upload, retrieval and management
 */

router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file

/**
 * @swagger
 * /api/v1/videos:
 *   get:
 *     summary: Get all published videos
 *     description: Returns published videos with optional search, owner filtering, sorting and pagination.
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of videos per page
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         description: Search in video title and description
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, views, title, duration]
 *         description: Field used to sort videos
 *       - in: query
 *         name: sortType
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *         description: Sort direction
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: Filter videos by owner MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Videos fetched successfully
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Unauthorized
 *   post:
 *     summary: Upload and publish a video
 *     description: Uploads a video file and thumbnail using multipart form data, then creates a video owned by the authenticated user.
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - videoFile
 *               - thumbnail
 *             properties:
 *               title:
 *                 type: string
 *                 example: My first video
 *               description:
 *                 type: string
 *                 example: A short introduction to my channel.
 *               videoFile:
 *                 type: string
 *                 format: binary
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Video created successfully
 *       400:
 *         description: Required fields or files are missing, or upload failed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router
    .route("/")
    .get(getAllVideos)
    .post(
        upload.fields([
            {
                name: "videoFile",
                maxCount: 1,
            },
            {
                name: "thumbnail",
                maxCount: 1,
            },
            
        ]),
        publishAVideo
    );

/**
 * @swagger
 * /api/v1/videos/{videoId}:
 *   get:
 *     summary: Get a video by ID
 *     description: Fetches a published video and its owner's public details.
 *     tags: [Videos]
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
 *         description: Video fetched successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Invalid video ID or video not found
 *   patch:
 *     summary: Update a video
 *     description: Updates one or more video fields. Send the request as multipart form data; thumbnail is optional.
 *     tags: [Videos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             minProperties: 1
 *             properties:
 *               title:
 *                 type: string
 *                 example: Updated video title
 *               description:
 *                 type: string
 *                 example: Updated video description
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Video updated successfully
 *       400:
 *         description: Invalid ID, empty field, no update fields provided, or thumbnail upload failed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not authorized to update this video
 *       404:
 *         description: Video not found
 *       500:
 *         description: Internal server error
 *   delete:
 *     summary: Delete a video
 *     description: Deletes a video owned by the authenticated user.
 *     tags: [Videos]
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
 *         description: Video deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not authorized to delete this video
 *       404:
 *         description: Invalid video ID or video not found
 */
router
    .route("/:videoId")
    .get(getVideoById)
    .delete(deleteVideo)
    .patch(upload.single("thumbnail"), updateVideo);

/**
 * @swagger
 * /api/v1/videos/toggle/publish/{videoId}:
 *   patch:
 *     summary: Toggle video publish status
 *     description: Changes the publication status of a video owned by the authenticated user.
 *     tags: [Videos]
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
 *         description: Video publish status toggled successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not authorized to change this video's publish status
 *       404:
 *         description: Invalid video ID or video not found
 */
router.route("/toggle/publish/:videoId").patch(togglePublishStatus);

export default router