import mongoose, {isValidObjectId} from "mongoose"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const toggleVideoLike = asyncHandler(async (req, res) => {
    const {videoId} = req.params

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
    
    if(isVideoLiked.likedBy.toString() !== req.user?._id.toString()){
        throw new ApiError(404,"You are not authorized to toogle Subscription")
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
    
    if(isCommentLiked.likedBy.toString() !== req.user?._id.toString()){
        throw new ApiError(404,"You are not authorized to toogle Subscription")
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
    
    if(isTweetLiked.likedBy.toString() !== req.user?._id.toString()){
        throw new ApiError(404,"You are not authorized to toogle Subscription")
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
})

export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}