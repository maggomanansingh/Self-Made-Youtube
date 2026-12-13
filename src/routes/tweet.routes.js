import { Router } from 'express';
import {
    createTweet,
    deleteTweet,
    getUserTweets,
    updateTweet,
} from "../controllers/tweet.controller.js"
import {verifyJWT} from "../middlewares/auth.middleware.js"

const router = Router();
router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file
/**
 * @swagger
 * /api/v1/tweets:
 * post:
 *     summary: Create a new tweet for loggedIn user
 *     description: Creates a new tweet with title and cntent and owner is linked with user_id.
 *     tags:
 *       - Tweets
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
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *                 example: Title to tweet
 *               content:
 *                 type: string
 *                 example: Content to tweet
 *     responses:
 *       201:
 *         description: Tweet created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: integer
 *                   example: 201
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: 65a1b2c3d4e5f67890123456
 *                     owner:
 *                       type: string
 *                       example: 65a1b2c3d4e5f67890123456
 *                     title:
 *                       type: string
 *                       example: Title to tweet
 *                     content:
 *                       type: string
 *                       example: Content to tweet
 *                 message:
 *                   type: string
 *                   example: Tweet created successfully
 *       500:
 *         description: Internal server error
 */
router.route("/").post(createTweet);
router.route("/user/:userId").get(getUserTweets);
router.route("/:tweetId").patch(updateTweet).delete(deleteTweet);

export default router