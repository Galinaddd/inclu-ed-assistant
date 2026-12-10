"use client";

import React from "react";
import SubjectSelector from "./SubjectSelector";
import { PendingZone, useDashboardNavigation } from "./DashboardNavigation";
import type { SubjectData } from "../types";

interface SubjectPickerProps {
  childName: string;
  subjects: SubjectData[];
  activeSubject: SubjectData | null;
}

// Вибір предмета: записує обраний предмет в адресу сторінки
export default function SubjectPicker({
  childName,
  subjects,
  activeSubject,
}: SubjectPickerProps) {
  const { selectSubject } = useDashboardNavigation();

  return (
    <PendingZone zone="subjects">
      <SubjectSelector
        childName={childName}
        subjects={subjects}
        activeSubject={activeSubject}
        setActiveSubject={(subj) => subj && selectSubject(subj.id)}
      />
    </PendingZone>
  );
}
