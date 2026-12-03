import { ManageEventsClient } from "@/components/events/ManageEventsClient";

export const metadata = {
  title: "Manage Events | ImpactLink",
  description: "Edit or delete the community events you have created.",
};

export default function ManageEventsPage() {
  return <ManageEventsClient />;
}
