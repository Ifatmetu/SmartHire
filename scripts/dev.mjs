import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const serverDirectory = resolve(root, "SmartHire-server")
const nextLock = resolve(root, ".next", "dev", "lock")
const children = []

if (existsSync(nextLock)) {
  console.log("An existing Next.js dev server is using this workspace.")
} else {
  children.push(
    spawn(
      process.execPath,
      ["node_modules/next/dist/bin/next", "dev", ...process.argv.slice(2)],
      { cwd: root, stdio: "inherit" }
    )
  )
}

const server = spawn(process.execPath, ["index.js"], {
  cwd: serverDirectory,
  stdio: "inherit",
})
children.push(server)
let shuttingDown = false

function stopChildren(exitCode) {
  if (shuttingDown) return
  shuttingDown = true
  process.exitCode = exitCode

  for (const child of children) {
    if (child.exitCode === null && !child.killed) child.kill()
  }
}

for (const child of children) {
  child.on("error", (error) => {
    console.error("Could not start development service:", error)
    stopChildren(1)
  })

  child.on("exit", (code) => {
    if (!shuttingDown) stopChildren(code ?? 1)
  })
}

process.on("SIGINT", () => stopChildren(0))
process.on("SIGTERM", () => stopChildren(0))
