import { Schema, model, models, Types } from "mongoose";

interface ChatMessage {
  senderId: Types.ObjectId;
  content: string;
  isRead: boolean;
  timestamp: Date;
}

export interface IChatRoom {
  participants: Types.ObjectId[];
  messages: ChatMessage[];
}

const ChatMessageSchema = new Schema<ChatMessage>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true },
    isRead: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
  },
  {
    _id: false
  }
);

const ChatRoomSchema = new Schema<IChatRoom>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: "User" }],
    messages: [ChatMessageSchema]
  },
  {
    timestamps: true
  }
);

export const ChatRoom =
  models.ChatRoom || model<IChatRoom>("ChatRoom", ChatRoomSchema);
