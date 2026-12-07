import mongoose from "mongoose";

const schema = new mongoose.Schema(
    {
        _id: String,
        course: { type: String, ref: "CourseModel", required: true },
        postType: { type: String, enum: ["QUESTION", "NOTE"], default: "QUESTION", required: true },
        summary: { type: String, maxlength: 100, required: true, trim: true},
        details: { type: String, required: true },
        folders: {
            type: [{ type: String, ref: "PazzaFolderModel" }],
            validate: [(arr) => arr.length > 0, "Choose at least one folder"]
        },
        author: { type: String, ref: "UserModel", required: true},
        visibility: { type: String, enum: ["CLASS", "INDIVIDUAL"], default: "CLASS", required: true },
        visibleTo: {
            type: [{type: String}]
        },
        visibleToInstructors: {type: Boolean, default: false},
        views: {type: Number, default: 0},
        // users who have opened the post; used for "unread posts" on Class at a Glance
        readBy: [{ type: String, ref: "UserModel" }],
    },
    { collection: "pazzaPosts", timestamps: true },
);
export default schema;
