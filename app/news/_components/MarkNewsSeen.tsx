"use client";

import { useEffect } from "react";
import { markNewsSeen } from "../_hooks/useNewsSeen";

// Невидимий помічник: відкрили сторінку новин — крапка на 🔔 зникає
export default function MarkNewsSeen({ latestId }: { latestId: string }) {
  useEffect(() => {
    if (latestId) markNewsSeen(latestId);
  }, [latestId]);

  return null;
}
