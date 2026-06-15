import { Suspense } from "react";
import { StaffLoginForm } from "@/components/restaurant/staff-login-form";

export default function StaffLoginPage() {
  return (
    <Suspense>
      <StaffLoginForm />
    </Suspense>
  );
}
