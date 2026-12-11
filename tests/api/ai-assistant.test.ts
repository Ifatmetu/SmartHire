import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  createIndex: vi.fn(),
  ensureConversationIndex: vi.fn(),
  findOneAndUpdate: vi.fn(),
  findConversation: vi.fn(),
  updateConversation: vi.fn(),
  findJobs: vi.fn(),
  sortJobs: vi.fn(),
  toArrayJobs: vi.fn(),
  collection: vi.fn(),
  fetch: vi.fn(),
}))

vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}))

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}))

vi.mock("@/lib/mongodb", () => ({
  db: { collection: mocks.collection },
}))

vi.mock("@/lib/ai-assistant-data", () => ({
  ensureAiAssistantConversationIndex: mocks.ensureConversationIndex,
  getAiAssistantConversations: () => ({
    findOne: mocks.findConversation,
    updateOne: mocks.updateConversation,
  }),
}))

import { POST } from "@/app/api/ai-assistant/route"

function request(fields: Record<string, string> = {}, cv?: File) {
  const formData = new FormData()
  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value)
  }
  if (cv) formData.set("cv", cv, cv.name)

  return new Request("http://localhost/api/ai-assistant", {
    method: "POST",
    body: formData,
  })
}

function pdfFile(name = "resume.pdf") {
  return new File(["%PDF-1.4 test document"], name, {
    type: "application/pdf",
  })
}

