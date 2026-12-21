import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const createPlaylist = asyncHandler(async (req, res) => {
    const {name, description} = req.body
    //TODO: create playlist
    const userId = req.user?._id

    if(
        typeof name !== "string" ||
        typeof description !== "string" ||
        !name.trim() ||
        !description.trim()
    ){
        throw new ApiError(400, "All fields are required")
    }

    const playlist = await Playlist.create(
        {
            owner: userId,
            name,
            description
        }
    )

    if(!playlist){
        throw new ApiError(500,"something went wrong")
    }

    res.status(200).json(new ApiResponse(200,playlist,"playlist created sucessfully"))
})

const getUserPlaylists = asyncHandler(async (req, res) => {
    const {userId} = req.params
    if(!isValidObjectId(userId)){
        throw new ApiError(400,"Invalid User Id")
    }
    //TODO: get user playlists
    if(userId.toString() !== req.user?._id.toString()){
        throw new ApiError(403,"You are not authorized")
    }
    const playlists = await Playlist.find({
        owner : userId
    }).populate({
        path:"videos",
        select:"title description thumbnail videoFile duration views owner isPublished",
        populate:{
            path:"owner",
            select:"username avatar",
        }
    })

    res.status(200).json(new ApiResponse(200,playlists,"playlist created sucessfully"))
})

const getPlaylistById = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    if(!isValidObjectId(playlistId)){
        throw new ApiError(400,"Invalid playlist Id")
    }
    //TODO: get playlist by id
    const playlist = await Playlist.findById(playlistId).populate({
        path:"videos",
        select:"title description thumbnail videoFile duration views owner isPublished",
        populate:{
            path:"owner",
            select:"username avatar",
        }
    })

    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }

    if(playlist.owner.toString() !== req.user?._id.toString()){
        throw new ApiError(403,"You are not authorized")
    }

    res.status(200).json(new ApiResponse(200,playlist,"playlist created sucessfully"))
})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params
    if(!isValidObjectId(playlistId)){
        throw new ApiError(400,"Invalid playlist Id")
    }
    if(!isValidObjectId(videoId)){
        throw new ApiError(400,"Invalid video Id")
    }

    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
    throw new ApiError(404, "Playlist not found");
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not authorized")
    }

    // Check if videoId already exists in the array
    if (
        playlist.videos.some(
            id => id.equals(videoId)
        )
    ) {
    throw new ApiError(400, "Video already exists in this playlist");
    }

    // Add and save
    playlist.videos.push(videoId);
    await playlist.save();

    res.status(200).json(new ApiResponse(200,playlist,"video added in playlist"))

})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params
    // TODO: remove video from playlist
    if(!isValidObjectId(playlistId)){
        throw new ApiError(400,"Invalid playlist Id")
    }
    if(!isValidObjectId(videoId)){
        throw new ApiError(400,"Invalid video Id")
    }

    const playlist = await Playlist.findById(playlistId);

    if (!playlist) {
    throw new ApiError(404, "Playlist not found");
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not authorized")
    }

    // Add and save
    playlist.videos.pull(videoId);
    await playlist.save();

    res.status(200).json(new ApiResponse(200,playlist,"video removed from playlist sucessfully"))

})

const deletePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    // TODO: delete playlist
    if(!isValidObjectId(playlistId)){
        throw new ApiError(400,"Invalid playlist Id")
    }

    const playlist = await Playlist.findById(playlistId)

    if (!playlist) {
    throw new ApiError(404, "Playlist not found");
    }

    if(playlist.owner.toString() !== req.user?._id.toString()){
        throw new ApiError(403,"You are not authorized")
    }

    await Playlist.deleteOne({
        _id:playlistId
    })

    res.status(200).json(new ApiResponse(200,playlist,"playlist deleted sucessfully"))
})

const updatePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    if(!isValidObjectId(playlistId)){
        throw new ApiError(400,"Invalid playlist Id")
    }
    const {name, description} = req.body
    //TODO: update playlist
    const updateFields = {};

    if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
            throw new ApiError(400, "Invalid playlist name");
        }

        updateFields.name = name.trim();
    }

    if (description !== undefined) {
        if (typeof description !== "string" || !description.trim()) {
            throw new ApiError(400, "Invalid playlist description");
        }

        updateFields.description = description.trim();
    }

    if (Object.keys(updateFields).length === 0) {
        throw new ApiError(400, "At least one field is required");
    }

    const playlist = await Playlist.findById(playlistId)

    if (!playlist) {
    throw new ApiError(404, "Playlist not found");
    }

    if(playlist.owner.toString() !== req.user?._id.toString()){
        throw new ApiError(403,"You are not authorized")
    }

    const updatedPlaylist = await Playlist.findByIdAndUpdate(
            playlistId,
            updateFields,
            {
                returnDocument: "after",
                runValidators: true
            }
        )
    
        return res
        .status(200)
        .json(
            new ApiResponse(200, updatedPlaylist,  "Playlist Updated")
        )
})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}