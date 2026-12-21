import mongoose from "mongoose"
import {Video} from "../models/video.model.js"
import {Subscription} from "../models/subscription.model.js"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getChannelStats = asyncHandler(async (req, res) => {
    // TODO: Get the channel stats like total video views, total subscribers, total videos, total likes etc.
    const videosStats = await Video.aggregate(
        [
            {
                $match: {
                    owner: new mongoose.Types.ObjectId(req.user._id),
                    isPublished: true                
                }
            },
            {
                $facet: {
                    videoStats: [
                        {
                            $group:{
                                _id:null,
                                totalVideos: {$sum: 1},
                                totalViews: {$sum:"$views"}
                            }
                        }
                    ],

                    likeStats:[
                        
                        {
                            $lookup:{            
                                from:"likes",
                                localField:"_id",
                                foreignField:"video",
                                as:"likes"
                            }
                        },
                        {
                            $unwind: "$likes"
                        },
                        {
                            $count: "totalLikes"
                        }
                    ]
                }
            }
        ]
    )
    const totalSubscribers = await Subscription.countDocuments({
        channel: req.user._id
    });

    const stats = videosStats[0] ?? {};
    const videoStats = stats.videoStats?.[0] ?? {};
    const likeStats = stats.likeStats?.[0] ?? {};

    const channelStats = {
        totalVideos: videoStats.totalVideos ?? 0,
        totalViews: videoStats.totalViews ?? 0,
        totalLikes: likeStats.totalLikes ?? 0,
        totalSubscribers
    }

    res.status(200).json(new ApiResponse(200,channelStats,"Sucess"))

})

const getChannelVideos = asyncHandler(async (req, res) => {
    // TODO: Get all the videos uploaded by the channel
    const videos = await Video.find({
        owner: req.user?._id
    }).sort({ createdAt: -1 })

    res.status(200).json(new ApiResponse(200,videos,"Sucess"))
})

export {
    getChannelStats, 
    getChannelVideos
}