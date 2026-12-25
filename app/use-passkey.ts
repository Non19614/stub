"use client";

import { useEffect, useState } from "react";
import { canPasskey } from "./wallet";

/** True once we know that this device can use a passkey here. */
export function usePasskey(): boolean {
  const [can, setCan] = useState(false);
  useEffect(() => void canPasskey().then(setCan), []);
  return can;
}
