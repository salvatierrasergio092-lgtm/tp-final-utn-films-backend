import mongoose from "mongoose";

const filmSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    genre: { type: String, required: true, trim: true },
    director: { type: String, trim: true, default: "No especificado" },
    synopsis: { type: String, trim: true, default: "" },
    posterUrl: { type: String, trim: true, default: "" },
  },
  {
    versionKey: false,
    timestamps: true,
  },
);

const Film = mongoose.model("Film", filmSchema);

export { Film };
