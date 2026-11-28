import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app, db) {
    const dao = EnrollmentsDao(db);

    const findEnrollmentsForUser = (req, res) => {
        let { userId } = req.params;
        if (userId === "current") {
            const currentUser = req.session["currentUser"];
            if (!currentUser) {
                res.sendStatus(401);
                return;
            }
            userId = currentUser._id;
        }
        res.json(dao.findEnrollmentsForUser(userId));
    };

    const enrollUserInCourse = (req, res) => {
        let { userId, courseId } = req.params;
        if (userId === "current") {
            const currentUser = req.session["currentUser"];
            if (!currentUser) {
                res.sendStatus(401);
                return;
            }
            userId = currentUser._id;
        }
        dao.enrollUserInCourse(userId, courseId);
        res.sendStatus(200);
    };

    const unenrollUserFromCourse = (req, res) => {
        let { userId, courseId } = req.params;
        if (userId === "current") {
            const currentUser = req.session["currentUser"];
            if (!currentUser) {
                res.sendStatus(401);
                return;
            }
            userId = currentUser._id;
        }
        dao.unenrollUserInCourse(userId, courseId);
        res.sendStatus(200);
    };

    app.get("/api/users/:userId/enrollments", findEnrollmentsForUser);
    app.post("/api/users/:userId/courses/:courseId", enrollUserInCourse);
    app.delete("/api/users/:userId/courses/:courseId", unenrollUserFromCourse);
}
