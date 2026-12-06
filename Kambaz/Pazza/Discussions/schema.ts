import mongoose from "mongoose";

const schema = new mongoose.Schema(
    {
        _id: String,
        post: { type: String, ref: "PazzaPostModel", required:true },
        parent: { type: String, ref: "PazzaDiscussionModel", default: null },
        author: { type: String, ref: "UserModel", required: true},
        text: { type: String, required: true, trim: true},
        resolved: { type: Boolean, default: false }
    },
    { collection: "pazzaDiscussions", timestamps: true },
);
export default schema;
