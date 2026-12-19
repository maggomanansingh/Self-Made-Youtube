import { Router } from 'express';
import {
    getSubscribedChannels,
    getUserChannelSubscribers,
    toggleSubscription,
} from "../controllers/subscription.controller.js"
import {verifyJWT} from "../middlewares/auth.middleware.js"

const router = Router();
router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file

/**
 * @swagger
 * tags:
 *   - name: Subscriptions
 *     description: Channel subscription management
 */

/**
 * @swagger
 * /api/v1/subscriptions/c/{channelId}:
 *   get:
 *     summary: Get a channel's subscribers
 *     description: Returns the subscriber records for the specified channel, including subscriber usernames and avatars.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         description: MongoDB ID of the channel
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Subscribers fetched successfully
 *       204:
 *         description: The channel has no subscribers
 *       401:
 *         description: Unauthorized
 *   post:
 *     summary: Toggle subscription to a channel
 *     description: Subscribes the authenticated user to the channel, or unsubscribes if a subscription already exists.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         description: MongoDB ID of the channel to subscribe to or unsubscribe from
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Subscription state toggled successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router
    .route("/c/:channelId")
    .get(getUserChannelSubscribers)
    .post(toggleSubscription);

/**
 * @swagger
 * /api/v1/subscriptions/u/{subscriberId}:
 *   get:
 *     summary: Get channels a user has subscribed to
 *     description: Returns subscription records for the specified subscriber, with channel username and avatar details.
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: subscriberId
 *         required: true
 *         description: MongoDB ID of the subscriber
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Subscribed channels fetched successfully
 *       204:
 *         description: The user has not subscribed to any channels
 *       401:
 *         description: Unauthorized
 */
router.route("/u/:subscriberId").get(getSubscribedChannels);


export default router