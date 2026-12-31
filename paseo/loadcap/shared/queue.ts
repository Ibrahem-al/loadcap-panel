import { defineRpc } from "@getpaseo/plugin";
import { z } from "zod";

// The part of `loadcap status --json` that is shown. Commands, folders and process numbers are not in it.
const job = z.object({
  label: z.string().nullish(),
  state: z.string(),
  position: z.number().nullish(),
  reason: z.string().nullish(),
});

export const queueSchema = z.discriminatedUnion("state", [
  z.object({ state: z.literal("ok"), counts: z.record(z.string(), z.number()), jobs: z.array(job) }),
  z.object({ state: z.literal("no-answer") }),
  z.object({ state: z.literal("not-installed") }),
]);
export type Queue = z.infer<typeof queueSchema>;
export type Job = z.infer<typeof job>;

// Without `permissions` only owners of the host may ask. The queue is one for the whole computer, not for one project.
export const queueRpc = defineRpc({ name: "queue.read", input: z.object({}), output: queueSchema });
