import { JoinedEventsClient } from "@/components/events/JoinedEventsClient";

export const metadata = {
  title: "Joined Events | ImpactLink",
  description: "View all upcoming and past community events you have joined.",
};

export default function JoinedEventsPage() {
  return <JoinedEventsClient />;
}
