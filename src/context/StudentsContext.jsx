import { createContext, useContext, useMemo, useState } from "react";
import { GROUPS, STATUS, mockRecentActivity } from "../data/mockData.js";

export { GROUPS, STATUS };

const StudentsContext = createContext(null);

const initialStudents = mockRecentActivity.map((student) => ({
  id: student.id,
  name: student.name,
  gender: student.avatarVariant === "girl" ? "f" : "m",
  color: student.avatarPalette,
  group:
    student.group === "المستوى الأول"
      ? "g1"
      : student.group === "المستوى الثالث"
        ? "g3"
        : "g2",
  progress: student.hifzProgress,
  status: student.statusTone === "danger" ? "absent" : student.statusTone === "warning" ? "late" : "present",
}));

export function StudentsProvider({ children }) {
  const [students, setStudents] = useState(initialStudents);

  const value = useMemo(
    () => ({
      students,
      storageError: null,
      addStudent: (form) => {
        setStudents((current) => [
          ...current,
          {
            id: `student-${Date.now()}`,
            name: `${form.firstName.trim()} ${form.lastName.trim()}`,
            gender: form.gender,
            color: form.gender === "f" ? "sky" : "emerald",
            group: form.group,
            progress: 0,
            status: "present",
          },
        ]);
      },
    }),
    [students]
  );

  return (
    <StudentsContext.Provider value={value}>
      {children}
    </StudentsContext.Provider>
  );
}

export function useStudents() {
  const context = useContext(StudentsContext);
  if (!context) {
    throw new Error("useStudents must be used within StudentsProvider");
  }
  return context;
}
