import model from "./model";
import { v4 as uuidv4 } from "uuid";

const DEFAULT_FOLDERS = [
  "hw1", "hw2", "hw3", "hw4", "hw5", "hw6",
  "project", "exam", "logistics", "other", "office_hours",
];

export default function FoldersDao() {
  async function seedDefaultFolders(courseId) {
    const folders = DEFAULT_FOLDERS.map((name, index) => ({
      _id: uuidv4(),
      course: courseId,
      name,
      order: index,
    }));
    try {
      await model.insertMany(folders, { ordered: false });
    } catch (err) {
      if (err.code !== 11000) throw err;
    }
  }

  async function findFoldersForCourse(courseId) {
    const count = await model.countDocuments({ course: courseId });
    if (count === 0) {
      // only when folders empty
      await seedDefaultFolders(courseId);
    }
    return model.find({ course: courseId }).sort({ order: 1 });
  }

  async function createFolder(courseId, name) {
    const last = await model.findOne({ course: courseId }).sort({ order: -1 });
    const order = last ? last.order + 1 : 0;
    return model.create({ _id: uuidv4(), course: courseId, name, order });
  }

  function updateFolder(folderId, name) {
    return model.updateOne(
      { _id: folderId },
      { $set: { name } },
      { runValidators: true },
    );
  }

  function deleteFolder(folderId) {
    return model.deleteOne({ _id: folderId });
  }

  return { findFoldersForCourse, createFolder, updateFolder, deleteFolder };
}
