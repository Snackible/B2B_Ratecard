import OrderFlow from "@/components/OrderFlow";
import { getCatalog, getHamperConfig, getRateCard, getSettings } from "@/lib/storage";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; edit?: string }>;
}) {
  const { from, edit } = await searchParams;
  const snapshotId = edit ?? from;
  const [items, hamperConfig, settings, initialSnapshot] = await Promise.all([
    getCatalog(),
    getHamperConfig(),
    getSettings(),
    snapshotId ? getRateCard(snapshotId) : Promise.resolve(null),
  ]);

  return (
    <OrderFlow
      initialItems={items}
      initialHamperConfig={hamperConfig}
      initialSettings={settings}
      initialSnapshot={initialSnapshot}
      editId={edit && initialSnapshot ? edit : null}
    />
  );
}
