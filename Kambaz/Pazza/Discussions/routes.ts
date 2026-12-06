import DiscussionsDao from "./dao";
import { requireUser, canModify, canSeePost } from "../auth";
import PostsDao from "../Posts/dao";

const isValidationError = (err) => err?.name === "ValidationError";

export default function DiscussionRoutes(app) {
    const dao = DiscussionsDao();
    const postsDao = PostsDao();

    const findDiscussionsForPost = async (req, res) => {
        const discussions = await dao.findDiscussionsForPost(req.params.postId);
        res.json(discussions);
    }

    const createDiscussion = async (req, res) => {
        const currentUser = req.session["currentUser"];
        const postId = req.params.postId;
        // check if Post exists
        const post = await postsDao.findPostById(postId);

        if (!post) {
            res.status(404).json({ message: "Post does not exist" });
            return;
        }

        const text = req.body.text?.trim();
        if (!text) {
            res.status(400).json({ message: "A discussion cannot be empty" });
            return;
        }

        // a reply must point to an existing discussion on this same post
        const parent = req.body.parent ?? null;
        if (parent) {
            const parentDoc = await dao.findDiscussionById(parent);
            if (!parentDoc || parentDoc.post !== postId) {
                res.status(400).json({ message: "Parent discussion not found on this post" });
                return;
            }
        }

        try {
            const discussionOutput = await dao.createDiscussion({ text, parent, post: postId, author: currentUser._id });
            await discussionOutput.populate("author", "firstName lastName role");
            res.json(discussionOutput);
        } catch (err) {
            if (!isValidationError(err)) throw err;
            res.status(400).json({ message: err.message });
        }
    };

    const updateDiscussion = async (req, res) => {
        const discussion = await dao.findDiscussionById(req.params.discussionId);
        const currentUser = req.session["currentUser"];

        if (!discussion) {
            res.status(404).json({ message: "Invalid discussionId" });
            return;
        }

        if (!canModify(discussion.author, currentUser)) {
            res.status(403).json({ message: "Only the author or an instructor can edit this discussion" });
            return;
        }

        const text = req.body.text?.trim();

        if (!text) {
            res.status(400).json({ message: "A discussion cannot be empty" });
            return;
        }
        try {
            const status = await dao.updateDiscussion(req.params.discussionId, { text });
            res.send(status);
        } catch (err) {
            if (!isValidationError(err)) throw err;
            res.status(400).json({ message: err.message });
        }
    };

    const deleteDiscussion = async (req, res) => {
        const discussion = await dao.findDiscussionById(req.params.discussionId);
        const currentUser = req.session["currentUser"];

        if (!discussion) {
            res.status(404).json({ message: "Invalid discussionId" });
            return;
        }

        if (!canModify(discussion.author, currentUser)) {
            res.status(403).json({ message: "Only the author or an instructor can delete this discussion" });
            return;
        }

        const status = await dao.deleteDiscussionAndReplies(req.params.discussionId);
        res.send(status);
    };

    const toggleResolved = async (req, res) => {
        const discussion = await dao.findDiscussionById(req.params.discussionId);
        if (!discussion) {
            res.status(404).json({ message: "Invalid discussionId" });
            return;
        }

        const post = await postsDao.findPostById(discussion.post);
        if (!post) {
            res.status(404).json({ message: "Post does not exist" });
            return;
        }

        const currentUser = req.session["currentUser"];
        if (!canSeePost(post, currentUser)) {
            res.status(403).json({ message: "Cannot resolve a discussion you cannot access" });
            return;
        }

        if (discussion.parent !== null) {
            res.status(400).json({ message: "Can only resolve top-level discussion" });
            return;
        }

        if (typeof req.body.resolved !== "boolean") {
            res.status(400).json({ message: "Resolved must be a boolean" });
            return;
        }

        // after all the checks, try
        try {
            const status = await dao.updateDiscussion(req.params.discussionId, { resolved:req.body.resolved });
            res.send(status);
        } catch (err) {
            if (!isValidationError(err)) throw err;
            res.status(400).json({ message: err.message });
        }
    };

    app.get("/api/pazza/posts/:postId/discussions", requireUser, findDiscussionsForPost);
    app.post("/api/pazza/posts/:postId/discussions", requireUser, createDiscussion);
    app.put("/api/pazza/discussions/:discussionId", requireUser, updateDiscussion);
    app.put("/api/pazza/discussions/:discussionId/resolved", requireUser, toggleResolved);
    app.delete("/api/pazza/discussions/:discussionId", requireUser, deleteDiscussion);
}
