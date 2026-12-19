import {mongoose} from "mongoose"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const toggleVideoLike = asyncHandler(async (req, res) => {
    const {videoId} = req.params
    if (!mongoose.isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID");
    }

    //TODO: toggle like on video
    const userId = req.user?._id
    const isVideoLiked = await Like.findOne({
        likedBy:userId,
        video:videoId
    })

    if(!isVideoLiked){
        const isVideoLiked = await Like.create({
            likedBy:userId,
            video:videoId
        })
        return res.status(200).json(
            new ApiResponse(200,isVideoLiked,"User Like added")
        )
    }
    
    await Like.deleteOne({
        likedBy:userId,
        video:videoId
    })

    return res.status(200).json(
        new ApiResponse(200,isVideoLiked,"User Like removed")
    )
})

const toggleCommentLike = asyncHandler(async (req, res) => {
    const {commentId} = req.params
    if (!mongoose.isValidObjectId(commentId)) {
        throw new ApiError(400, "Invalid comment ID");
    }
    //TODO: toggle like on comment
    const userId = req.user?._id
    const isCommentLiked = await Like.findOne({
        likedBy:userId,
        comment : commentId
    })

    if(!isCommentLiked){
        const isCommentLiked = await Like.create({
            likedBy:userId,
            comment : commentId
        })
        return res.status(200).json(
            new ApiResponse(200,isCommentLiked,"User Like added")
        )
    }

    await Like.deleteOne({
        likedBy:userId,
        comment : commentId
    })

    return res.status(200).json(
        new ApiResponse(200,isCommentLiked,"User Like removed")
    )

})

const toggleTweetLike = asyncHandler(async (req, res) => {
    const {tweetId} = req.params
    if (!mongoose.isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweet ID");
    }
    //TODO: toggle like on tweet
    const userId = req.user?._id
    const isTweetLiked = await Like.findOne({
        likedBy:userId,
        tweet : tweetId
    })

    if(!isTweetLiked){
        const isTweetLiked = await Like.create({
            likedBy:userId,
            tweet : tweetId
        })
        return res.status(200).json(
            new ApiResponse(200,isTweetLiked,"User Like added")
        )
    }

    await Like.deleteOne({
        likedBy:userId,
        tweet : tweetId
    })

    return res.status(200).json(
        new ApiResponse(200,isTweetLiked,"User Like removed")
    )
}
)

const getLikedVideos = asyncHandler(async (req, res) => {
    //TODO: get all liked videos
    const videos = await Like.aggregate(
        [
            // 1. matching the likes by userId
            {
                $match:{likedBy: new mongoose.Types.ObjectId(req.user?._id)}
            },
            // 2. fetching the video details and owner details
            {
                $lookup: {
                    from: "videos",
                    localField: "video",
                    foreignField: "_id",
                    as: "videos",
                    pipeline:[
                        // 2.1. fetching the owner details
                        {
                            $lookup:{
                                from:"users",
                                localField:"owner",
                                foreignField:"_id",
                                as:"owner",
                                pipeline:[
                                    {
                                        $project:{
                                            username:1
                                        }
                                    }
                                ]
                            }
                        },
                        // 2.2. unwinding the owner array
                        {
                            $unwind:"$owner"
                        },
                        // 2.3. matching for the video to be published
                        {
                            $match:{isPublished: true}
                        },
                        // 2.4. choosing only required fields
                        {
                            $project:{
                                thumbnail:1,
                                title:1,
                                description:1,
                                owner:1
                            }
                        }
                        
                    ]
                }
            },
            // 3. unwinding the videos array
            {
                $unwind: "$videos"
            }
        ]
    )
    if(videos.length === 0){
        throw new ApiError(400,"No videos are liked")
    }
    res.status(200).json(new ApiResponse(200,videos,"videos fetched sucessfully"))
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}