import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"

const getAllVideos = asyncHandler(async (req, res) => {
    // /videos?page=1&limit=10&query=react&sortBy=views&sortType=desc
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    
    //TODO: get all videos based on query, sort, pagination
    // defining an empty array for upcomming .push() according to query
    const pipeline =[]
    // to get only published videos
    pipeline.push({
        $match:{
            isPublished: true
        }
    }) 

    // if query is present
    if(query){
        pipeline.push(
            {
                $match:{
                    
                    $or: [
                        {title: { $regex: query, $options: "i" }},
                        {description: { $regex: query, $options: "i" }}
                    ]
                }
            }
        )
    }

    // if userId is present
    if(userId){
        if(!mongoose.isValidObjectId(userId)){
            throw new ApiError(404,"InValid UserId")
        }
        pipeline.push(
            {
                $match:{
                    owner:new mongoose.Types.ObjectId(userId)
                }
            }
        )
    }

    // if sortBy and sortType is given
    if (sortBy && sortType) {
        pipeline.push({
            $sort: {
                [sortBy]: sortType === "asc" ? 1 : -1
            }
        });
    } else {
        // Default sorting: sabse naye videos pehle
        pipeline.push({
            $sort: {
                createdAt: -1
            }
        });
    }

    pipeline.push({
        $lookup: {
            from: "users",
            localField: "owner",
            foreignField: "_id",
            as: "ownerDetails",
            pipeline:[{
                $project:{
                    username:1,
                    avatar:1
                }
            }]
        }},
        // $lookup hamesha ek array return karta hai, isliye $unwind use karke us array ko ek single object mein badal diya gaya hai.
        {
            $unwind: "$ownerDetails"
        }
    )
    const videoAggregate = Video.aggregate(pipeline);

    const options = {
        page: parseInt(page, 10), // parseInt(param1 , param2) : param1 => to be convt. into INT , param2 => base of number (10: decimal) {2 to 36} range for param2
        limit: parseInt(limit, 10)
    };

    const videos = await Video.aggregatePaginate(videoAggregate, options);

    return res
        .status(200)
        .json(new ApiResponse(200, videos, "Videos fetched successfully"));
})

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body
    // TODO: get video, upload to cloudinary, create video
    const userId = req.user?._id
    const isUserExist = await User.findOne(userId)
    if(!isUserExist){
        throw new ApiError(404,"User Do not exist")
    }
    if(
        [title,description].some((field)=> field?.trim() === "")
    ){
        throw new ApiError(400, "All fields are required")
    }

    const videoFileLocalPath = req.files?.videoFile[0]?.path
    const thumbnailLocalPath = req.files?.thumbnail[0]?.path
    if(!videoFileLocalPath){ throw new ApiError(400,"local videoFile path is required")}
    if(!thumbnailLocalPath){ throw new ApiError(400,"local thumbnail path is required")}
    // console.log("response from localUpload avatar",videoFileLocalPath,"\n");
    // console.log("response from localUpload coverImage",thumbnailLocalPath);
    
    const videoFile = await uploadOnCloudinary(videoFileLocalPath)
    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath)
    
    // console.log("response from cloudinary videoFile",videoFile,"\n");
    // console.log("response from cloudinary thumbnail",thumbnail);
    
    if (!videoFile) {
        throw new ApiError(400,"VideoFile is required")
    }
    if (!thumbnail) {
        throw new ApiError(400,"thumbnail is required")
    }

    const video = await Video.create({
        title,
        description,
        videoFile: videoFile?.url || "",
        thumbnail: thumbnail?.url || "",
        owner: userId,
        duration: Number(videoFile?.duration.toFixed(2)) || 0
    })

    if(!video){ throw new ApiError(500,"Something went wrong while creating")}

    return res.status(201).json(
        new ApiResponse(201,video,"video created sucessfully")
    )
})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: get video by id
    if(!mongoose.isValidObjectId(videoId)){
        throw new ApiError(404,"Invalid VideoId")
    }
    
    const video = await Video.aggregate([
        {
            $match: {
                _id : new mongoose.Types.ObjectId(videoId),
                isPublished:true                
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "ownerDetails",
                pipeline:[{
                    $project:{
                        username:1,
                        avatar:1
                    }
                }]
            }
        },
        {
            $unwind:"$ownerDetails"
        }
    ])

    if(video.length === 0){
        throw new ApiError(404,"Video not exist")
    }

    await Video.findByIdAndUpdate(videoId,
        {
        $inc: { views: 1 }
        },
        {
            returnDocument: "after"
        }
    )    

    return res
        .status(200)
        .json(
            new ApiResponse(200,video,"Video fetched sucessfully")
        )

})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: update video details like title, description, thumbnail

    if(!mongoose.isValidObjectId(videoId)){
        throw new ApiError(404,"Invalid VideoId")
    }

    const video = await Video.findOne({_id:videoId})

    if(!video){
        throw new ApiError(404,"Video doesn't exist")
    }

    if(video.owner.toString() !== req.user?._id.toString()){
        throw new ApiError(403,"You are not authorized to update this video")
    }

    const { title, description} = req.body
    const thumbnailLocalPath = req.file?.path

    const update = {}

    if(title !== undefined){
        if (typeof title !== "string" || !title.trim()) {
            throw new ApiError(400, "Title cannot be empty");
        }
        update.title = title
    }

    if(description !== undefined){
        if (typeof description !== "string" || !description.trim()) {
            throw new ApiError(400, "description cannot be empty");
        }
        update.description = description
    }

    if(thumbnailLocalPath){
        // console.log("Response from localUpload thumbnail",thumbnailLocalPath);
        const newthumbnail = await uploadOnCloudinary(thumbnailLocalPath)
        // console.log("Response from cloudinary for thumbnail: ",thumbnail);        
        if (!newthumbnail?.url) {
            throw new ApiError(400,"Thumbnail is required")
        }
        update.thumbnail = newthumbnail.url
    }

    if (Object.keys(update).length === 0) {
        throw new ApiError(400, "At least one field is required to update");
    }

    const updatedVideo = await Video.findByIdAndUpdate(
        videoId,
        {
            $set: update
        },
        {returnDocument: "after",runValidators: true}
    )

    if(!updatedVideo){
        throw new ApiError(500, "Something went wrong while updating video")
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200, updatedVideo,  "Video Updated")
    )
})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    //TODO: delete video
    if(!mongoose.isValidObjectId(videoId)){
        throw new ApiError(404,"Invalid VideoId")
    }
    const video = await Video.findOne({_id:videoId})

    if(!video){
        throw new ApiError(404,"Video doesn't exist")
    }
    
    if(video.owner.toString() !== req.user?._id.toString()){
        throw new ApiError(403,"You are not authorized to delete this video")
    }
    await Video.deleteOne({_id:videoId})
    return res
        .status(200)
        .json(
            new ApiResponse(200, video,  "Video Deleted")
        )
})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    if(!mongoose.isValidObjectId(videoId)){
        throw new ApiError(404,"Invalid VideoId")
    }

    const video = await Video.findOne({_id:videoId})
    if(!video){
        throw new ApiError(404,"Video doesn't exist")
    }

    if(video.owner.toString() !== req.user?._id.toString()){
        throw new ApiError(403,"You are not authorized to toggle publish status of this video")
    }

    video.isPublished = !video.isPublished
    await video.save({validationBeforeSave:false})

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            { isPublished: video.isPublished },
            "Video publish status toggled successfully"
        )
    )

})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}