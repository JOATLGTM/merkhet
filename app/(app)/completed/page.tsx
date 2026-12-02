import { Suspense } from "react";

import Loader from "@/components/kokonutui/loader";
import { CompletedProjectsClient } from "@/components/projects/completed-projects-client";
import { getSessionUser } from "@/lib/auth/session";
import {
  listCompletedProjects,
  listConsultants,
  listCustomers,
  listUsers,
} from "@/lib/db/repo";
import { isAdmin } from "@/lib/types";

async function CompletedLoaded() {
  const [projects, users, customers, consultants, sessionUser] =
    await Promise.all([
      listCompletedProjects(),
      listUsers(),
      listCustomers(),
      listConsultants(),
      getSessionUser(),
    ]);
  return (
    <CompletedProjectsClient
      projects={projects}
      users={users}
      customers={customers}
      consultants={consultants}
      canRestore={isAdmin(sessionUser)}
    />
  );
}

export default function CompletedProjectsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-0 flex-1 flex-col">
          <header className="border-b border-rule bg-surface px-5 py-3">
            <h1 className="page-title">Completed projects</h1>
          </header>
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <Loader title="Loading completed projects…" />
          </div>
        </div>
      }
    >
      <CompletedLoaded />
    </Suspense>
  );
}
