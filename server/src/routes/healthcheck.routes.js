import { Router } from 'express';
import { healthcheck } from "../controllers/healthcheck.controller.js"

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Healthcheck
 *     description: API server health status
 */

/**
 * @swagger
 * /api/v1/healthcheck/:
 *   get:
 *     summary: Check API health
 *     description: Returns an OK response when the API server is running.
 *     tags: [Healthcheck]
 *     responses:
 *       200:
 *         description: API is healthy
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
 *                   example: {}
 *                 message:
 *                   type: string
 *                   example: health OK
 *       500:
 *         description: Internal server error
 */
router.route('/').get(healthcheck);

export default router