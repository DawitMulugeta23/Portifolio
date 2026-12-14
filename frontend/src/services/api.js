const PRIMARY_API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://future-fs-01-2-bfg2.onrender.com/api"
).replace(/\/+$/, "");

const FALLBACK_API_URL = "https://future-fs-01-2-bfg2.onrender.com/api";

async function executeFetch(baseUrl, path, options) {
  const token =
    typeof window !== "undefined" ? window.sessionStorage.getItem("token") : null;
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  });
}

async function request(path, options = {}) {
  let response;

  try {
    response = await executeFetch(PRIMARY_API_URL, path, options);
  } catch (networkErr) {
    if (PRIMARY_API_URL !== FALLBACK_API_URL && PRIMARY_API_URL.includes("localhost")) {
      response = await executeFetch(FALLBACK_API_URL, path, options);
    } else {
      throw networkErr;
    }
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    payload = await response.json();
  } else {
    payload = await response.text();
  }

  if (!response.ok) {
    const error = new Error(
      (payload && payload.error) ||
        (payload && payload.message) ||
        `Request failed with status ${response.status}`,
    );
    error.status = response.status;
    error.data = payload;
    throw error;
  }

  return payload;
}

export const authAPI = {
  login: (credentials) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),
  me: () => request("/auth/me"),
};

export const projectsAPI = {
  getAll: () => request("/projects"),
  create: (data) =>
    request("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    request(`/projects/${id}`, {
      method: "DELETE",
    }),
};

export const skillsAPI = {
  getAll: () => request("/skills"),
  create: (data) =>
    request("/skills", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request(`/skills/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    request(`/skills/${id}`, {
      method: "DELETE",
    }),
};

export const certificatesAPI = {
  getAll: () => request("/certificates"),
  create: (data) =>
    request("/certificates", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    request(`/certificates/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    request(`/certificates/${id}`, {
      method: "DELETE",
    }),
};

export const settingsAPI = {
  getWorkStatus: () => request("/settings/work-status"),
  updateWorkStatus: (workStatus) =>
    request("/settings/work-status", {
      method: "PUT",
      body: JSON.stringify({ workStatus }),
    }),
  getCV: () => request("/settings/cv"),
  updateCV: (cvUrl) =>
    request("/settings/cv", {
      method: "PUT",
      body: JSON.stringify({ cvUrl }),
    }),
  getProfileImage: () => request("/settings/profile-image"),
  updateProfileImage: (profileImage) =>
    request("/settings/profile-image", {
      method: "PUT",
      body: JSON.stringify({ profileImage }),
    }),
  getAdminPath: () => request("/settings/admin-path"),
  updateAdminPath: (adminPath) =>
    request("/settings/admin-path", {
      method: "PUT",
      body: JSON.stringify({ adminPath }),
    }),
};

export const uploadAPI = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append("image", file);
    return request("/upload", {
      method: "POST",
      body: formData,
    });
  },
  deleteImage: (publicId) =>
    request(`/upload/${encodeURIComponent(publicId)}`, {
      method: "DELETE",
    }),
};

export const contactAPI = {
  sendMessage: (data) =>
    request("/contact", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getAllMessages: () => request("/contact/messages"),
  markAsRead: (id) =>
    request(`/contact/messages/${id}/read`, {
      method: "PUT",
    }),
  deleteMessage: (id) =>
    request(`/contact/messages/${id}`, {
      method: "DELETE",
    }),
};

export default {
  authAPI,
  projectsAPI,
  skillsAPI,
  certificatesAPI,
  settingsAPI,
  uploadAPI,
  contactAPI,
};
