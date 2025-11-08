import mongoose from "mongoose";
import dotenv from "dotenv";
import UserModel from "../models/user.model";
// ✅ Adjust path if your model is elsewhere

dotenv.config();

const seedKutzAI = async () => {
  try {
    // ✅ Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI!);
    console.log("✅ MongoDB Connected");

    // ✅ Check if AI user already exists
    const existingAI = await UserModel.findOne({ email: "kutzai@chatapp.com" });

    if (existingAI) {
      console.log("🤖 Kutz AI user already exists");
      process.exit(0);
    }

    // ✅ Create AI user
    const aiUser = await UserModel.create({
      name: "Kutz AI",
      email: "kutzai@chatapp.com",
      password: "kutzai123", // placeholder
      avatar: "https://cdn-icons-png.flaticon.com/512/4712/4712109.png",
      isAI: true,
    });

    console.log("✅ Kutz AI user created successfully:");
    console.log(aiUser);

    process.exit(0);
  } catch (err) {
    console.error("❌ Error seeding Kutz AI:", err);
    process.exit(1);
  }
};

// ✅ Run the seeding script
seedKutzAI();
