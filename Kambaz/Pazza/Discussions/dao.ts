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

    // For the post list: { postId: number of unresolved top-level discussions }.
    // aggregate runs the counting inside MongoDB: keep matching documents, then group by post.
    async function countUnresolvedForPosts(postIds) {
        const rows = await model.aggregate([
            { $match: { post: { $in: postIds }, parent: null, resolved: false } },
            { $group: { _id: "$post", count: { $sum: 1 } } },
        ]);
        return Object.fromEntries(rows.map((row) => [row._id, row.count]));
    }

    return { findDiscussionById, findDiscussionsForPost, createDiscussion, updateDiscussion, deleteDiscussionAndReplies, deleteDiscussionsForPost, countUnresolvedForPosts };
}
