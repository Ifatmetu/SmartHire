"use client"

import * as React from "react"
import { Bot, FileText, Paperclip, Plus, Send, Sparkles, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
}

type ConversationSummary = {
  id: string
  title: string
  updatedAt: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function getErrorMessage(result: unknown, fallback: string) {
  return isRecord(result) && typeof result.error === "string"
    ? result.error
    : fallback
}

function getSafeMarkdownHref(href: string) {
  if (/^\/jobs\/[\da-f]{24}$/i.test(href)) return href

  try {
    const url = new URL(href)
    if (url.username || url.password) return null

    if (
      url.protocol === "http:" &&
      url.hostname === "localhost" &&
      /^\/jobs\/[\da-f]{24}$/i.test(url.pathname)
    ) {
      return url.pathname
    }

    return url.protocol === "https:" ? url.toString() : null
  } catch {
    return null
  }
}

function renderInlineMarkdown(text: string, keyPrefix: string) {
  const nodes: React.ReactNode[] = []
  const tokenPattern =
    /(\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/jobs\/[\da-f]{24})\)|\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`|\*([^*\n]+)\*)/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let index = 0

  while ((match = tokenPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }

    const key = `${keyPrefix}-${index}`
    const linkHref = match[3] ? getSafeMarkdownHref(match[3]) : null

    if (match[2] && linkHref) {
      nodes.push(
        <a
          key={key}
          href={linkHref}
          className="font-medium text-indigo-600 underline underline-offset-2 dark:text-indigo-300"
        >
          {match[2]}
        </a>
      )
    } else if (match[4] || match[5]) {
      nodes.push(<strong key={key}>{match[4] ?? match[5]}</strong>)
    } else if (match[6]) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]"
        >
          {match[6]}
        </code>
      )
    } else if (match[7]) {
      nodes.push(<em key={key}>{match[7]}</em>)
    } else {
      nodes.push(match[0])
    }

    lastIndex = tokenPattern.lastIndex
    index += 1
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex))
  return nodes
}

function renderAssistantMessage(content: string) {
  const lines = content.replace(/\r\n?/g, "\n").split("\n")
  const blocks: React.ReactNode[] = []
  let paragraph: string[] = []
  let listItems: string[] = []
  let listType: "ordered" | "unordered" | null = null
  let key = 0

  function flushParagraph() {
    if (paragraph.length === 0) return

    blocks.push(
      <p key={`paragraph-${key++}`} className="whitespace-pre-wrap">
        {paragraph.map((line, index) => (
          <React.Fragment key={index}>
            {index > 0 ? <br /> : null}
            {renderInlineMarkdown(line, `paragraph-${key}-${index}`)}
          </React.Fragment>
        ))}
      </p>
    )
    paragraph = []
  }

  function flushList() {
    if (!listType || listItems.length === 0) return

    const items = listItems.map((item, index) => (
      <li key={index}>{renderInlineMarkdown(item, `list-${key}-${index}`)}</li>
    ))

    blocks.push(
      listType === "ordered" ? (
        <ol
          key={`list-${key++}`}
          className="list-decimal space-y-1 pl-5 marker:text-muted-foreground"
        >
          {items}
        </ol>
      ) : (
        <ul
          key={`list-${key++}`}
          className="list-disc space-y-1 pl-5 marker:text-muted-foreground"
        >
          {items}
        </ul>
      )
    )
    listItems = []
    listType = null
  }

  for (const line of lines) {
    const trimmedLine = line.trim()
    const heading = /^(#{1,6})\s+(.+)$/.exec(trimmedLine)
    const unorderedItem = /^[-*+]\s+(.+)$/.exec(trimmedLine)
    const orderedItem = /^\d+[.)]\s+(.+)$/.exec(trimmedLine)

    if (!trimmedLine) {
      flushParagraph()
      flushList()
      continue
    }

    if (heading) {
      flushParagraph()
      flushList()
      const Heading =
        heading[1].length === 1 ? "h2" : heading[1].length === 2 ? "h3" : "h4"
      const headingClass =
        heading[1].length <= 2
          ? "text-base font-semibold leading-6"
          : "font-semibold leading-6"

      blocks.push(
        <Heading key={`heading-${key++}`} className={headingClass}>
          {renderInlineMarkdown(heading[2], `heading-${key}`)}
        </Heading>
      )
      continue
    }

    if (/^[-*_]{3,}$/.test(trimmedLine)) {
      flushParagraph()
      flushList()
      blocks.push(<hr key={`rule-${key++}`} className="border-border" />)
      continue
    }

    if (unorderedItem || orderedItem) {
      flushParagraph()
      const nextListType = orderedItem ? "ordered" : "unordered"
      if (listType && listType !== nextListType) flushList()
      listType = nextListType
      listItems.push((unorderedItem ?? orderedItem)?.[1] ?? trimmedLine)
      continue
    }

    flushList()
    paragraph.push(line)
  }

  flushParagraph()
  flushList()
  return <div className="space-y-3">{blocks}</div>
}

const suggestedPrompts = [
  "How can I improve my CV?",
  "Help me prepare for a job interview.",
  "What skills should I learn for my career?",
  "How can I write a better professional summary?",
  "Find suitable jobs for me from current postings.",
]

export function AiAssistantChat() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [draft, setDraft] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const [showEmptyError, setShowEmptyError] = React.useState(false)
  const [requestError, setRequestError] = React.useState("")
  const [cvFile, setCvFile] = React.useState<File | null>(null)
  const [conversations, setConversations] = React.useState<
    ConversationSummary[]
  >([])
  const [activeConversationId, setActiveConversationId] = React.useState<
    string | null
  >(null)
  const [isLoadingHistory, setIsLoadingHistory] = React.useState(false)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)
  const cvInputRef = React.useRef<HTMLInputElement>(null)
  const requestIdRef = React.useRef(0)
  const abortControllerRef = React.useRef<AbortController | null>(null)

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  React.useEffect(() => {
    let isMounted = true

    async function loadConversations() {
      setIsLoadingHistory(true)

      try {
        const response = await fetch("/api/ai-assistant/conversations", {
          cache: "no-store",
        })
        const result: unknown = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(
            getErrorMessage(result, "Saved conversations could not be loaded.")
          )
        }

        const saved = isRecord(result) ? result.conversations : null
        if (!Array.isArray(saved)) {
          throw new Error("Saved conversations returned an invalid response.")
        }

        const summaries = saved.flatMap((item: unknown) =>
          isRecord(item) &&
          typeof item.id === "string" &&
          typeof item.title === "string" &&
          typeof item.updatedAt === "string"
            ? [
                {
                  id: item.id,
                  title: item.title,
                  updatedAt: item.updatedAt,
                },
              ]
            : []
        )

        if (isMounted) setConversations(summaries)
      } catch (error) {
        if (isMounted) {
          setRequestError(
            error instanceof Error
              ? error.message
              : "Saved conversations could not be loaded."
          )
        }
      } finally {
        if (isMounted) setIsLoadingHistory(false)
      }
    }

    void loadConversations()
    return () => {
      isMounted = false
    }
  }, [])

  React.useEffect(() => {
    return () => {
      requestIdRef.current += 1
      abortControllerRef.current?.abort()
    }
  }, [])

  function clearChat() {
    requestIdRef.current += 1
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    setMessages([])
    setDraft("")
    setIsLoading(false)
    setShowEmptyError(false)
    setRequestError("")
    setCvFile(null)
    if (cvInputRef.current) cvInputRef.current.value = ""
    setActiveConversationId(null)
  }

  async function loadConversation(conversationId: string) {
    requestIdRef.current += 1
    abortControllerRef.current?.abort()

    const requestId = requestIdRef.current
    const controller = new AbortController()
    abortControllerRef.current = controller
    setIsLoading(true)
    setRequestError("")

    try {
      const response = await fetch(
        `/api/ai-assistant/conversations/${encodeURIComponent(conversationId)}`,
        { signal: controller.signal, cache: "no-store" }
      )
      const result: unknown = await response.json().catch(() => null)

      if (requestId !== requestIdRef.current) return
      if (!response.ok) {
        throw new Error(
          getErrorMessage(result, "Saved conversation could not be loaded.")
        )
      }

      if (
        !isRecord(result) ||
        !Array.isArray(result.messages) ||
        typeof result.id !== "string"
      ) {
        throw new Error("Saved conversation returned an invalid response.")
      }

      const loadedMessages = result.messages.flatMap((message: unknown) =>
        isRecord(message) &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string"
          ? [
              {
                id: crypto.randomUUID(),
                role: message.role,
                content: message.content,
              } satisfies ChatMessage,
            ]
          : []
      )

      setMessages(loadedMessages)
      setActiveConversationId(result.id)
      setDraft("")
      setCvFile(null)
      if (cvInputRef.current) cvInputRef.current.value = ""
    } catch (error) {
      if (requestId !== requestIdRef.current) return

      setRequestError(
        error instanceof Error
          ? error.message
          : "Saved conversation could not be loaded."
      )
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false)
        abortControllerRef.current = null
      }
    }
  }

  async function sendMessage(rawPrompt: string) {
    const prompt =
      rawPrompt.trim() ||
      (cvFile ? "Please review my CV and suggest improvements." : "")

    if (!prompt) {
      setShowEmptyError(true)
      return
    }

    setShowEmptyError(false)
    setRequestError("")
    setDraft("")
    setIsLoading(true)
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: prompt,
    }
    setMessages((current) => [...current, userMessage])

    const requestId = ++requestIdRef.current
    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const formData = new FormData()
      formData.set("message", prompt)
      if (activeConversationId) {
        formData.set("conversationId", activeConversationId)
      }
      if (cvFile) formData.set("cv", cvFile, cvFile.name)

      const response = await fetch("/api/ai-assistant", {
        method: "POST",
        body: formData,
        signal: controller.signal,
        cache: "no-store",
      })
      const result: unknown = await response.json().catch(() => null)

      if (requestId !== requestIdRef.current) return

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            result,
            "The AI Assistant couldn’t respond. Please try again."
          )
        )
      }

      const reply =
        isRecord(result) && typeof result.reply === "string" ? result.reply : ""

      if (
        !reply ||
        !isRecord(result) ||
        typeof result.conversationId !== "string" ||
        typeof result.title !== "string" ||
        typeof result.updatedAt !== "string"
      ) {
        throw new Error("The AI Assistant returned an invalid response.")
      }

      const summary = {
        id: result.conversationId,
        title: result.title,
        updatedAt: result.updatedAt,
      }

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
        },
      ])
      setActiveConversationId(summary.id)
      setCvFile(null)
      if (cvInputRef.current) cvInputRef.current.value = ""
      setConversations((current) =>
        [summary, ...current.filter((item) => item.id !== summary.id)].slice(
          0,
          30
        )
      )
    } catch (error) {
      if (requestId !== requestIdRef.current) return

      setRequestError(
        error instanceof Error
          ? error.message
          : "The AI Assistant couldn’t respond. Please try again."
      )
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false)
        abortControllerRef.current = null
      }
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(draft)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  function handleCvSelection(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    if (
      !file.name.toLowerCase().endsWith(".pdf") ||
      (file.type && file.type !== "application/pdf")
    ) {
      setCvFile(null)
      event.target.value = ""
      setRequestError("Upload your CV as a PDF file.")
      return
    }

    if (file.size === 0 || file.size > 5 * 1024 * 1024) {
      setCvFile(null)
      event.target.value = ""
      setRequestError("Choose a PDF file smaller than 5 MB.")
      return
    }

    setCvFile(file)
    setRequestError("")
  }

  function removeCv() {
    setCvFile(null)
    if (cvInputRef.current) cvInputRef.current.value = ""
  }

  return (
    <section className="flex h-[calc(100svh-11.5rem)] max-h-[780px] min-h-[520px] flex-col overflow-hidden rounded-xl border border-border bg-card">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border/70 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-sm">
            <Sparkles className="size-4" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold sm:text-base">
              Your AI Career Assistant
            </h1>
            <p className="truncate text-xs text-muted-foreground">
              Career guidance and application support
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {conversations.length > 0 ? (
            <select
              aria-label="Saved conversations"
              value={activeConversationId ?? ""}
              onChange={(event) => {
                if (event.target.value) {
                  void loadConversation(event.target.value)
                }
              }}
              disabled={isLoading || isLoadingHistory}
              className="h-8 w-28 max-w-36 rounded-lg border border-border bg-background px-2 text-xs text-foreground sm:w-40"
            >
              <option value="">
                {isLoadingHistory ? "Loading..." : "Saved chats"}
              </option>
              {conversations.map((conversation) => (
                <option key={conversation.id} value={conversation.id}>
                  {conversation.title}
                </option>
              ))}
            </select>
          ) : null}
          <Button type="button" variant="outline" size="sm" onClick={clearChat}>
            <Plus className="size-3.5" />
            <span className="hidden sm:inline">New Chat</span>
            <span className="sm:hidden">New</span>
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
        {messages.length === 0 ? (
          <div className="mx-auto flex min-h-full max-w-3xl flex-col justify-center">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                <Bot className="size-6" />
              </div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Your AI Career Assistant
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
                Ask anything about your career, CV, job applications, and
                professional growth.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {suggestedPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="group flex min-h-20 items-start rounded-xl border border-border bg-background px-4 py-3 text-left text-sm transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/5 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Sparkles className="mt-0.5 mr-2.5 size-4 shrink-0 text-indigo-500 transition-transform group-hover:scale-110" />
                  <span className="font-medium">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className="mx-auto flex max-w-3xl flex-col gap-4"
            role="log"
            aria-live="polite"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" ? (
                  <div className="mr-2 flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                    <Bot className="size-4" />
                  </div>
                ) : null}
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-wrap sm:max-w-[75%]",
                    message.role === "user"
                      ? "rounded-br-md bg-indigo-600 text-white"
                      : "rounded-bl-md border border-border bg-background"
                  )}
                >
                  {message.role === "assistant"
                    ? renderAssistantMessage(message.content)
                    : message.content}
                </div>
              </div>
            ))}

            {isLoading ? (
              <div
                className="flex justify-start"
                aria-label="Assistant is typing"
              >
                <div className="mr-2 flex size-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                  <Bot className="size-4" />
                </div>
                <div className="flex h-10 items-center gap-1 rounded-2xl rounded-bl-md border border-border bg-background px-4">
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                </div>
              </div>
            ) : null}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-border/70 bg-card px-3 py-3 sm:px-5">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <input
              ref={cvInputRef}
              type="file"
              accept=".pdf,application/pdf"
              aria-label="Upload your CV as a PDF"
              className="sr-only"
              onChange={handleCvSelection}
              disabled={isLoading}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => cvInputRef.current?.click()}
              disabled={isLoading}
            >
              <Paperclip className="size-3.5" />
              Attach CV PDF
            </Button>
            {cvFile ? (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-border bg-background px-2 py-1 text-xs">
                <FileText className="size-3.5 shrink-0 text-indigo-500" />
                <span className="max-w-40 truncate">{cvFile.name}</span>
                <button
                  type="button"
                  aria-label="Remove attached CV"
                  onClick={removeCv}
                  className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </span>
            ) : null}
          </div>
          <div
            className={cn(
              "flex items-end gap-2 rounded-xl border bg-background p-2 shadow-sm transition-colors focus-within:border-indigo-500/60 focus-within:ring-3 focus-within:ring-indigo-500/10",
              showEmptyError ? "border-destructive" : "border-border"
            )}
          >
            <Textarea
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value)
                if (showEmptyError) setShowEmptyError(false)
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your career..."
              aria-label="Message the AI Assistant"
              aria-invalid={showEmptyError}
              disabled={isLoading}
              rows={1}
              className="max-h-32 min-h-9 resize-none border-0 bg-transparent px-2 py-2 shadow-none focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent"
            />
            <Button
              type="submit"
              size="icon"
              disabled={isLoading}
              className="mb-0.5 size-9 shrink-0 bg-indigo-600 text-white hover:bg-indigo-700"
              aria-label="Send message"
            >
              <Send className="size-4" />
            </Button>
          </div>
          {showEmptyError ? (
            <p className="mt-1.5 px-1 text-xs text-destructive" role="alert">
              Please enter a message before sending.
            </p>
          ) : (
            <p className="mt-1.5 hidden px-1 text-[11px] text-muted-foreground sm:block">
              Press Enter to send · Shift + Enter for a new line
            </p>
          )}
          {requestError ? (
            <p className="mt-1.5 px-1 text-xs text-destructive" role="alert">
              {requestError}
            </p>
          ) : null}
          <p className="mt-1.5 px-1 text-[11px] text-muted-foreground">
            Chats are saved to your account. Uploaded PDFs are sent to Gemini
            for review but aren’t saved. Avoid including sensitive personal
            information.
          </p>
        </form>
      </div>
    </section>
  )
}
