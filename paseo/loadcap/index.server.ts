import type { PluginServerContext } from "@getpaseo/plugin/server";
import { readQueue } from "./server/queue";
import { queueRpc } from "./shared/queue";

export default function contribute(server: PluginServerContext) {
  server.handle(queueRpc, readQueue);
  return () => {};
}
