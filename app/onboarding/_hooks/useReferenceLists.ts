"use client";

import { useEffect, useState } from "react";
import { createClientConnection } from "@/app/utils/supabase/client";

export interface ReferenceItem {
  code?: string;
  id?: string; // Для програм
  level_number?: number;
  title: string;
  description: string;
}

// Довідники МОН для форми дитини: діагнози, рівні підтримки, програми.
// Використовується в онбордингу та у вікні редагування дитини.
export function useReferenceLists() {
  const [diagnosesList, setDiagnosesList] = useState<ReferenceItem[]>([]);
  const [supportLevelsList, setSupportLevelsList] = useState<ReferenceItem[]>(
    [],
  );
  const [programsList, setProgramsList] = useState<ReferenceItem[]>([]);
  const [loadingRefs, setLoadingRefs] = useState(true);
  const [refsError, setRefsError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClientConnection();
    const fetchReferences = async () => {
      try {
        const { data: diagData, error: diagErr } = await supabase.from(
          "ref_diagnoses",
        ).select(`
          code,
          title,
          description,
          group_id,
          ref_diagnosis_groups (
            id,
            title,
            sort_order
          )
        `);

        const { data: supportData, error: supportErr } = await supabase
          .from("ref_support_levels")
          .select("level_number, title, description");

        const { data: programData, error: programErr } = await supabase
          .from("educational_programs")
          .select("id, program_name, description");

        if (diagErr) console.error("Помилка діагнозів:", diagErr);
        if (supportErr) console.error("Помилка рівнів:", supportErr);
        if (programErr) console.error("Помилка програм:", programErr);

        if (diagData) setDiagnosesList(diagData as unknown as ReferenceItem[]);
        if (supportData) setSupportLevelsList(supportData as ReferenceItem[]);

        if (programData) {
          setProgramsList(
            programData.map((p) => ({
              id: p.id,
              title: p.program_name,
              description: p.description,
            })),
          );
        }
      } catch (err) {
        console.error("Глобальна помилка завантаження довідників МОН:", err);
        setRefsError("Не вдалося завантажити системні довідники з бази.");
      } finally {
        setLoadingRefs(false);
      }
    };
    fetchReferences();
  }, []);

  return {
    diagnosesList,
    supportLevelsList,
    programsList,
    loadingRefs,
    refsError,
  };
}
