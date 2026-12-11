import { apiError, proxyRequest, requireApiUser } from "@/lib/api-proxy"

type Context = { params: Promise<{ jobId: string }> }

export async function DELETE(_request: Request, { params }: Context) {
  const result = await requireApiUser()

  if ("error" in result) return result.error
  if (result.role !== "seeker") {
    return apiError("Only job seekers can save jobs.", 403)
  }

  const { jobId } = await params

  return proxyRequest({
    user: result,
    path: `/saved-jobs/${encodeURIComponent(jobId)}`,
    method: "DELETE",
    errorMessage: "Could not remove the saved job. Please try again.",
  })
}
