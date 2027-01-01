import {
  type PluginPopoverProps,
  type PluginSidebarItemProps,
  type PluginWorkspacePanelProps,
  useRpc,
} from "@getpaseo/plugin/client";
import { ExternalLink, ScrollView, SidebarFooterIcon } from "@getpaseo/plugin/client/ui";
import { useQuery } from "@tanstack/react-query";
import { Text, View } from "react-native";
import { type Job, type Queue, queueRpc } from "../shared/queue";

type Theme = PluginPopoverProps["theme"];

function useQueue(hostId: string, seconds: number) {
  const read = useRpc(queueRpc);
  return useQuery({
    queryKey: ["loadcap-queue", hostId],
    queryFn: () => read({}),
    refetchInterval: seconds * 1000,
    retry: false,
  });
}

/** Running first, then the waiting ones in their order, also those that were paused while they waited. */
function ordered(jobs: readonly Job[]) {
  const place = (job: Job) => job.position ?? (job.state === "queued" ? 9999 : 0);
  return [...jobs].sort((a, b) => place(a) - place(b));
}

function detail(job: Job) {
  const place = job.position ? `number ${job.position} in the queue` : "";
  if (job.state !== "queued") return [job.state, place].filter(Boolean).join(", ");
  return [place || "waiting", job.reason].filter(Boolean).join(", ");
}

function summary(counts: Record<string, number>) {
  const { running = 0, queued = 0, ...others } = counts;
  const more = Object.entries(others).filter(([, n]) => n).map(([state, n]) => `, ${n} ${state}`);
  return `${running} running, ${queued} waiting${more.join("")}`;
}

function Body({ queue, error, theme }: { queue?: Queue; error: Error | null; theme: Theme }) {
  const base = theme.fontSize?.base ?? 14;
  const text = { color: theme.colors.foreground, fontSize: base };
  const quiet = { color: theme.colors.foregroundMuted, fontSize: theme.fontSize?.sm ?? 12 };
  const code = { ...text, fontFamily: "monospace", fontSize: theme.fontSize?.code ?? 12 };

  if (error) return <Text style={text}>{`Paseo gave no answer: ${error.message}`}</Text>;
  if (!queue) return <Text style={quiet}>Reading the queue</Text>;
  if (queue.state === "not-installed")
    return (
      <>
        <Text style={text}>This shows the queue of loadcap, which was not found on this host.</Text>
        <ExternalLink href="https://github.com/Ibrahem-al/loadcap#install">How to install loadcap</ExternalLink>
      </>
    );
  if (queue.state === "no-answer")
    return (
      <>
        <Text style={text}>loadcap gives no answer. Start it in a terminal on this host:</Text>
        <Text selectable style={code}>loadcap start</Text>
      </>
    );
  if (!queue.jobs.length)
    return (
      <>
        <Text style={text}>Nothing is running or waiting.</Text>
        <Text style={quiet}>Commands appear here when they start with loadcap run, for example:</Text>
        <Text selectable style={code}>loadcap run -- npm test</Text>
      </>
    );
  return (
    <>
      <Text style={{ ...text, fontWeight: "600" }}>{summary(queue.counts)}</Text>
      {ordered(queue.jobs).map((job, index) => (
        <View key={index} style={{ gap: 2, paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
          <Text style={text}>{job.label || "without a name"}</Text>
          <Text style={quiet}>{detail(job)}</Text>
        </View>
      ))}
    </>
  );
}

function QueuePopover({ theme, host }: PluginPopoverProps) {
  const { data, error } = useQueue(host.id, 3);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
      <Body queue={data} error={error} theme={theme} />
    </ScrollView>
  );
}

export function QueuePanel({ theme, host, layout }: PluginWorkspacePanelProps) {
  const { data, error } = useQueue(host.id, 3);
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.surface0 }}
      contentContainerStyle={{ padding: layout.compact ? 16 : 24, gap: 8 }}
    >
      <Body queue={data} error={error} theme={theme} />
    </ScrollView>
  );
}

/** The number on the icon is how many commands wait. */
export function QueueIcon({ host, openPopover }: PluginSidebarItemProps) {
  const { data } = useQueue(host.id, 15);
  const waiting = data?.state === "ok" ? (data.counts.queued ?? 0) : 0;
  return (
    <SidebarFooterIcon
      icon="ListOrdered"
      badge={waiting ? { text: String(waiting), accessibilityLabel: `${waiting} waiting` } : undefined}
      onPress={() => openPopover(QueuePopover)}
    />
  );
}
