// importing the wraper for handling async part of code
import {asyncHandler} from "../utils/asyncHandler.js";

// importing the wraper for handling api error part of code
import { ApiError } from "../utils/ApiError.js";

// importing the wraper for handling api response part of code
import { ApiResponse } from "../utils/ApiResponse.js";

// importing data models
import { User } from "../models/user.model.js";

// importing utilities
import { uploadOnCloudinary } from "../utils/cloudinary.js";

import jwt from "jsonwebtoken"
import mongoose from "mongoose";

// method to generate the access and refresh tokens
const generateAccessAndRefreshTokens = async(userId)=>{
    try {
        const user = await User.findOne(userId)
        // console.log(user);
        
        
        const accessToken = await user.generateAccessToken()
        // console.log(accessToken);
        const refreshToken = await user.generateRefreshToken()
        // console.log(refreshToken);

        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false})
        return {accessToken , refreshToken}
        
    } catch (error) {
        throw new ApiError(500,"Something went wrong while generating access and refresh tokens")
    }
}

// Registering new user
const registerUser = asyncHandler( async (req, res ) =>{
    // ==== ALGO ====

    // get user data from frontend
    // validataion - not empty
    // check if user already exist: username , email
    // check for avatar(compulsary) and cover image
    // upload to cloudinary 
    // create user object - create entry in db
    // remove PASSWORD and REFRESH TOKEN field from response
    // check for user creation 
    // return response else return error
    

    const {fullname,email,username,password } = req.body

    // advanced js method of validation 
    if(
    [fullname, username,email,password].some((field)=> field?.trim() === "")
    ){
        throw new ApiError(400, "All fields are required")
    }

    // traditional method of validation
    // if(fullname === ""){
    //     throw new ApiError(400, "fullname is required")
    // }
    

    // checking Existing user 
    const existingUser = await User.findOne({
        $or: [{email} , {username}]
    })
    if(existingUser) {throw new ApiError(409 ,"User with credentials already exist" )}

    const avatarLocalPath = req.files?.avatar[0]?.path
    const coverImageLocalPath = req.files?.coverImage[0]?.path
    if(!avatarLocalPath){ throw new ApiError(400,"local Avatar path is required")}

    // console.log("response from localUpload avatar",avatarLocalPath,"\n");
    // console.log("response from localUpload coverImage",coverImageLocalPath);
    
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    const coverImage = await uploadOnCloudinary(coverImageLocalPath)
    
    // console.log("response from cloudinary avatar",avatar,"\n");
    // console.log("response from cloudinary coverImage",coverImage);
    
    if (!avatar) {
        throw new ApiError(400,"Avatar is required")
    }
    
    const user = await User.create({
        fullname,
        avatar: avatar?.url,
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase()
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if(!createdUser){ throw new ApiError(500,"Something went wrong while registring the user")}

    return res.status(201).json(
        new ApiResponse(200,createdUser,"User logged in sucessfully")
    )
} )

// LoggingIn User 
const loginUser = asyncHandler(async (req,res)=>{
    // login checking by email and password
    // ==== ALGO ====
    // req.body -> data 
    // username or email
    // find user in db
    // password check
    // access and refresh tokens
    // send cookies 

    const { username , email , password } = req.body;
    if(!username  && !email ){throw new ApiError(400,"Empty fields not allowed")}

    // finding user on basis of username or email
    const user = await User.findOne({
        $or : [{username},{email}]
    })

    if(!user) {throw new ApiError(404, "User not found")}
    
    const isPasswordValid = await user.isPasswordCorrect(password)
    if(!isPasswordValid) {throw new ApiError(401, "Passowrd not correct")}

    const {accessToken , refreshToken} = await generateAccessAndRefreshTokens(user._id)
    // console.log(accessToken);
    // console.log(refreshToken);
    

    const loggedInUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    
    const options = {
        httpOnly: true,
        secure: false // set it back to true when deployment false helps in entertaining the http requests
    }

    return res
    .status(200)
    .cookie("accessToken", accessToken , options)
    .cookie("refreshToken", refreshToken , options)
    .json(
        new ApiResponse(200,{
            user: loggedInUser,accessToken,refreshToken
        },"user loggedIn successfully")
    )    
})

// Logging Out user
const logoutUser = asyncHandler( async (req,res)=>{
    // userId from auth middleware -> req.user._id

    const userId = req.user._id
    await User.findByIdAndUpdate(userId,{
        $unset : {
            refreshToken: 1 // this removes the field from document
        }
    },
    {
        returnDocument: "after"
    })

    const options = {
        httpOnly: true,
        secure: false // set it back to true when deployment false helps in entertaining the http requests
    }

    return res
    .status(200)
    .clearCookie("accessToken",options)
    .clearCookie("refreshToken",options)
    .json( new ApiResponse(200,{},"User logged out succesfully"))

})

// Refreshing Access token
const refreshAccesstoken = asyncHandler(async (req,res)=>{
    try {
        const incommingRefreshToken = req.cookies?.refreshToken || req.body.refreshToken
        if(!incommingRefreshToken){throw new ApiError(401,"Unauthorized request")}
    
        const decodedToken = jwt.verify(incommingRefreshToken,process.env.REFRESH_TOKEN_SECRET)
    
        const user = await User.findById(decodedToken?._id)
        if(!user){
            throw new ApiError(401,"Invalid refresh token")
        }
    
        if (incommingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401,"Refresh token is expired or used")
        }
    
        const options = {
            httpOnly:true,
            secure: false
        }
    
        const {accessToken , newRefreshToken} = await generateAccessAndRefreshTokens(user._id)
    
        return res.status(200)
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",newRefreshToken,options)
        .json(
            new ApiResponse(200,{accessToken , refreshToken: newRefreshToken},"Access token refreshed")
        )
    } catch (error) {
        throw new ApiError(500,error?.message || "invalid refresh token")
    }

})

// Changing the Password
const changeCurrentUserPassword =asyncHandler(async (req,res)=>{
    try {
    const {oldPassword , newPassword} = req.body

    const user = await User.findById(req.user?._id)

    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)
    if(!isPasswordCorrect) {throw new ApiError(401, "Passowrd not correct")}

    user.password = newPassword
    await user.save({validateBeforeSave:false})

    return res.status(200)
    .json(
        new ApiResponse(200, {}, "Password updated successfully")
    )
    } catch (error) {
        throw new ApiError(500, "unable to update password in db")
    }

})

