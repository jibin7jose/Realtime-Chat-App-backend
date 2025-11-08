import { Router } from "express";
import { passportAuthenticateJwt } from "../config/passport.config";
import {
  createChatController,
  getSingleChatController,
  getUserChatsController,
} from "../controllers/chat.controller";
import { sendMessageController } from "../controllers/message.controller";

const chatRoutes = Router();

// Apply authentication middleware to all routes
chatRoutes.use(passportAuthenticateJwt);

// Define routes
chatRoutes.post("/create", createChatController);
chatRoutes.post("/message/send", sendMessageController);
chatRoutes.get("/all", getUserChatsController);
chatRoutes.get("/:id", getSingleChatController);

export default chatRoutes;
