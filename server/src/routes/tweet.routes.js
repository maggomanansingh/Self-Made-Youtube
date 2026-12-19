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
 * tags:
 *   - name: Tweets
 *     description: Tweet creation and management
 */

/**
 * @swagger
 * /api/v1/tweets:
 *   post:
 *     summary: Create a new tweet
 *     description: Creates a tweet owned by the authenticated user.
 *     tags: [Tweets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *                 example: My first tweet
 *               content:
 *                 type: string
 *                 example: This is my first tweet!
 *     responses:
 *       201:
 *         description: Tweet created successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Authenticated user not found
 *       500:
 *         description: Internal server error
 */
router.route("/").post(createTweet);

/**
 * @swagger
 * /api/v1/tweets/user/{userId}:
 *   get:
 *     summary: Get tweets by user
 *     description: Returns tweets belonging to the specified user, newest first.
 *     tags: [Tweets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         description: MongoDB ID of the user whose tweets should be returned
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Tweets fetched successfully
 *       204:
 *         description: No tweets found
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
router.route("/user/:userId").get(getUserTweets);

/**
 * @swagger
 * /api/v1/tweets/{tweetId}:
 *   patch:
 *     summary: Update a tweet
 *     description: Updates the title and/or content of the specified tweet.
 *     tags: [Tweets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tweetId
 *         required: true
 *         description: MongoDB ID of the tweet to update
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Updated tweet title
 *               content:
 *                 type: string
 *                 example: Updated tweet content
 *             minProperties: 1
 *     responses:
 *       200:
 *         description: Tweet updated successfully
 *       400:
 *         description: At least one field (title or content) is required
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tweet not found
 *   delete:
 *     summary: Delete a tweet
 *     description: Deletes the specified tweet.
 *     tags: [Tweets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tweetId
 *         required: true
 *         description: MongoDB ID of the tweet to delete
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Tweet deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tweet not found
 */
router.route("/:tweetId").patch(updateTweet).delete(deleteTweet);

export default router