// getting details of current user
const getCurrentUser = asyncHandler( async (req,res)=>{
    try{
        return res
        .status(200)
        .json(new ApiResponse(200, req.user, "Current user fetched successfully"))
        
    }catch(err){
        throw new ApiError(500,"Unable to fetch current user")
    }
    
})

// Updating details 
const updateAccountDetails= asyncHandler(async (req,res)=>{ //Only for text fields not for files
    try{
        const {fullname, email} = req.body

        if(!fullname || !email){
            throw new ApiError(400, "All fields are required")
        }

        const user = await User.findByIdAndUpdate(
            req.user?._id,
            {
                $set: {
                    // fullname : this is also valid
                    fullname : fullname,
                    email: email
                }
            },
            {returnDocument: "after"}
        ).select("-password -refreshToken")

        return res
        .status(200)
        .json(
            new ApiResponse(200, user,  "Account deatils Updated")
        )


    }catch(error){
        throw new ApiError(500,"Unable to Update fields")
    }
})

// Updating User Avatar
const updateUserAvatar = asyncHandler(async (req,res)=>{ 
    try{
        const avatarLocalPath = req.file?.path
        console.log(avatarLocalPath);
        
        if(!avatarLocalPath){ throw new ApiError(400,"local Avatar path is required")}

        const avatar = await uploadOnCloudinary(avatarLocalPath)
        console.log(avatar);
        
        if (!avatar.url) {
            throw new ApiError(400,"Avatar is required")
        }

        const user = await User.findByIdAndUpdate(
            req.user?._id,
            {
                $set: {
                    avatar : avatar.url
                }
            },
            {returnDocument: "after"}
        ).select("-password -refreshToken")

        return res
        .status(200)
        .json(
            new ApiResponse(200, user,  "Account deatils Updated")
        )

    }catch(error){
        throw new ApiError(500,"Unable to Update Avatar")
    }
})

