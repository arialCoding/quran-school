import { createContext, useContext, useEffect, useState } from "react";
import { STUDENTS } from "../data/mockData.js";

const STORAGE_KEY = "quran-school-students";
const COLORS = ["#d9a441", "#3b5bb5", "#c8404f", "#7a3fc0", "#2b8fa3", "#0f6b4a"];
const StudentsContext = createContext(null);

function getInitialState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) return { students: STUDENTS, storageError: "" };

    const students = JSON.parse(stored);
    if (!Array.isArray(students)) {
      throw new Error("Stored student data must be an array.");
    }

    return { students, storageError: "" };
  } catch (error) {
    console.error("Could not load saved student data.", error);
    return {
      students: STUDENTS,
      storageError: "تعذر تحميل بيانات الطلاب المحفوظة؛ تُعرض البيانات التجريبية مؤقتاً.",
    };
  }
}

export function StudentsProvider({ children }) {
  const [initialState] = useState(getInitialState);
  const [students, setStudents] = useState(initialState.students);
  const [storageError, setStorageError] = useState(initialState.storageError);

  useEffect(() => {
    if (storageError) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch (error) {
      console.error("Could not save student data.", error);
      setStorageError("تعذر حفظ بيانات الطلاب على هذا الجهاز.");
    }
  }, [students, storageError]);

  const addStudent = (data) => {
    const student = {
      id: Date.now(),
      name: `${data.firstName.trim()} ${data.lastName.trim()}`,
      group: data.group,
      progress: 0,
      status: "present",
      gender: data.gender,
      color: COLORS[students.length % COLORS.length],
      birthDate: data.birthDate,
      guardianPhone: data.guardianPhone,
      schoolLevel: data.schoolLevel,
      memorized: data.memorized,
    };
    setStudents((current) => [student, ...current]);
  };

  return (
    <StudentsContext.Provider value={{ students, addStudent, storageError }}>
      {children}
    </StudentsContext.Provider>
  );
}

export function useStudents() {
  const context = useContext(StudentsContext);
  if (!context) {
    throw new Error("useStudents must be used within a StudentsProvider.");
  }
  return context;
}
