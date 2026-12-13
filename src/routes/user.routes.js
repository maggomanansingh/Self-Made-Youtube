import Router from "express";
import { registerUser,
    loginUser,
    logoutUser, 
    refreshAccesstoken,
    changeCurrentUserPassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImage,
    getUserChannelProfile,
    getWatchHistory
} from "../controllers/user.controller.js";

import { upload } from "../middlewares/multer.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();
/**
 * @swagger
 * /api/v1/users/register:
 *   post:
 *     summary: Register a new user
 *     description: Creates a new user account with profile details, avatar image, and optional cover image.
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - fullname
 *               - email
 *               - username
 *               - password
 *               - avatar
 *             properties:
 *               fullname:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: johndoe@example.com
 *               username:
 *                 type: string
 *                 example: johndoe123
 *               password:
 *                 type: string
 *                 format: password
 *                 example: StrongPass@123
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: User profile avatar image (Required)
 *               coverImage:
 *                 type: string
 *                 format: binary
 *                 description: User profile cover image (Optional)
 *     responses:
 *       201:
 *         description: User registered successfully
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
 *                     username:
 *                       type: string
 *                       example: johndoe123
 *                     email:
 *                       type: string
 *                       example: johndoe@example.com
 *                     fullname:
 *                       type: string
 *                       example: John Doe
 *                     avatar:
 *                       type: string
 *                       example: https://cloudinary.com
 *                     coverImage:
 *                       type: string
 *                       example: https://cloudinary.com
 *                 message:
 *                   type: string
 *                   example: User registered successfully
 *       400:
 *         description: Validation error (missing required fields or avatar file)
 *       409:
 *         description: User with email or username already exists
 *       500:
 *         description: Internal server error
 */

router.route("/register").post(
    upload.fields([
        {
            name: "avatar",
            maxCount:1
        },
        {
            name: "coverImage",
            maxCount:1
        }
    ]) ,
    registerUser
)

// Login route
/**
 * @swagger
 *
 * /login:
 *   post:
 *     tags:
 *       - Users
 *     produces:
 *       - application/json
 *     parameters:
 *       - name: username
 *         in: formData
 *         required: true
 *         type: string
 *       - name: password
 *         in: formData
 *         required: true
 *         type: string
 */
router.route("/login").post(loginUser)

// securedRoutes
router.route("/logout").post(verifyJWT , logoutUser)

// refresh accesstokens token
router.route("/refresh-token").post(refreshAccesstoken)

// change user password
router.route("/change-password").patch(verifyJWT,changeCurrentUserPassword)

// get user details
router.route("/get-user").get(verifyJWT,getCurrentUser)

// update user details
router.route("/update-user").patch(verifyJWT,updateAccountDetails)

// update avatar details
router.route("/update-avatar").patch(verifyJWT,upload.single("avatar"), updateUserAvatar)

// update coverImage details
router.route("/update-coverimage").patch(verifyJWT,upload.single("coverImage"), updateUserCoverImage)

// get user Channel profile
router.route("/c/:username").get(verifyJWT,getUserChannelProfile)

// get user Watch
router.route("/history").get(verifyJWT,getWatchHistory)

export default router