import model from "./model";
import { v4 as uuidv4 } from "uuid";
import { isInstructor } from "../auth";

export default function AnswersDao() {

    async function findAnswersForPost(postId) {
        return model.find({ post: postId })
            .sort({ createdAt: 1 }) // from oldest to latest
            .populate("author", "firstName lastName role"); // need roles to separate student/teacher answers
    }

    async function findAnswerById(answerId) {
        return model.findById(answerId);
    }

    function createAnswer(answer) {
        return model.create({ ...answer, _id: uuidv4()})
    }

    function updateAnswer(answerId, updates) {
        return model.updateOne(
            { _id: answerId },
            { $set: updates },
            { runValidators: true },
        );
    }

    function deleteAnswer(answerId) {
        return model.deleteOne({ _id: answerId });
    }

    function deleteAnswersForPost(postId) {
        return model.deleteMany({ post: postId });
    }

    // Which of these posts have at least one answer from an instructor.
    // Returns a Set of post ids; the post list uses it to flag unanswered questions.
    async function findPostsAnsweredByInstructors(postIds) {
        const answers: any[] = await model.find({ post: { $in: postIds } }).populate("author", "role");
        return new Set(answers.filter((a) => isInstructor(a.author)).map((a) => a.post));
    }

    return { findAnswersForPost, findAnswerById, createAnswer, updateAnswer, deleteAnswer, deleteAnswersForPost, findPostsAnsweredByInstructors };
}
