import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "./components/layout/MainLayout.jsx";
import AddStudentPage from "./pages/Students/AddStudent.jsx";
import StudentsPage from "./pages/Students/Students.jsx";
import TeacherCreatePage from "./pages/Teachers/TeacherCreate.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Navigate to="/students" replace />} />
        <Route path="students" element={<StudentsPage />} />
        <Route path="students/new" element={<AddStudentPage />} />
        <Route path="teachers" element={<TeacherCreatePage />} />
        <Route path="teachers/new" element={<TeacherCreatePage />} />
        <Route path="*" element={<Navigate to="/students" replace />} />
      </Route>
    </Routes>
  );
}
