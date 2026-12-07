import PostsDao from "../Posts/dao";
import AnswerModel from "../Answers/model";
import EnrollmentModel from "../../Enrollments/model";
import { requireUser, isInstructor } from "../auth";

// Numbers for the Class at a Glance screen, counted over the posts the
// signed-in user can see.
export default function StatsRoutes(app) {
    const postsDao = PostsDao();

    const findStatsForCourse = async (req, res) => {
        const { courseId } = req.params;
        const currentUser = req.session["currentUser"];

        const posts = await postsDao.findPostsForCourse(courseId, currentUser._id, isInstructor(currentUser));
        const postIds = posts.map((p) => p._id);
        // populate swaps each author id for { _id, role }
        const answers: any[] = await AnswerModel.find({ post: { $in: postIds } }).populate("author", "role");
        const answeredPostIds = new Set(answers.map((a) => a.post));
        const enrollments: any[] = await EnrollmentModel.find({ course: courseId }).populate("user", "role");

        res.json({
            totalPosts: posts.length,
            unreadPosts: posts.filter((p) => !p.readBy.includes(currentUser._id)).length,
            unansweredQuestions: posts.filter((p) => p.postType === "QUESTION" && !answeredPostIds.has(p._id)).length,
            instructorResponses: answers.filter((a) => a.author && isInstructor(a.author)).length,
            studentResponses: answers.filter((a) => a.author && !isInstructor(a.author)).length,
            studentsEnrolled: enrollments.filter((e) => e.user?.role === "STUDENT").length,
        });
    };

    app.get("/api/courses/:courseId/pazza/stats", requireUser, findStatsForCourse);
}
