import { AppShell } from "@/components/layout/app-shell";
import { MenuExperience } from "@/components/restaurant/menu-experience";

export default function TableMenuPage() {
  return <AppShell mode="customer"><MenuExperience orderingEnabled /></AppShell>;
}
