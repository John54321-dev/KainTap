
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export type StudentProfile = {
  id?: string;
  studentId: string;
  fullName: string;
  isActive: boolean;
};

type StudentLoginResponse = {
  valid: boolean;
  message: string;
  student: StudentProfile;
};

type ProfileResponse = {
  success: boolean;
  message?: string;
  student?: StudentProfile;
};

async function readResponse<T>(response: Response): Promise<T> {
  let data: T;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      `Server returned an invalid response. HTTP ${response.status}`
    );
  }

  if (!response.ok) {
    const result = data as { message?: string };

    throw new Error(
      result.message || `Request failed. HTTP ${response.status}`
    );
  }

  return data;
}

// ==========================================
// VERIFY EXISTING STUDENT
// ==========================================

export async function registerOrLoginStudent(
  studentId: string
): Promise<StudentLoginResponse> {
  const normalizedId = studentId.trim().replace(/-/g, "");

  if (!/^[0-9]{7}$/.test(normalizedId)) {
    throw new Error("Student ID must contain exactly 7 digits.");
  }

  const response = await fetch(
    `${API_URL}/api/student-verification/verify`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        studentId: normalizedId,
      }),
    }
  );

  const data = await readResponse<StudentLoginResponse>(response);

  if (!data.valid || !data.student) {
    throw new Error(data.message || "Student verification failed.");
  }

  return data;
}

// ==========================================
// GET STUDENT PROFILE
// ==========================================

export async function getStudentProfile(
  studentId: string
): Promise<StudentProfile> {
  const normalizedId = studentId.trim().replace(/-/g, "");

  if (!/^[0-9]{7}$/.test(normalizedId)) {
    throw new Error("Invalid Student ID.");
  }

  const response = await fetch(
    `${API_URL}/api/student-verification/${normalizedId}/profile`
  );

  const data = await readResponse<ProfileResponse>(response);

  if (!data.student) {
    throw new Error("Student profile was not returned.");
  }

  return data.student;
}

// ==========================================
// STUDENT PROFILE EDITING
// ==========================================

// Student profile changes must be managed by the administrator.
// This export temporarily preserves compatibility with the dashboard.



export async function updateStudentName(
  studentId: string,
  fullName: string
): Promise<StudentProfile> {
  const normalizedId = studentId.trim().replace(/-/g, "");
  const normalizedName = fullName.trim().replace(/\s+/g, " ");

  if (!/^[0-9]{7}$/.test(normalizedId)) {
    throw new Error("Invalid Student ID.");
  }

  if (normalizedName.length < 2 || normalizedName.length > 100) {
    throw new Error("Name must be between 2 and 100 characters.");
  }

  const response = await fetch(
    `${API_URL}/api/student-verification/${normalizedId}/profile`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: normalizedName,
      }),
    }
  );

  const result = await readResponse<ProfileResponse>(response);

  if (!result.success || !result.student) {
    throw new Error(
      result.message || "Unable to update student name."
    );
  }

  return result.student;
}

