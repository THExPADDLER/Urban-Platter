import { Suspense } from "react";
import { StaffLoginForm } from "@/components/restaurant/staff-login-form";

export default function RestaurentControlRoomPage() {
  return (
    <Suspense>
      <StaffLoginForm />
    </Suspense>
  );
}
