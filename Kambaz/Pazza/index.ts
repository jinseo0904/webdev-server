import AnswerRoutes from "./Answers/routes";
import DiscussionRoutes from "./Discussions/routes";
import FolderRoutes from "./Folders/routes";
import PostRoutes from "./Posts/routes";
import StatsRoutes from "./Stats/routes";

export default function Pazza(app) {
  FolderRoutes(app);
  PostRoutes(app);
  AnswerRoutes(app);
  DiscussionRoutes(app);
  StatsRoutes(app);
}
