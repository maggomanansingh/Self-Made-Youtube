import { Router } from 'express';
import {
    getChannelStats,
    getChannelVideos,
} from "../controllers/dashboard.controller.js"
import {verifyJWT} from "../middlewares/auth.middleware.js"

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Dashboard
 *     description: Authenticated channel dashboard
 */

/**
 * @swagger
 * /api/v1/dashboard/stats:
 *   get:
 *     summary: Get authenticated channel statistics
 *     description: Returns statistics for the authenticated user's published videos, including total videos, views, likes, and subscribers.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Channel statistics fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 200
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalVideos:
 *                       type: integer
 *                       example: 12
 *                     totalViews:
 *                       type: integer
 *                       example: 4500
 *                     totalLikes:
 *                       type: integer
 *                       example: 320
 *                     totalSubscribers:
 *                       type: integer
 *                       example: 85
 *                 message:
 *                   type: string
 *                   example: Sucess
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file

router.route("/stats").get(getChannelStats);

/**
 * @swagger
 * /api/v1/dashboard/videos:
 *   get:
 *     summary: Get videos uploaded by the authenticated channel
 *     description: Returns all videos owned by the authenticated user, including both published and unpublished videos. No pagination is applied.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Channel videos fetched successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.route("/videos").get(getChannelVideos);

export default router
