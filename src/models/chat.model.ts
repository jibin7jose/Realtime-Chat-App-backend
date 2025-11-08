// backend/src/models/chat.model.ts
import mongoose, { Document, Schema } from "mongoose";

export interface ChatDocument extends Document {
  participants: mongoose.Types.ObjectId[];
  lastMessage?: mongoose.Types.ObjectId | null;
  isGroup: boolean;
  groupName?: string | null;
  createdBy: mongoose.Types.ObjectId;
  isAiChat?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const chatSchema = new Schema<ChatDocument>(
  {
    participants: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
    isGroup: {
      type: Boolean,
      default: false,
    },
    groupName: {
      type: String,
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isAiChat: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// ✅ Automatically mark chat as AI chat if one participant is an AI user
chatSchema.pre("save", async function (next) {
  try {
    // Run only on new chat creation
    if (this.isNew) {
      const User = mongoose.model("User");

      // Check if any participant has `isAI: true`
      const aiParticipants = await User.find({
        _id: { $in: this.participants },
        isAI: true,
      });

      if (aiParticipants.length > 0) {
        this.isAiChat = true;
      }
    }

    next();
  } catch (err) {
    next(err as Error);
  }
});

const ChatModel = mongoose.model<ChatDocument>("Chat", chatSchema);

export default ChatModel;
