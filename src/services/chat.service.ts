import { emitNewChatToParticipants } from "../lib/scoket";
import ChatModel from "../models/chat.model";
import MessageModel from "../models/message.model";
import UserModel from "../models/user.model";
import { BadRequestException, NotFoundException } from "../utils/app-error";

interface CreateChatBody {
  participantId?: string;
  isGroup?: boolean;
  participants?: string[];
  groupName?: string;
}

export const createChatService = async (userId: string, body: CreateChatBody) => {
  const { participantId, isGroup, participants, groupName } = body;

  let chat;
  let allParticipantIds: string[] = [];

  if (isGroup) {
    // ✅ Group chat creation
    if (!participants?.length || !groupName) {
      throw new BadRequestException("Group name and participants are required for group chat");
    }

    allParticipantIds = [userId, ...participants];

    chat = await ChatModel.create({
      participants: allParticipantIds,
      isGroup: true,
      groupName,
      createdBy: userId,
    });
  } else if (participantId) {
    // ✅ One-to-one chat
    const otherUser = await UserModel.findById(participantId);
    if (!otherUser) throw new NotFoundException("User not found");

    allParticipantIds = [userId, participantId];

    // Check if chat already exists
    const existingChat = await ChatModel.findOne({
      isGroup: false,
      participants: { $all: allParticipantIds, $size: 2 },
    }).populate("participants", "name avatar");

    if (existingChat) return existingChat;

    chat = await ChatModel.create({
      participants: allParticipantIds,
      isGroup: false,
      createdBy: userId,
    });
  } else {
    throw new BadRequestException("Invalid chat creation request");
  }

  // ✅ Populate and return
  const populatedChat = await chat?.populate("participants", "name avatar isAI");
  const participantIdStrings = populatedChat?.participants?.map((p) => {
    return p._id?.toString();
  });

  emitNewChatToParticipants(participantIdStrings, populatedChat);
  return populatedChat;
};

// ✅ Get all user chats
export const getUserChatsService = async (userId: string) => {
  const chats = await ChatModel.find({
    participants: { $in: [userId] },
  })
    .populate("participants", "name avatar isAI")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "name avatar",
      },
    })
    .sort({ updatedAt: -1 });

  return chats;
};

// ✅ Get single chat (fixed)
export const getSingleChatService = async (chatId: string, userId: string) => {
  const chat = await ChatModel.findOne({
    _id: chatId,
    participants: {
      $in: [userId],
    },
  }).populate("participants", "name avatar");

  if (!chat)
    throw new BadRequestException(
      "Chat not found or you are not authorized to view this chat"
    );

  const messages = await MessageModel.find({ chatId })
    .populate("sender", "name avatar isAI")
    .populate({
      path: "replyTo",
      select: "content image sender",
      populate: {
        path: "sender",
        select: "name avatar isAI",
      },
    })
    .sort({ createdAt: 1 });

  return {
    chat,
    messages,
  };
};


export const validateChatParticipant = async (chatId: string, userId: string) => {
  const chat = await ChatModel.findOne({
    _id: chatId,
    participants: {
      $in: [userId],
    },
  });
  if (!chat) throw new BadRequestException("User not a participant in chat");
      
}

