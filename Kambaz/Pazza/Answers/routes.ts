import AnswersDao from "./dao";
import { requireUser, canModify } from "../auth";
import PostsDao from "../Posts/dao";

const isValidationError = (err) => err?.name === "ValidationError";

export default function AnswerRoutes(app) {
    const dao = AnswersDao();
    const postsDao = PostsDao();

    const findAnswersForPost = async (req, res) => {
        const currentUser = req.session["currentUser"];
        const answers = await dao.findAnswersForPost(req.params.postId);
        res.json(answers);
    }

    const createAnswer = async (req, res) => {
        const currentUser = req.session["currentUser"];
        // check if Post exists
        const post = await postsDao.findPostById(req.params.postId);

        if (!post) {
            res.status(404).json({ message: "Post does not exist" });
            return;
        }

        if (post.postType !== "QUESTION") {
            // answers allowed only if the Post is a  Question
            res.status(400).json({ message: "Answers are only allowed for Question posts" });
            return;
        }

        const content = req.body.content?.trim();
        if (!content) {
            res.status(400).json({ message: "Cannot submit an empty answer" });
            return;
        }

        try {
            const answerOutput = await dao.createAnswer({ content: req.body.content, post: req.params.postId, author: currentUser._id });
            await answerOutput.populate("author", "firstName lastName role");
            res.json(answerOutput);
        } catch (err) {
            if (!isValidationError(err)) throw err;
            res.status(400).json({ message: err.message });
        }
    };

    const updateAnswer = async (req, res) => {
        const answer = await dao.findAnswerById(req.params.answerId);
        const currentUser = req.session["currentUser"];

        if (!answer) {
            res.status(404).json({ message: "Invalid answerId" });
            return;
        }

        if (!canModify(answer.author, currentUser)) {
            res.status(403).json({ message: "Only the author or an instructor can edit this answer" });
            return;
        }

        const content = req.body.content?.trim();

        if (!content) {
            res.status(400).json({ message: "An answer cannot be empty" });
            return;
        }
        try {
            const status = await dao.updateAnswer(req.params.answerId, { content: req.body.content });
            res.send(status);
        } catch (err) {
            if (!isValidationError(err)) throw err;
            res.status(400).json({ message: err.message });
        }
    };

    const deleteAnswer = async (req, res) => {
        const answer = await dao.findAnswerById(req.params.answerId);
        const currentUser = req.session["currentUser"];

        if (!answer) {
            res.status(404).json({ message: "Invalid answerId" });
            return;
        }

        if (!canModify(answer.author, currentUser)) {
            res.status(403).json({ message: "Only the author or an instructor can delete this answer" });
            return;
        }

        const status = await dao.deleteAnswer(req.params.answerId);
        res.send(status);
    };

    app.get("/api/pazza/posts/:postId/answers", requireUser, findAnswersForPost);
    app.post("/api/pazza/posts/:postId/answers", requireUser, createAnswer);
    app.put("/api/pazza/answers/:answerId", requireUser, updateAnswer);
    app.delete("/api/pazza/answers/:answerId", requireUser, deleteAnswer);
}
