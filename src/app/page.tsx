import { prisma } from "@/lib/prisma";
import HomePortal from "@/components/HomePortal";

export default async function Home() {
  // Fetch all available events from the database
  const events = await prisma.event.findMany({
    orderBy: { date: "asc" },
  });

  // Fetch registration counts grouped by event_id
  const registrationCounts = await prisma.registration.groupBy({
    by: ["event_id"],
    _count: {
      id: true,
    },
  });

  // Map counts to event_id keys
  const countsMap = registrationCounts.reduce((acc, curr) => {
    acc[curr.event_id] = curr._count.id;
    return acc;
  }, {} as Record<string, number>);

  return <HomePortal events={events} countsMap={countsMap} />;
}
