import model from "./model";
import { v4 as uuidv4 } from "uuid";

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

    return { findAnswersForPost, findAnswerById, createAnswer, updateAnswer, deleteAnswer, deleteAnswersForPost };
}
