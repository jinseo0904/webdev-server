import mongoose from "mongoose";
import schema from "./schema";
const model = mongoose.model("PazzaDiscussionModel", schema);
export default model;