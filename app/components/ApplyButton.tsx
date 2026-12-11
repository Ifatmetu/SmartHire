"use client"

import { useRef, useState } from "react"
import { Check, FileText, Loader2, Send, Upload, X } from "lucide-react"
import { toast } from "react-toastify"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

const MAX_RESUME_BYTES = 5 * 1024 * 1024
const ALLOWED_RESUME_EXTENSIONS = ["pdf", "doc", "docx"]

function fileToBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : ""
      const base64 = result.slice(result.indexOf(",") + 1)

      if (!base64) {
        reject(new Error("Could not read the selected file."))
        return
      }

      resolve(base64)
    }

    reader.onerror = () =>
      reject(new Error("Could not read the selected file."))
    reader.readAsDataURL(file)
  })
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function ApplyButton({
  jobId,
  initiallyApplied = false,
}: {
  jobId: string
  initiallyApplied?: boolean
}) {
  const [applied, setApplied] = useState(initiallyApplied)
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  function clearFile() {
    setFile(null)

    if (inputRef.current) {
      inputRef.current.value = ""
    }
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)

    if (!next) {
      clearFile()
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]

    if (!selected) return

    const extension = selected.name.toLowerCase().split(".").pop() ?? ""

    if (!ALLOWED_RESUME_EXTENSIONS.includes(extension)) {
      toast.error("Upload your CV or resume as a PDF, DOC, or DOCX file.")
      clearFile()
      return
    }

    if (selected.size > MAX_RESUME_BYTES) {
      toast.error("Your CV or resume must be 5 MB or smaller.")
      clearFile()
      return
    }

    setFile(selected)
  }

  async function apply() {
    if (submitting || applied) return

    if (!file) {
      toast.error("Attach your CV or resume before applying.")
      return
    }

    setSubmitting(true)

    try {
      const resumeData = await fileToBase64(file)
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          resume: {
            fileName: file.name,
            mimeType: file.type,
            size: file.size,
            data: resumeData,
          },
        }),
      })

      const data = (await response.json().catch(() => null)) as {
        error?: string
        alreadyApplied?: boolean
      } | null

      if (!response.ok) {
        throw new Error(data?.error ?? "Could not submit your application.")
      }

      setApplied(true)
      handleOpenChange(false)
      toast.success(
        data?.alreadyApplied
          ? "You already applied to this job."
          : "Application submitted."
      )
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not submit your application."
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (applied) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500">
        <Check className="size-3" />
        Applied
      </span>
    )
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        onClick={() => setOpen(true)}
        className="h-8 gap-1.5 bg-indigo-600 text-white hover:bg-indigo-500"
      >
        <Send className="size-3.5" />
        Apply
      </Button>

      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Submit your CV</SheetTitle>
            <SheetDescription>
              Attach your CV or resume to apply for this job. PDF, DOC, and DOCX
              files up to 5 MB are accepted.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 px-4">
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center transition hover:border-indigo-500/50 hover:bg-muted/50">
              <span className="flex size-11 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500">
                <Upload className="size-5" />
              </span>
              <span className="text-sm font-medium">
                {file ? file.name : "Choose a CV or resume"}
              </span>
              <span className="text-xs text-muted-foreground">
                PDF, DOC, or DOCX · up to 5 MB
              </span>
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {file ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500">
                  <FileText className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearFile}
                  className="rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  aria-label="Remove selected CV"
                >
                  <X className="size-4" />
                </button>
              </div>
            ) : null}
          </div>

          <SheetFooter>
            <Button
              type="button"
              onClick={() => void apply()}
              disabled={!file || submitting}
              aria-busy={submitting}
              className="h-10 w-full gap-1.5 bg-indigo-600 text-white hover:bg-indigo-500"
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}
              {submitting ? "Submitting..." : "Submit application"}
            </Button>
            <SheetClose
              render={<Button variant="outline" className="w-full" />}
            >
              Cancel
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  )
}
