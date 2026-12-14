import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Award,
  Check,
  Code2,
  FolderKanban,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
} from "lucide-react";
import {
  authAPI,
  certificatesAPI,
  contactAPI,
  projectsAPI,
  settingsAPI,
  skillsAPI,
  uploadAPI,
} from "../services/api";
import Login from "./Login";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "skills", label: "Skills", icon: Code2 },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "messages", label: "Messages", icon: Mail },
  { id: "settings", label: "Settings", icon: Settings },
];

const EMPTY_FORMS = {
  projects: { title: "", tech: "", link: "", image: "", desc: "" },
  skills: { name: "", level: "Intermediate", category: "Backend" },
  certificates: { title: "", provider: "", img: "", link: "#" },
};

export default function AdminPanel({ onDataChanged }) {
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const [projects, setProjects] = useState([]);
  const [skills, setSkills] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [messages, setMessages] = useState([]);

  const [workStatus, setWorkStatus] = useState(true);
  const [cvUrl, setCvUrl] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [adminPath, setAdminPath] = useState("love");

  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [formOpen, setFormOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [projRes, skillRes, certRes, msgRes, statusRes, cvRes, profRes, pathRes] =
        await Promise.all([
          projectsAPI.getAll().catch(() => []),
          skillsAPI.getAll().catch(() => []),
          certificatesAPI.getAll().catch(() => []),
          contactAPI.getAllMessages().catch(() => []),
          settingsAPI.getWorkStatus().catch(() => ({ workStatus: true })),
          settingsAPI.getCV().catch(() => ({ cvUrl: "" })),
          settingsAPI.getProfileImage().catch(() => ({ profileImage: "" })),
          settingsAPI.getAdminPath().catch(() => ({ adminPath: "love" })),
        ]);

      setProjects(Array.isArray(projRes) ? projRes : []);
      setSkills(Array.isArray(skillRes) ? skillRes : []);
      setCertificates(Array.isArray(certRes) ? certRes : []);
      setMessages(Array.isArray(msgRes) ? msgRes : []);
      setWorkStatus(Boolean(statusRes?.workStatus));
      setCvUrl(cvRes?.cvUrl || "");
      setProfileImage(profRes?.profileImage || "");
      setAdminPath(pathRes?.adminPath || "love");
      onDataChanged?.();
    } catch {
      setNotice("Some admin data could not be loaded. Verify API connectivity.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const validate = async () => {
      const token = window.sessionStorage.getItem("token");
      if (!token) {
        if (mounted) {
          setLoading(false);
          setAuthReady(true);
        }
        return;
      }

      try {
        await authAPI.me();
        if (!mounted) return;
        setAuthenticated(true);
        await fetchAllData();
      } catch {
        window.sessionStorage.removeItem("token");
        window.sessionStorage.removeItem("username");
        if (mounted) {
          setAuthenticated(false);
          setLoading(false);
        }
      } finally {
        if (mounted) setAuthReady(true);
      }
    };

    validate();
    return () => {
      mounted = false;
    };
  }, []);

  const handleLogin = async () => {
    setAuthenticated(true);
    await fetchAllData();
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem("token");
    window.sessionStorage.removeItem("username");
    setAuthenticated(false);
    setFormOpen(false);
    setEditingItem(null);
  };

  const openNewForm = (tab) => {
    setActiveTab(tab);
    setEditingItem(null);
    setFormData({ ...EMPTY_FORMS[tab] });
    setFormOpen(true);
    setNotice("");
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({ ...item });
    setFormOpen(true);
  };

  const handleImageUpload = async (file, type) => {
    if (!file) return;
    setUploading(true);
    setNotice("");
    try {
      const result = await uploadAPI.uploadImage(file);
      const imageUrl = result.imageUrl;

      if (type === "cv") {
        await settingsAPI.updateCV(imageUrl);
        setCvUrl(imageUrl);
        setNotice("CV uploaded and updated.");
      } else if (type === "profile") {
        await settingsAPI.updateProfileImage(imageUrl);
        setProfileImage(imageUrl);
        setNotice("Profile image updated.");
      } else if (type === "project") {
        setFormData((prev) => ({ ...prev, image: imageUrl }));
        setNotice("Project image uploaded. Save to apply.");
      } else if (type === "certificate") {
        setFormData((prev) => ({ ...prev, img: imageUrl }));
        setNotice("Certificate image uploaded. Save to apply.");
      }
      onDataChanged?.();
    } catch (err) {
      setNotice(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitItem = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice("");
    try {
      if (activeTab === "projects") {
        if (editingItem) await projectsAPI.update(editingItem._id, formData);
        else await projectsAPI.create(formData);
      } else if (activeTab === "skills") {
        if (editingItem) await skillsAPI.update(editingItem._id, formData);
        else await skillsAPI.create(formData);
      } else if (activeTab === "certificates") {
        if (editingItem) await certificatesAPI.update(editingItem._id, formData);
        else await certificatesAPI.create(formData);
      }
      await fetchAllData();
      setFormOpen(false);
      setEditingItem(null);
      setNotice("Changes saved.");
    } catch (err) {
      setNotice(`Could not save: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm("Delete this item permanently?")) return;
    try {
      if (activeTab === "projects") await projectsAPI.delete(id);
      else if (activeTab === "skills") await skillsAPI.delete(id);
      else if (activeTab === "certificates") await certificatesAPI.delete(id);
      else if (activeTab === "messages") await contactAPI.deleteMessage(id);
      await fetchAllData();
      setNotice("Item deleted.");
    } catch (err) {
      setNotice(`Delete failed: ${err.message}`);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await contactAPI.markAsRead(id);
      await fetchAllData();
    } catch (err) {
      setNotice(`Failed to update message: ${err.message}`);
    }
  };

  const handleToggleWorkStatus = async () => {
    try {
      const next = !workStatus;
      await settingsAPI.updateWorkStatus(next);
      setWorkStatus(next);
      setNotice(`Work availability set to ${next ? "Available" : "Unavailable"}.`);
      onDataChanged?.();
    } catch (err) {
      setNotice(`Could not update status: ${err.message}`);
    }
  };

  const handleSaveSettings = async (event) => {
    event.preventDefault();
    if (!/^[a-zA-Z0-9-]+$/.test(adminPath)) {
      setNotice("Admin path may only contain letters, numbers, and hyphens.");
      return;
    }
    setSaving(true);
    try {
      await Promise.all([
        settingsAPI.updateAdminPath(adminPath),
        cvUrl ? settingsAPI.updateCV(cvUrl) : Promise.resolve(),
        profileImage ? settingsAPI.updateProfileImage(profileImage) : Promise.resolve(),
      ]);
      setNotice("Settings saved.");
      onDataChanged?.();
    } catch (err) {
      setNotice(`Could not save settings: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const filteredItems = useMemo(() => {
    const source =
      activeTab === "projects"
        ? projects
        : activeTab === "skills"
          ? skills
          : activeTab === "certificates"
            ? certificates
            : messages;
    const term = search.trim().toLowerCase();
    if (!term) return source;
    return source.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(term),
    );
  }, [activeTab, projects, skills, certificates, messages, search]);

  if (!authReady || (authenticated && loading)) {
    return (
      <div className="admin-loading-screen">
        <Loader2 size={28} className="spin" aria-hidden="true" />
        <p>Preparing Admin Workspace...</p>
      </div>
    );
  }

  if (!authenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <a href="#/" className="admin-back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Portfolio</span>
          </a>
          <span className="admin-title-badge">Control Plane</span>
        </div>

        <nav className="admin-tab-nav" aria-label="Admin sections">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`admin-tab-btn ${activeTab === id ? "is-active" : ""}`}
              onClick={() => {
                setActiveTab(id);
                setFormOpen(false);
                setSearch("");
                setNotice("");
              }}
            >
              <Icon size={15} aria-hidden="true" />
              <span>{label}</span>
              {id === "messages" && unreadCount > 0 && (
                <span className="admin-badge-count">{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>

        <button type="button" className="admin-logout-btn" onClick={handleLogout}>
          <LogOut size={15} aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </header>

      <main className="admin-content">
        {notice && (
          <div className="admin-notice" role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice("")} aria-label="Dismiss">
              ×
            </button>
          </div>
        )}

        {activeTab === "overview" && (
          <div className="admin-overview">
            <div className="admin-stats-row">
              <div className="admin-stat-card">
                <small>Projects</small>
                <strong>{projects.length}</strong>
              </div>
              <div className="admin-stat-card">
                <small>Skills</small>
                <strong>{skills.length}</strong>
              </div>
              <div className="admin-stat-card">
                <small>Certificates</small>
                <strong>{certificates.length}</strong>
              </div>
              <div className="admin-stat-card">
                <small>Inbox Messages</small>
                <strong>{messages.length}</strong>
              </div>
            </div>

            <div className="admin-panel-card">
              <div className="admin-panel-row">
                <div>
                  <h2>Availability Status</h2>
                  <p>Controls the live availability indicator in the hero and contact sections.</p>
                </div>
                <button
                  type="button"
                  className={`admin-status-toggle ${workStatus ? "is-on" : ""}`}
                  onClick={handleToggleWorkStatus}
                >
                  {workStatus ? "Available for Opportunities" : "Unavailable"}
                </button>
              </div>
            </div>
          </div>
        )}

        {(activeTab === "projects" ||
          activeTab === "skills" ||
          activeTab === "certificates" ||
          activeTab === "messages") && (
          <div className="admin-crud-section">
            <div className="admin-toolbar">
              <div className="admin-search">
                <Search size={15} aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${activeTab}...`}
                />
              </div>

              {activeTab !== "messages" && (
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={() => openNewForm(activeTab)}
                >
                  <Plus size={15} aria-hidden="true" />
                  <span>Add {activeTab.slice(0, -1)}</span>
                </button>
              )}
            </div>

            {formOpen && activeTab !== "messages" && (
              <form className="admin-form-card" onSubmit={handleSubmitItem}>
                <h3>
                  {editingItem ? "Edit" : "Create"} {activeTab.slice(0, -1)}
                </h3>

                {activeTab === "projects" && (
                  <div className="admin-form-grid">
                    <label className="admin-field">
                      <span>Title</span>
                      <input
                        type="text"
                        value={formData.title || ""}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-field">
                      <span>Technologies (comma-separated)</span>
                      <input
                        type="text"
                        value={formData.tech || ""}
                        onChange={(e) => setFormData({ ...formData, tech: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-field">
                      <span>Repository / Link URL</span>
                      <input
                        type="text"
                        value={formData.link || ""}
                        onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-field">
                      <span>Image URL</span>
                      <input
                        type="text"
                        value={formData.image || ""}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-field admin-field-full">
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e.target.files?.[0], "project")}
                        disabled={uploading}
                      />
                    </label>
                    <label className="admin-field admin-field-full">
                      <span>Description</span>
                      <textarea
                        rows={3}
                        value={formData.desc || ""}
                        onChange={(e) => setFormData({ ...formData, desc: e.target.value })}
                        required
                      />
                    </label>
                  </div>
                )}

                {activeTab === "skills" && (
                  <div className="admin-form-grid">
                    <label className="admin-field">
                      <span>Skill Name</span>
                      <input
                        type="text"
                        value={formData.name || ""}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-field">
                      <span>Category</span>
                      <input
                        type="text"
                        value={formData.category || ""}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-field">
                      <span>Level</span>
                      <select
                        value={formData.level || "Intermediate"}
                        onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                    </label>
                  </div>
                )}

                {activeTab === "certificates" && (
                  <div className="admin-form-grid">
                    <label className="admin-field">
                      <span>Title</span>
                      <input
                        type="text"
                        value={formData.title || ""}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-field">
                      <span>Provider</span>
                      <input
                        type="text"
                        value={formData.provider || ""}
                        onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-field">
                      <span>Verification Link</span>
                      <input
                        type="text"
                        value={formData.link || ""}
                        onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Image URL</span>
                      <input
                        type="text"
                        value={formData.img || ""}
                        onChange={(e) => setFormData({ ...formData, img: e.target.value })}
                        required
                      />
                    </label>
                    <label className="admin-field admin-field-full">
                      <span>Upload Certificate Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e.target.files?.[0], "certificate")}
                        disabled={uploading}
                      />
                    </label>
                  </div>
                )}

                <div className="admin-form-actions">
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => setFormOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="admin-btn-primary" disabled={saving || uploading}>
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            )}

            <div className="admin-items-list">
              {filteredItems.length === 0 ? (
                <p className="admin-empty">No entries found.</p>
              ) : (
                filteredItems.map((item) => (
                  <div className="admin-item-row" key={item._id}>
                    <div className="admin-item-info">
                      <strong>{item.title || item.name || item.subject}</strong>
                      <p>
                        {item.desc ||
                          item.message ||
                          [item.category, item.level, item.provider].filter(Boolean).join(" · ")}
                      </p>
                      {item.email && (
                        <small>
                          From: {item.name} ({item.email})
                        </small>
                      )}
                    </div>
                    <div className="admin-item-actions">
                      {activeTab === "messages" && !item.read && (
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => handleMarkRead(item._id)}
                          title="Mark as read"
                        >
                          <Check size={15} aria-hidden="true" />
                        </button>
                      )}
                      {activeTab !== "messages" && (
                        <button
                          type="button"
                          className="admin-icon-btn"
                          onClick={() => handleEdit(item)}
                          title="Edit"
                        >
                          <Pencil size={15} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        className="admin-icon-btn is-danger"
                        onClick={() => handleDeleteItem(item._id)}
                        title="Delete"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <form className="admin-form-card" onSubmit={handleSaveSettings}>
            <h3>Portfolio Settings</h3>
            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Admin Route Path</span>
                <input
                  type="text"
                  value={adminPath}
                  onChange={(e) => setAdminPath(e.target.value)}
                  required
                />
              </label>

              <label className="admin-field">
                <span>CV URL</span>
                <input
                  type="text"
                  value={cvUrl}
                  onChange={(e) => setCvUrl(e.target.value)}
                />
              </label>

              <label className="admin-field">
                <span>Upload New CV (Image / PDF)</span>
                <div className="admin-upload-row">
                  <Upload size={15} aria-hidden="true" />
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleImageUpload(e.target.files?.[0], "cv")}
                    disabled={uploading}
                  />
                </div>
              </label>

              <label className="admin-field">
                <span>Profile Image URL</span>
                <input
                  type="text"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                />
              </label>

              <label className="admin-field admin-field-full">
                <span>Upload Profile Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files?.[0], "profile")}
                  disabled={uploading}
                />
              </label>
            </div>

            <div className="admin-form-actions">
              <button type="submit" className="admin-btn-primary" disabled={saving || uploading}>
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
