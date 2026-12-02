"use client";

import * as React from "react";
import type { PrincipalUser } from "@/types/principal";

export type { PrincipalUser } from "@/types/principal";

const PrincipalContext = React.createContext<PrincipalUser | null>(null);

export function PrincipalProvider({
  user,
  children,
}: {
  user: PrincipalUser;
  children: React.ReactNode;
}) {
  return (
    <PrincipalContext.Provider value={user}>{children}</PrincipalContext.Provider>
  );
}

export function usePrincipal() {
  return (
    React.useContext(PrincipalContext) ?? {
      name: "Admin",
      email: "",
      initials: "AD",
      roleName: "Admin",
    }
  );
}
