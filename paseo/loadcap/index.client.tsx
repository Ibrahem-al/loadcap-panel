import type { PluginClientContext } from "@getpaseo/plugin/client";
import { QueueIcon, QueuePanel } from "./client/queue";

export default function contribute(client: PluginClientContext) {
  client.addSidebarFooterIcon({ id: "queue", title: "Build queue", Component: QueueIcon });
  client.addWorkspacePanel({
    id: "queue",
    title: "Build queue",
    icon: "ListOrdered",
    locations: ["explorer", "workspace"],
    Component: QueuePanel,
  });
  return () => {};
}
