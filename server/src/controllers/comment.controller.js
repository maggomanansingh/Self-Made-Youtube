import mongoose from "mongoose"
import {Comment} from "../models/comment.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const getVideoComments = asyncHandler(async (req, res) => {
    // TODO: get all comments for a video
    const {videoId} = req.params
    const {page = 1, limit = 10} = req.query

    const commentsAggregate = Comment.aggregate([
        {
            $match:{video: new mongoose.Types.ObjectId(videoId)}
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "ownerdetails",
                pipeline:[{
                    $project:{
                    username:1,
                    avatar:1
                    }
                }]
            }
        },
        {
            $unwind: "$ownerdetails"
        }
    ])

    const options = {
        page: parseInt(page, 10), // parseInt(param1 , param2) : param1 => to be convt. into INT , param2 => base of number (10: decimal) {2 to 36} range for param2
        limit: parseInt(limit, 10)
    };

    const comments = await Comment.aggregatePaginate(commentsAggregate, options);

    if(!comments){
        throw new ApiError(500,"SomeThing went wrong")
    }

    res.status(200).json(new ApiResponse(200,comments,"comments fetched sucessfully"))

})

const addComment = asyncHandler(async (req, res) => {
    // TODO: add a comment to a video
    const {videoId} = req.params
    const userId = req.user?._id
    const {content} = req.body

    if(!mongoose.isValidObjectId(videoId)){
        throw new ApiError(404,"Invalid VideoId")
    }

    if(typeof content !== "string" || !content?.trim()){
        throw new ApiError(400,"Content is required")
    }

    const comment = await Comment.create({
        owner: userId,
        content,
        video: videoId
    })

    if(!comment){ throw new ApiError(500,"Something went wrong while creating comment")}    
    return res.status(201).json(
        new ApiResponse(201,comment,"comment created sucessfully")
    )
})

const updateComment = asyncHandler(async (req, res) => {
    // TODO: update a comment
    const {commentId} = req.params
    const { content } = req.body

    if(typeof content !== "string" || !content?.trim()){
        throw new ApiError(404,"Contet must be string and must not be empty")
    }

    if(!mongoose.isValidObjectId(commentId)){
        throw new ApiError(404,"Invalid Commentid")
    }

    const comment = await Comment.findById(commentId)

    if(comment.owner.toString() !== req.user?._id.toString()){
        throw new ApiError(404,"You are not authorized to update comment")
    }

    await Comment.updateOne(
        {_id:commentId},
        {
            content
        },
        {returnDocument: "after"}
    )

    if(!comment){
        throw new ApiError(500,"Something wwnt wrong while updating comment")
    }

    res.status(200).json(
        new ApiResponse(200,comment,"Comment upadetd sucesfully")
    )
})

const deleteComment = asyncHandler(async (req, res) => {
    // TODO: delete a comment
    const userId = req.user?._id
    const {commentId} = req.params

    if(!mongoose.isValidObjectId(commentId)){
        throw new ApiError(404,"Invalid Commentid")
    }

    const comment = await Comment.findById(commentId)

    if(!comment){
        throw new ApiError(500,"No comment exist")
    }

    if(comment.owner.toString() !== req.user?._id.toString()){
        throw new ApiError(404,"You are not authorized to delete comment")
    }
    await Comment.deleteOne({_id:commentId})
    res.status(200).json(
        new ApiResponse(200,comment,"Comment upadetd sucesfully")
    )
})

export {
    getVideoComments, 
    addComment, 
    updateComment,
    deleteComment
}