// Updating User CoverImage
const updateUserCoverImage = asyncHandler(async (req,res)=>{ 
    try{
        const coverImageLocalPath = req.file?.path
        if(!coverImageLocalPath){ throw new ApiError(400,"local coverImage path is required")}

        const coverImage = await uploadOnCloudinary(coverImageLocalPath)

        if (!coverImage.url) {
            throw new ApiError(400,"coverImage is required")
        }

        const user = await User.findByIdAndUpdate(
            req.user?._id,
            {
                $set: {
                    coverImage : coverImage.url
                }
            },
            {returnDocument: "after"}
        ).select("-password -refreshToken")

        return res
        .status(200)
        .json(
            new ApiResponse(200, user,  "CoverImage deatils Updated")
        )

    }catch(error){
        throw new ApiError(500,"Unable to Update CoverImage")
    }
})

// get user chanel profile
const getUserChannelProfile = asyncHandler(async (req,res)=>{
    try {
        const {username} = req.params
        if (!username?.trim()) { throw new ApiError(400,"username is missing") }

        const channel = await User.aggregate([ // Writing aggregation pipeline for getting some details of user
            // STAGE 1: finding the user from DB
            {
                $match:{
                    username: username?.toLowerCase()
                }
            },
            // STAGE 2: finding the subscribers to the user channel
            {
                $lookup:{
                    from:"subscriptions",
                    localField:"_id",
                    foreignField:"channel",
                    as:"subscribers"
                }
            },
            // STAGE 3: finding the channels suscribed by user
            {
                $lookup:{
                    from:"subscriptions",
                    localField:"_id",
                    foreignField:"subscriber",
                    as:"subscribedTo"
                }
            },
            // STAGE 4: Adding fields like subsCount etc..
            {
                $addFields:{
                    subscribersCount:{
                        $size:"$subscribers"
                    },
                    channelsSubscribedToCount:{
                        $size:"$subscribedTo"
                    },
                    isSubscribed:{
                        $cond:{
                            if:{
                                $in: [req.user?._id, "$subscribers.subscriber"]
                            },
                            then:true,
                            else:false
                        }
                    }
                }
            },
            // STAGE 5: mentioning the fields which should be passed in object
            {
                $project:{
                    fullname:1,
                    username:1,
                    subscribersCount:1,
                    channelsSubscribedToCount:1,
                    isSubscribed:1,
                    avatar:1,
                    coverImage:1,

                }
            }
        ])
        
        if (!channel.length) { throw new ApiError(404,"channel does not exist") }
        console.log(channel);
        
        return res
        .status(200)
        .json(
            new ApiResponse(200,channel,"User Channel fetched successfully")
        )
        
    } catch (error) {
        throw new ApiError(500,"Unable to fetch data")
    }
})

// get user watch history
const getWatchHistory = asyncHandler(async (req,res)=>{
    try {
        const user  = await User.aggregate([
            {
                $match:{
                    _id: new mongoose.Types.ObjectId(req.user._id)
                }
            },
            {
                $lookup:{
                    from: "videos",
                    localField:"watchHistory",
                    foreignField:"_id",
                    as:"watchHistory",
                    // writing sub-pipeline because in watch history array we are getting video model which includes owner-> linked with user again 
                    // So the nested pipeline fetches details of the owner from user model
                    pipeline: [
                        {
                            $lookup:{
                                from: "users",
                                localField:"owner",
                                foreignField:"_id",
                                as:"owner",
                                // again we are adding 1 more sub-pipeline so that the whole document should not be returned in owner only selected fields should returned
                                pipeline: [
                                    {
                                        $project:{
                                            fullname:1,
                                            username:1,
                                            avatar:1
                                        }
                                    }
                                ]
                            }
                        },
                        {
                            $addFields:{
                                owner:{
                                    $first:"$owner"
                                }
                            }
                        }
                    ]
                }
            }
        ])

        return res
        .status(200)
        .json( 
            new ApiResponse(200,
                user[0]?.watchHistory || [],
                "watchHistory fetched sucessfully")
        )
    } catch (error) {
        throw new ApiError(500,"Unable to fetch data")
    }
})

export {
    registerUser,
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
}