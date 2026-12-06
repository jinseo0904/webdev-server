import mongoose from "mongoose";

const schema = new mongoose.Schema(
    {
        _id: String,
        post: { type: String, ref: "PazzaPostModel", required:true },
        author: { type: String, ref: "UserModel", required: true},
        content: { type: String, required: true},
    },
    { collection: "pazzaAnswers", timestamps: true },
);
export default schema;
