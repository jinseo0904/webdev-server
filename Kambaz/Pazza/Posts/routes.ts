import PostsDao from "./dao";
import AnswersDao from "../Answers/dao";
import DiscussionsDao from "../Discussions/dao";
import { requireUser, isInstructor, canModify } from "../auth";

const isValidationError = (err) => err?.name === "ValidationError";

// helper function for convenience
const pickPostFields = ({ postType, summary, details, folders, visibility, visibleTo, visibleToInstructors }) =>
    ({ postType, summary, details, folders, visibility, visibleTo, visibleToInstructors });

export default function PostRoutes(app) {
    const dao = PostsDao();
    const answersDao = AnswersDao();
    const discussionsDao = DiscussionsDao();

    const findPostsForCourse = async (req, res) => {
        const currentUser = req.session["currentUser"];
        const posts = await dao.findPostsForCourse(req.params.courseId, currentUser._id, isInstructor(currentUser));
        res.json(posts);
    }

    const createPost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        const post = pickPostFields(req.body);
        const summary = post.summary?.trim();
        if (!summary) {
            res.status(400).json({ message: "Summary is required" });
            return;
        }

        const nobodySelected = !post.visibleTo?.length && !post.visibleToInstructors;
        if (post.visibility === "INDIVIDUAL" && nobodySelected) {
            res.status(400).json({ message: "No one can see the post" });
            return;
        }

        try {
            const postOutput = await dao.createPost({ ...post, course: req.params.courseId, author: currentUser._id });
            await postOutput.populate("author", "firstName lastName role");
            res.json(postOutput);
        } catch (err) {
            if (!isValidationError(err)) throw err;
            res.status(400).json({ message: err.message });
        }
    };

    const updatePost = async (req, res) => {
        const post = await dao.findPostById(req.params.postId);
        const postId = req.params.postId;
        const currentUser = req.session["currentUser"];

        if (!post) {
            res.status(404).json({ message: "Invalid postId" });
            return;
        }

        if (!canModify(post.author, currentUser)) {
            res.status(403).json({ message: "Only the author or an instructor can edit this post" });
            return;
        }

        const summary = req.body.summary?.trim();

        if (!summary) {
            res.status(400).json({ message: "Summary is required" });
            return;
        }
        try {
            const status = await dao.updatePost(postId, pickPostFields(req.body));
            res.send(status);
        } catch (err) {
            if (!isValidationError(err)) throw err;
            res.status(400).json({ message: err.message });
        }
    };

    const deletePost = async (req, res) => {
        const post = await dao.findPostById(req.params.postId);
        const postId = req.params.postId;
        const currentUser = req.session["currentUser"];

        if (!post) {
            res.status(404).json({ message: "Invalid postId" });
            return;
        }

        if (!canModify(post.author, currentUser)) {
            res.status(403).json({ message: "Only the author or an instructor can delete this post" });
            return;
        }

        const status = await dao.deletePost(postId);
        // also remove all answers and discussions posted in here
        await answersDao.deleteAnswersForPost(postId);
        await discussionsDao.deleteDiscussionsForPost(postId);
        res.send(status);
    };

    const incrementViews = async (req, res) => {
        await dao.incrementViews(req.params.postId);
        res.sendStatus(200);
    }

    app.get("/api/courses/:courseId/pazza/posts", requireUser, findPostsForCourse);
    app.post("/api/courses/:courseId/pazza/posts", requireUser, createPost);
    app.put("/api/pazza/posts/:postId", requireUser, updatePost);
    app.delete("/api/pazza/posts/:postId", requireUser, deletePost);
    app.post("/api/pazza/posts/:postId/view", requireUser, incrementViews);
}
