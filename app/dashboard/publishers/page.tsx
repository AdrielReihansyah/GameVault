import { listAllPublishers } from "@/lib/data";
import { AdminPublishersManager } from "@/components/dashboard/admin-publishers-manager";

export default async function DashboardPublishersPage() {
  const publishers = await listAllPublishers();
  return <AdminPublishersManager publishers={publishers} />;
}
