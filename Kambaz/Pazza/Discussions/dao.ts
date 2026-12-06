import model from "./model";
import { v4 as uuidv4 } from "uuid";

export default function DiscussionsDao() {

    async function findDiscussionsForPost(postId) {
        return model.find({ post: postId })
            .sort({ createdAt: 1 }) // from oldest to latest
            .populate("author", "firstName lastName role"); // need roles to separate student/teacher answers
    }

    async function findDiscussionById(discussionId) {
        return model.findById(discussionId);
    }

    function createDiscussion(discussion) {
        return model.create({ ...discussion, _id: uuidv4() })
    }

    function updateDiscussion(discussionId, updates) {
        return model.updateOne(
            { _id: discussionId },
            { $set: updates },
            { runValidators: true },
        );
    }

    async function deleteDiscussionAndReplies(discussionId) {
        const toDelete = [discussionId];
        let level = [discussionId];
        while (level.length > 0) {
            const children = await model.find({ parent: { $in: level } }, "_id");
            level = children.map((c) => c._id);
            toDelete.push(...level);
        }
        return model.deleteMany({ _id: { $in: toDelete } });
    }

    // used when a post is deleted
    function deleteDiscussionsForPost(postId) {
        return model.deleteMany({ post: postId });
    }

    return { findDiscussionById, findDiscussionsForPost, createDiscussion, updateDiscussion, deleteDiscussionAndReplies, deleteDiscussionsForPost };
}
