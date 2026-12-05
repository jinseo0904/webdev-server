import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app) {
    const dao = EnrollmentsDao();

    const findEnrollmentsForUser = async (req, res) => {
        let { userId } = req.params;
        if (userId === "current") {
            const currentUser = req.session["currentUser"];
            if (!currentUser) {
                res.sendStatus(401);
                return;
            }
            userId = currentUser._id;
        }
        const enrollments = await dao.findEnrollmentsForUser(userId);
        res.json(enrollments);
    };

    // Enroll / unenroll (POST and DELETE /api/users/:uid/courses/:cid) are
    // handled in Courses/routes.ts.
    app.get("/api/users/:userId/enrollments", findEnrollmentsForUser);
}
