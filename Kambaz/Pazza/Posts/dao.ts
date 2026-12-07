import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function PostsDao() {

    async function findPostsForCourse(courseId, userId, instructor) {
        // overlapping visibility conditions
        const canSee : any[] = [
            { visibility: "CLASS" },
            { author: userId },
            { visibleTo: userId },
        ];

        if (instructor) {
            canSee.push({ visibleToInstructors: true });
        }
        return model.find({ course: courseId, $or: canSee })
            .sort({ createdAt: -1 })
            .populate("author", "firstName lastName role");
    }

    async function findPostById(postId) {
        return model.findById(postId);
    }

    function createPost(post) {
        return model.create({ ...post, _id: uuidv4()})
    }

    function updatePost(postId, updates) {
        return model.updateOne(
            { _id: postId },
            { $set: updates },
            { runValidators: true },
        );
    }

    // incrementing view, and marking the post as read by this user
    // ($addToSet adds the id only if it isn't already in the array)
    function incrementViews(postId, userId) {
        return model.updateOne(
            { _id: postId },
            { $inc: { views: 1 }, $addToSet: { readBy: userId } }
        );
    }

    function deletePost(postId) {
        return model.deleteOne({ _id: postId });
    }

    return { findPostsForCourse, findPostById, createPost, updatePost, deletePost, incrementViews };
}
