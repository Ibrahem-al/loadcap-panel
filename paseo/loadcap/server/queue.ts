// Runs one read-only command: `loadcap status --json`. Nothing else, and it writes nothing.
import { execFile } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { type Queue, queueSchema } from "../shared/queue";

// A desktop app can start with a shorter PATH than a terminal has.
const programs = [
  "loadcap",
  join(homedir(), ".local/bin/loadcap"),
  "/opt/homebrew/bin/loadcap",
  "/usr/local/bin/loadcap",
  "/home/linuxbrew/.linuxbrew/bin/loadcap",
];

function run(program: string): Promise<string | null> {
  return new Promise((resolve) => {
    execFile(program, ["status", "--json"], { timeout: 8000, encoding: "utf8" }, (error, stdout) =>
      resolve(error && error.code === "ENOENT" ? null : stdout),
    );
  });
}

async function read(): Promise<Queue> {
  for (const program of programs) {
    const out = await run(program);
    if (out === null) continue;
    try {
      const { snapshot_status, counts, jobs } = JSON.parse(out);
      // Without a fresh answer there are no jobs: that must not look like an empty queue.
      if (snapshot_status === "fresh") return queueSchema.parse({ state: "ok", counts, jobs });
    } catch {}
    return { state: "no-answer" };
  }
  return { state: "not-installed" };
}

let last: { at: number; answer: Promise<Queue> } | undefined;

/** Several open apps and panels share one answer for two seconds. */
export function readQueue(): Promise<Queue> {
  if (!last || Date.now() - last.at > 2000) last = { at: Date.now(), answer: read() };
  return last.answer;
}
