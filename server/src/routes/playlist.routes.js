import { Router } from 'express';
import {
    addVideoToPlaylist,
    createPlaylist,
    deletePlaylist,
    getPlaylistById,
    getUserPlaylists,
    removeVideoFromPlaylist,
    updatePlaylist,
} from "../controllers/playlist.controller.js"
import {verifyJWT} from "../middlewares/auth.middleware.js"

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Playlists
 *     description: Create and manage the authenticated user's playlists
 */

router.use(verifyJWT); // Apply verifyJWT middleware to all routes in this file

/**
 * @swagger
 * /api/v1/playlist/:
 *   post:
 *     summary: Create a playlist
 *     description: Creates a playlist owned by the authenticated user.
 *     tags: [Playlists]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: My learning playlist
 *               description:
 *                 type: string
 *                 example: Videos I want to watch later
 *     responses:
 *       200:
 *         description: Playlist created successfully
 *       400:
 *         description: Name and description are required
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to create playlist
 */
router.route("/").post(createPlaylist);

/**
 * @swagger
 * /api/v1/playlist/{playlistId}:
 *   get:
 *     summary: Get a playlist by ID
 *     description: Returns a playlist if it belongs to the authenticated user.
 *     tags: [Playlists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: playlistId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Playlist fetched successfully
 *       400:
 *         description: Invalid playlist ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: User does not own this playlist
 *       404:
 *         description: Playlist not found
 *   patch:
 *     summary: Update a playlist
 *     description: Updates the name, description, or both fields of a playlist owned by the authenticated user.
 *     tags: [Playlists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: playlistId
 *         required: true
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
 *               name:
 *                 type: string
 *                 example: Updated playlist name
 *               description:
 *                 type: string
 *                 example: Updated playlist description
 *     responses:
 *       200:
 *         description: Playlist updated successfully
 *       400:
 *         description: Invalid playlist ID or update fields
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: User does not own this playlist
 *       404:
 *         description: Playlist not found
 *   delete:
 *     summary: Delete a playlist
 *     description: Deletes a playlist owned by the authenticated user.
 *     tags: [Playlists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: playlistId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: Playlist deleted successfully
 *       400:
 *         description: Invalid playlist ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: User does not own this playlist
 *       404:
 *         description: Playlist not found
 */
router
    .route("/:playlistId")
    .get(getPlaylistById)
    .patch(updatePlaylist)
    .delete(deletePlaylist);

/**
 * @swagger
 * /api/v1/playlist/add/{videoId}/{playlistId}:
 *   patch:
 *     summary: Add a video to a playlist
 *     description: Adds the specified video to a playlist owned by the authenticated user.
 *     tags: [Playlists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *       - in: path
 *         name: playlistId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012346
 *     responses:
 *       200:
 *         description: Video added to playlist successfully
 *       400:
 *         description: Invalid ID or video already exists in playlist
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: User does not own this playlist
 *       404:
 *         description: Playlist not found
 */
router.route("/add/:videoId/:playlistId").patch(addVideoToPlaylist);

/**
 * @swagger
 * /api/v1/playlist/remove/{videoId}/{playlistId}:
 *   patch:
 *     summary: Remove a video from a playlist
 *     description: Removes the specified video from a playlist owned by the authenticated user.
 *     tags: [Playlists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: videoId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *       - in: path
 *         name: playlistId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012346
 *     responses:
 *       200:
 *         description: Video removed from playlist successfully
 *       400:
 *         description: Invalid ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: User does not own this playlist
 *       404:
 *         description: Playlist not found
 */
router.route("/remove/:videoId/:playlistId").patch(removeVideoFromPlaylist);

/**
 * @swagger
 * /api/v1/playlist/user/{userId}:
 *   get:
 *     summary: Get playlists for a user
 *     description: Returns playlists belonging to the authenticated user. The supplied userId must match the authenticated user's ID.
 *     tags: [Playlists]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         example: 64f1a2b3c4d5e6f789012345
 *     responses:
 *       200:
 *         description: User playlists fetched successfully
 *       400:
 *         description: Invalid user ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: User ID does not match the authenticated user
 */
router.route("/user/:userId").get(getUserPlaylists);

export default router