beforeEach(() => {
  mocks.getSession.mockReset()
  mocks.createIndex.mockReset().mockResolvedValue("expiresAt_1")
  mocks.ensureConversationIndex
    .mockReset()
    .mockResolvedValue("ownerId_1_updatedAt_-1")
  mocks.findOneAndUpdate
    .mockReset()
    .mockResolvedValue({ _id: "seeker:window", count: 1 })
  mocks.findConversation.mockReset().mockResolvedValue(null)
  mocks.updateConversation.mockReset().mockResolvedValue({ acknowledged: true })
  mocks.findJobs.mockReset()
  mocks.sortJobs.mockReset()
  mocks.toArrayJobs.mockReset().mockResolvedValue([])
  mocks.sortJobs.mockReturnValue({ toArray: mocks.toArrayJobs })
  mocks.findJobs.mockReturnValue({ sort: mocks.sortJobs })
  mocks.collection.mockReset().mockImplementation((name: string) =>
    name === "jobs"
      ? { find: mocks.findJobs }
      : {
          createIndex: mocks.createIndex,
          findOneAndUpdate: mocks.findOneAndUpdate,
        }
  )
  mocks.fetch.mockReset()
  vi.stubGlobal("fetch", mocks.fetch)
  vi.stubEnv("GEMINI_API_KEY", "test-key")
  vi.spyOn(console, "error").mockImplementation(() => undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe("POST /api/ai-assistant", () => {
  it("requires a signed-in user before accessing Gemini", async () => {
    mocks.getSession.mockResolvedValue(null)

    const response = await POST(request({ message: "Help with my CV" }))

    expect(response.status).toBe(401)
    expect(mocks.fetch).not.toHaveBeenCalled()
    expect(mocks.collection).not.toHaveBeenCalled()
  })

  it("rejects an empty message", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "seeker-1", role: "seeker" },
    })

    const response = await POST(request({ message: "" }))

    expect(response.status).toBe(400)
    expect(mocks.fetch).not.toHaveBeenCalled()
  })

  it("sends a validated conversation to Gemini and returns its reply", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "seeker-1", role: "seeker" },
    })
    mocks.fetch.mockResolvedValue(
      Response.json({
        candidates: [
          { content: { parts: [{ text: "Start with clear outcomes." }] } },
        ],
      })
    )

    const response = await POST(request({ message: "How do I improve my CV?" }))

    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body).toMatchObject({
      reply: "Start with clear outcomes.",
      title: "How do I improve my CV?",
    })
    expect(body.conversationId).toMatch(/^[\da-f]{24}$/i)
    expect(mocks.updateConversation).toHaveBeenCalledWith(
      expect.objectContaining({ ownerId: "seeker-1" }),
      expect.objectContaining({
        $set: expect.objectContaining({
          title: "How do I improve my CV?",
          messages: [
            expect.objectContaining({
              role: "user",
              content: "How do I improve my CV?",
            }),
            expect.objectContaining({
              role: "assistant",
              content: "Start with clear outcomes.",
            }),
          ],
        }),
        $setOnInsert: expect.objectContaining({ createdAt: expect.any(Date) }),
      }),
      { upsert: true }
    )
    expect(mocks.fetch).toHaveBeenCalledWith(
      expect.stringContaining(":generateContent"),
      expect.objectContaining({
        headers: expect.objectContaining({ "x-goog-api-key": "test-key" }),
      })
    )
  })

  it("uses only published live jobs for seeker recommendations", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "seeker-1", role: "seeker" },
    })
    mocks.toArrayJobs.mockResolvedValue([
      {
        _id: "0123456789abcdef01234567",
        title: "Frontend Developer",
        companyName: "SmartHire Demo",
        category: "Engineering",
        jobType: "Full-time",
        experienceLevel: "Mid level",
        location: "Remote",
        isRemote: true,
        skills: ["React", "TypeScript"],
        qualifications: "Three years of frontend experience",
      },
    ])
    mocks.fetch.mockResolvedValue(
      Response.json({
        candidates: [
          {
            content: {
              parts: [{ text: "Frontend Developer is a strong match." }],
            },
          },
        ],
      })
    )

    const response = await POST(
      request({ message: "Find suitable jobs for me" })
    )

    expect(response.status).toBe(200)
    expect(mocks.findJobs).toHaveBeenCalledWith(
      { status: "published" },
      {
        projection: expect.objectContaining({
          title: 1,
          companyName: 1,
          skills: 1,
          qualifications: 1,
        }),
      }
    )

    const geminiRequest = JSON.parse(mocks.fetch.mock.calls[0][1].body)
    const latestUserPrompt = geminiRequest.contents.at(-1).parts[0].text
    expect(latestUserPrompt).toContain('"title":"Frontend Developer"')
    expect(latestUserPrompt).toContain('"/jobs/0123456789abcdef01234567"')
    expect(mocks.updateConversation.mock.calls[0][1].$set.messages).toEqual([
      expect.objectContaining({
        role: "user",
        content: "Find suitable jobs for me",
      }),
      expect.objectContaining({ role: "assistant" }),
    ])
  })

  it("does not load seeker job matches for other roles", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "recruiter-1", role: "recruiter" },
    })
    mocks.fetch.mockResolvedValue(
      Response.json({
        candidates: [
          { content: { parts: [{ text: "Tell me your skills." }] } },
        ],
      })
    )

    const response = await POST(
      request({ message: "Find suitable jobs for me" })
    )

    expect(response.status).toBe(200)
    expect(mocks.findJobs).not.toHaveBeenCalled()
  })

  it("sends a PDF to Gemini without saving the file in chat history", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "seeker-1", role: "seeker" },
    })
    mocks.fetch.mockResolvedValue(
      Response.json({
        candidates: [{ content: { parts: [{ text: "Your CV is clear." }] } }],
      })
    )
    const file = pdfFile()
    const expectedBase64 = Buffer.from("%PDF-1.4 test document").toString(
      "base64"
    )

    const response = await POST(request({ message: "Review this CV" }, file))

    expect(response.status).toBe(200)
    const geminiRequest = JSON.parse(mocks.fetch.mock.calls[0][1].body)
    expect(geminiRequest.contents.at(-1).parts).toContainEqual({
      inlineData: {
        mimeType: "application/pdf",
        data: expectedBase64,
      },
    })

    const savedMessages =
      mocks.updateConversation.mock.calls[0][1].$set.messages
    expect(savedMessages).toEqual([
      expect.objectContaining({ role: "user", content: "Review this CV" }),
      expect.objectContaining({
        role: "assistant",
        content: "Your CV is clear.",
      }),
    ])
    expect(JSON.stringify(savedMessages)).not.toContain(expectedBase64)
  })

  it("rejects a PDF over the 5 MB limit", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "seeker-1", role: "seeker" },
    })
    const tooLarge = new File(
      [new Uint8Array(5 * 1024 * 1024 + 1)],
      "large.pdf",
      { type: "application/pdf" }
    )

    const response = await POST(
      request({ message: "Review this CV" }, tooLarge)
    )

    expect(response.status).toBe(413)
    expect(mocks.fetch).not.toHaveBeenCalled()
  })

  it("rejects a non-PDF upload", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "seeker-1", role: "seeker" },
    })

    const response = await POST(
      request({ message: "Review this CV" }, pdfFile("resume.docx"))
    )

    expect(response.status).toBe(400)
    expect(mocks.fetch).not.toHaveBeenCalled()
  })

  it("limits the number of requests made by a signed-in user", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "seeker-1", role: "seeker" },
    })
    mocks.findOneAndUpdate.mockResolvedValue({
      _id: "seeker-1:window",
      count: 13,
    })

    const response = await POST(request({ message: "Help with my CV" }))

    expect(response.status).toBe(429)
    expect(response.headers.get("Retry-After")).toBe("60")
    expect(mocks.fetch).not.toHaveBeenCalled()
  })

  it("retries a transient Gemini service error once", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "seeker-1", role: "seeker" },
    })
    mocks.fetch
      .mockResolvedValueOnce(Response.json({}, { status: 503 }))
      .mockResolvedValueOnce(
        Response.json({
          candidates: [
            { content: { parts: [{ text: "Try these CV improvements." }] } },
          ],
        })
      )

    const response = await POST(request({ message: "Help with my CV" }))

    expect(response.status).toBe(200)
    expect(mocks.fetch).toHaveBeenCalledTimes(2)
    await expect(response.json()).resolves.toMatchObject({
      reply: "Try these CV improvements.",
    })
  })
})
