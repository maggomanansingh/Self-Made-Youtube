import mongoose from 'mongoose'


const tweetSchema = new mongoose.Schema({
    owner:{
        type : mongoose.Schema.Types.ObjectId,
        ref : "User"
    },
    title:{
        type : string,
        required : true
    },    
    content:{
        type : string,
        required : true
    }
},{
    timestamps:true
})

export const Tweet = mongoose.model("Tweet",tweetSchema)