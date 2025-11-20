"use client";

import React, { useState } from "react";
import { validateLocation } from "@/utils/location";
import { useRouter } from "next/navigation";

export default function AutoAttendancePage() {
  const [companyAddress, setCompanyAddress] = useState("");
  const router = useRouter();

  const handleRegisterAddress = async () => {
    if (!companyAddress.trim()) {
      alert("Please enter a valid company address.");
      return;
    }

    const inRange = await validateLocation(companyAddress);

    if (inRange) {
      router.push("/profile/biometric"); // ✅ Only go if in range
    } else {
      alert("❌ You are not within the required range to register attendance.");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Auto Attendance</h1>
      <input
        type="text"
        placeholder="Enter company address"
        value={companyAddress}
        onChange={(e) => setCompanyAddress(e.target.value)}
        style={{ padding: 8, width: "300px", marginRight: 8 }}
      />
      <button
        onClick={handleRegisterAddress}
        style={{ padding: "8px 16px", backgroundColor: "blue", color: "white" }}
      >
        Register Address
      </button>
    </div>
  );
}
