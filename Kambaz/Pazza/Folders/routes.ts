import FoldersDao from "./dao";
import { requireUser, requireInstructor } from "../auth";

// 11000 = the unique (course, name) index rejected a folder name that already exists.
const isDuplicateName = (err) => err?.code === 11000;

export default function FolderRoutes(app) {
  const dao = FoldersDao();

  const findFoldersForCourse = async (req, res) => {
    const folders = await dao.findFoldersForCourse(req.params.courseId);
    res.json(folders);
  };

  const createFolder = async (req, res) => {
    const name = req.body.name?.trim();
    if (!name) {
      res.status(400).json({ message: "Folder name is required" });
      return;
    }
    try {
      const folder = await dao.createFolder(req.params.courseId, name);
      res.json(folder);
    } catch (err) {
      if (!isDuplicateName(err)) throw err;
      res.status(409).json({ message: `Folder "${name}" already exists` });
    }
  };

  const updateFolder = async (req, res) => {
    const name = req.body.name?.trim();
    if (!name) {
      res.status(400).json({ message: "Folder name is required" });
      return;
    }
    try {
      const status = await dao.updateFolder(req.params.folderId, name);
      res.send(status);
    } catch (err) {
      if (!isDuplicateName(err)) throw err;
      res.status(409).json({ message: `Folder "${name}" already exists` });
    }
  };

  const deleteFolder = async (req, res) => {
    const status = await dao.deleteFolder(req.params.folderId);
    res.send(status);
  };

  app.get("/api/courses/:courseId/pazza/folders", requireUser, findFoldersForCourse);
  app.post("/api/courses/:courseId/pazza/folders", requireInstructor, createFolder);
  app.put("/api/pazza/folders/:folderId", requireInstructor, updateFolder);
  app.delete("/api/pazza/folders/:folderId", requireInstructor, deleteFolder);
}
