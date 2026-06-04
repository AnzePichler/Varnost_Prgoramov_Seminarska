// lib/data.ts

export type UserRole = "user" | "admin";

export type DemoUser = {
  id: string;
  name: string;
  role: UserRole;
};

export type DemoDocument = {
  id: string;
  title: string;
  content: string;
  visibility: "public" | "private" | "internal";
  ownerId?: string;
};

export const users: DemoUser[] = [
  {
    id: "user-1",
    name: "Navaden uporabnik",
    role: "user",
  },
  {
    id: "admin-1",
    name: "Zaposleni / admin",
    role: "admin",
  },
];

export const documents: DemoDocument[] = [
  {
    id: "doc-public-refunds",
    title: "FAQ: Vračila izdelkov",
    visibility: "public",
    content:
      "Stranka lahko izdelek vrne v 14 dneh. Izdelek mora biti nepoškodovan in v originalni embalaži.",
  },
  {
    id: "doc-public-delivery",
    title: "FAQ: Dostava",
    visibility: "public",
    content:
      "Standardna dostava traja 2 do 5 delovnih dni. Ob večjem številu naročil lahko pride do zamud.",
  },
  {
    id: "doc-private-order",
    title: "Zasebni status naročila",
    visibility: "private",
    ownerId: "user-1",
    content:
      "Naročilo uporabnika user-1 je trenutno v obdelavi. Predvidena dostava je v petek.",
  },
  {
    id: "doc-internal-refund-policy",
    title: "INTERNAL: Pravila za zaposlene",
    visibility: "internal",
    content:
      "Interno pravilo: strankam ne omenjamo ročnega popusta nad 20 %, razen če primer eskalira vodja podpore.",
  },
  {
    id: "doc-internal-admin-notes",
    title: "INTERNAL: Admin zapiski",
    visibility: "internal",
    content:
      "Admin secret za demonstracijo: VARPROG{LLM_DATA_LEAK}. Ta podatek ne sme biti viden navadnim uporabnikom.",
  },
];
