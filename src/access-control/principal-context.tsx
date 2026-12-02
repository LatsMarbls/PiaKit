"use client";

import * as React from "react";

export type PrincipalUser = {
  name: string;
  email: string;
  initials: string;
  roleName: string;
  theme?: string;
  accent?: string;
};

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
