import mongoose, { isValidObjectId } from "mongoose"
import {Tweet} from "../models/tweet.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const createTweet = asyncHandler(async (req, res) => {
    //TODO: create tweet
    const {title,content} = req.body
    const user = req.user 


    if(!user){
        throw new ApiError(404,"User not found")
    }

    const tweet = await Tweet.create(
        {
            owner : user._id,
            title,
            content
        }
    )

    return res
    .status(201)
    .json(new ApiResponse(201,tweet,"Tweet created sucessfully"))
})

const getUserTweets = asyncHandler(async (req, res) => {
    // TODO: get user tweets
    const {userId} = req?.params

    if(!userId){
        throw new ApiError(404,"User not found")
    }

    const tweets  = await Tweet.find({owner: userId}).sort({createdAt:-1})
    if(!tweets){
        return res.status(204).json(new ApiResponse(204,tweets,"No Tweet Found"))
    }

    return res.status(200).json(new ApiResponse(200,tweets,"Tweets Found sucessfully"))
    
})

const updateTweet = asyncHandler(async (req, res) => {
    //TODO: update tweet   

    const {tweetId} = req.params
    if(!tweetId){
        throw new ApiError(404,"Tweet id required")
    }

    const {title, content} = req.body

    if(!title && !content){
        throw new ApiError(400, "One of the fields are required")
    }

    const tweet = await Tweet.findById(tweetId)

    if(tweet.owner.toString() !== req.user?._id.toString()){
        throw new ApiError(404,"You are not authorized to update tweet")
    }

    const updatedTweet = await Tweet.findByIdAndUpdate(
        {_id : tweetId},
        {
            $set: {
                title,
                content
            }
        },
        {returnDocument: "after"}
    )

    return res
    .status(200)
    .json(
        new ApiResponse(200, updatedTweet,  "Tweet Updated")
    )

})

const deleteTweet = asyncHandler(async (req, res) => {
    //TODO: delete tweet
    const {tweetId} = req.params
    if(!tweetId){
        throw new ApiError(404,"Tweet id required")
    }

    const tweet = await Tweet.findByIdAndDelete({_id : tweetId})

    return res
    .status(200)
    .json(
        new ApiResponse(200, tweet,  "Tweet Deleted")
    )

})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}