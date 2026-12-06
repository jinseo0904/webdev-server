// Roles that count as "instructor" in Pazza. Everyone else is treated as a student.
const INSTRUCTOR_ROLES = ["FACULTY", "TA", "ADMIN"];

export const isInstructor = (user) => INSTRUCTOR_ROLES.includes(user?.role);

export function requireUser(req, res, next) {
  if (!req.session["currentUser"]) {
    res.sendStatus(401);
    return;
  }
  next();
}

export function requireInstructor(req, res, next) {
  const currentUser = req.session["currentUser"];
  if (!currentUser) {
    res.sendStatus(401);
    return;
  }
  if (!isInstructor(currentUser)) {
    res.sendStatus(403);
    return;
  }
  next();
}

// only author or instructor can modify
export const canModify = (authorId, user) => authorId === user?._id || isInstructor(user);

// visibility helper
export const canSeePost = (post, user) =>
  post.visibility === "CLASS" ||
  post.author === user._id ||
  post.visibleTo.includes(user._id) ||
  (isInstructor(user) && post.visibleToInstructors);