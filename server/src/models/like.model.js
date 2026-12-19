import mongoose from 'mongoose'

const likeSchema = new mongoose.Schema({
    likedBy:{
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    video:{
        type : mongoose.Schema.Types.ObjectId,
        ref : "Video"
    },
    comment:{
        type : mongoose.Schema.Types.ObjectId,
        ref : "Comment"
    },
    tweet:{
        type : mongoose.Schema.Types.ObjectId,
        ref : "Tweet"
    }    
},{
    timestamps:true
})

// Ensure exactly one target is provided
likeSchema.pre("validate", function(next) {
    const targets = [this.video, this.comment, this.tweet];

    const targetCount = targets.filter(
        target => target != null
    ).length;

    if (targetCount !== 1) {
        return next(
            new Error("A like must belong to exactly one video, comment, or tweet")
        );
    }

    next();
});

// Prevent duplicate video likes
likeSchema.index(
    { likedBy: 1, video: 1 },
    {
        unique: true,
        partialFilterExpression: { video: { $exists: true } }
    }
);

// Prevent duplicate comment likes
likeSchema.index(
    { likedBy: 1, comment: 1 },
    {
        unique: true,
        partialFilterExpression: { comment: { $exists: true } }
    }
);

// Prevent duplicate tweet likes
likeSchema.index(
    { likedBy: 1, tweet: 1 },
    {
        unique: true,
        partialFilterExpression: { tweet: { $exists: true } }
    }
);

export const Like = mongoose.model("Like",likeSchema)