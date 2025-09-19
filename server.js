const express = require("express");
const mongoose = require("mongoose");
const Crop = require("./model/crop");

const app = express();
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/Cropdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// ✅ Get all crops (for dashboard)
app.get("/crops", async (req, res) => {
  try {
    const crops = await Crop.find();
    res.json(crops);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Add crop (for addcrop.html)
app.post("/add-crop", async (req, res) => {
  try {
    const crop = new Crop(req.body);
    await crop.save();
    res.json(crop);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));