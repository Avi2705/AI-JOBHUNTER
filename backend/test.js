import mongoose from "mongoose";

const uri =
  "mongodb+srv://USERNAME:PASSWORD@cluster0.92qwphl.mongodb.net/jobhunter?retryWrites=true&w=majority&appName=Cluster0";

mongoose
  .connect(uri)
  .then(() => {
    console.log("Connected!");
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });