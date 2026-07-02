import { getTeams } from "@/actions/teams";
import TeamsListClient from "@/components/teams/TeamsListClient";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function TeamsPage() {
  const teams = await getTeams();
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders
  });
  const currentUserId = session?.user?.id;

  return <TeamsListClient initialTeams={teams} currentUserId={currentUserId!} />;
}
