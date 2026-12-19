import mongoose, {isValidObjectId} from "mongoose"
import {User} from "../models/user.model.js"
import { Subscription } from "../models/subscription.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const toggleSubscription = asyncHandler(async (req, res) => {
    const {channelId} = req.params
    // TODO: toggle subscription
    const userId = req.user?._id
    const isSubscribed = await Subscription.findOne({
        subscriber:userId,
        channel:channelId
    })

    if(!isSubscribed){
        const isSubscribed = await Subscription.create({
            subscriber:userId,
            channel:channelId
        })
        return res.status(200).json(
            new ApiResponse(200,isSubscribed,"User subscribed channel")
        )
    }
    
    if(isSubscribed.subscriber.toString() !== req.user?._id.toString()){
        throw new ApiError(404,"You are not authorized to toogle Subscription")
    }
    
    await Subscription.deleteOne({
        subscriber:userId,
        channel:channelId
    })

    return res.status(200).json(
        new ApiResponse(200,isSubscribed,"User Unsubscribed channel")
    )
    
})

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const {channelId} = req.params

    const subs = await Subscription.aggregate([
        {
            $match: {
                channel: new mongoose.Types.ObjectId(channelId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "subscriber",
                foreignField: "_id",
                pipeline:[{
                    $project:{
                        username:1,
                        avatar:1
                    }
                }],
                as: "user"
            }
        },
        {
            $unwind:"$user"
        }
    ])
    // subs is an array bcoz aggregation returns array not object
    if(subs.length === 0){
        return res.status(204).json(new ApiResponse(204,subs,"No Subscribers yet"))
    }
    return res.status(200).json(new ApiResponse(200,subs,"Subscribers Fetched Sucessfully"))    
})

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params
    const subs = await Subscription.aggregate([
        {
            $match: {
                subscriber: new mongoose.Types.ObjectId(subscriberId)
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "channel",
                foreignField: "_id",
                pipeline:[{
                    $project:{
                        username:1,
                        avatar:1
                    }
                }],
                as: "user"
            }
        }
    ])
    // subs is an array bcoz aggregation returns array not object
    if(subs.length === 0){
        return res.status(204).json(new ApiResponse(204,subs,"No Subscribers yet"))
    }
    return res.status(200).json(new ApiResponse(200,subs,"Subscribers Fetched Sucessfully"))
})

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}