import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    _id: String,
    course: { type: String, ref: "CourseModel", required: true },
    name: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { collection: "pazzaFolders" },
);
schema.index({ course: 1, name: 1 }, { unique: true });
export default schema;
