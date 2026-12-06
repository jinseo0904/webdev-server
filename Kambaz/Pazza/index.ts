import AnswerRoutes from "./Answers/routes";
import DiscussionRoutes from "./Discussions/routes";
import FolderRoutes from "./Folders/routes";
import PostRoutes from "./Posts/routes";

export default function Pazza(app) {
  FolderRoutes(app);
  PostRoutes(app);
  AnswerRoutes(app);
  DiscussionRoutes(app);
}
