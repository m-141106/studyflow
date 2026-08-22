const API_URL = process.env.NEXT_PUBLIC_API_URL;
async function request(endpoint, options = {}) {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("access_token")
      : null;

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let message = "Something went wrong";

    try {
      const data = await response.json();
      message = data.detail || message;
    } catch {
      // Ignore invalid error response
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

/* =========================
   AUTH
========================= */

export async function registerUser(data) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function loginUser(data) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getCurrentUser() {
  return request("/auth/me");
}

/* =========================
   SUBJECTS
========================= */

export async function getSubjects() {
  return request("/subjects/");
}

export async function getSubject(id) {
  return request(`/subjects/${id}`);
}

export async function createSubject(data) {
  return request("/subjects/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateSubject(id, data) {
  return request(`/subjects/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteSubject(id) {
  return request(`/subjects/${id}`, {
    method: "DELETE",
  });
}

/* =========================
   TASKS
========================= */

export async function getTasks() {
  return request("/tasks/");
}

export async function getTask(id) {
  return request(`/tasks/${id}`);
}

export async function createTask(data) {
  return request("/tasks/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateTask(id, data) {
  return request(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteTask(id) {
  return request(`/tasks/${id}`, {
    method: "DELETE",
  });
}

/* =========================
   EXAMS
========================= */

export async function getExams() {
  return request("/exams/");
}

export async function getExam(id) {
  return request(`/exams/${id}`);
}

export async function createExam(data) {
  return request("/exams/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateExam(id, data) {
  return request(`/exams/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteExam(id) {
  return request(`/exams/${id}`, {
    method: "DELETE",
  });
}

/* =========================
   STUDY SESSIONS
========================= */

export async function getStudySessions() {
  return request("/study-sessions/");
}

export async function getStudySession(id) {
  return request(`/study-sessions/${id}`);
}

export async function createStudySession(data) {
  return request("/study-sessions/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateStudySession(id, data) {
  return request(`/study-sessions/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteStudySession(id) {
  return request(`/study-sessions/${id}`, {
    method: "DELETE",
  });
}