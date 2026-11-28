import { v4 as uuidv4 } from "uuid";
export default function EnrollmentsDao(db) {
    function enrollUserInCourse(userId, courseId) {
        const { enrollments } = db;
        const duplicates = enrollments.some((enrollment) => enrollment.user === userId && enrollment.course === courseId);
        if (duplicates) return;

        enrollments.push({ _id: uuidv4(), user: userId, course: courseId });
    }

    function unenrollUserInCourse(userId, courseId) {
        db.enrollments = db.enrollments.filter((enrollment) => !(enrollment.user === userId && enrollment.course === courseId));
    }

    function findEnrollmentsForUser(userId) {
        return db.enrollments.filter((enrollment) => enrollment.user === userId);
    }

    return { enrollUserInCourse, unenrollUserInCourse, findEnrollmentsForUser };
}