import { ObjectId } from "mongodb"

import { db } from "@/lib/mongodb"

export type StoredAiAssistantMessage = {
  role: "user" | "assistant"
  content: string
  createdAt: Date
}

export type AiAssistantConversation = {
  _id: ObjectId
  ownerId: string
  title: string
  messages: StoredAiAssistantMessage[]
  createdAt: Date
  updatedAt: Date
}

let conversationIndexPromise: Promise<string> | undefined

export function getAiAssistantConversations() {
  return db.collection<AiAssistantConversation>("aiAssistantConversations")
}

export function ensureAiAssistantConversationIndex() {
  if (!conversationIndexPromise) {
    conversationIndexPromise = getAiAssistantConversations()
      .createIndex({ ownerId: 1, updatedAt: -1 })
      .catch((error: unknown) => {
        conversationIndexPromise = undefined
        throw error
      })
  }

  return conversationIndexPromise
}
