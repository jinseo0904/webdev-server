import mongoose from "mongoose";
import schema from "./schema";
const model = mongoose.model("PazzaAnswerModel", schema);
export default model;