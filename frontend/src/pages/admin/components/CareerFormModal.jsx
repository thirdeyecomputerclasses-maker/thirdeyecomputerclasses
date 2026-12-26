import React, { useState, useEffect } from "react";
import {
  X,
  Briefcase,
  Building2,
  Users,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  FileText,
} from "lucide-react";
import "./JobFormModal.css";

const DEPARTMENTS = [
  "Teaching & Faculty",
  "Career Counseling",
  "Branch Management",
  "Digital Marketing",
  "Operations & Admin",
  "Placement Cell",
  "Technical Support",
];

const EMPLOYMENT_TYPES = ["Full Time", "Part Time", "Contract", "Internship"];

const POSTED_TAGS = [
  "Active Now",
  "Urgent Hiring",
  "Hot Role",
  "Immediate Joiner",
  "Weekend / Part Time",
];

const slugify = (text) =>
  (text || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function CareerFormModal({
  isOpen,
  career,
  onClose,
  onSave,
  isSaving,
}) {
  const [activeTab, setActiveTab] = useState("core");

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    department: "Teaching & Faculty",
    branchLocation: "Jaipur (Multiple Branches)",
    employmentType: "Full Time",
    salary: "₹20,000 – ₹35,000 / month",
    openings: "1 Vacancy",
    experience: "1 – 3 Years",
    postedDate: "Active Now",
    description: "",
    responsibilities: [
      "Deliver high-quality classroom training or operational execution at ThirdEye",
      "Support student success and collaborate with branch leadership",
    ],
    requirements: [
      "Strong practical subject knowledge and clear student communication",
      "Positive mentoring mindset aligned with ThirdEye academic standards",
    ],
    aliases: "",
    isActive: true,
  });

  const [newResp, setNewResp] = useState("");
  const [newReq, setNewReq] = useState("");

  useEffect(() => {
    if (career) {
      setFormData({
        title: career.title || "",
        slug: career.slug || "",
        department: career.department || "Teaching & Faculty",
        branchLocation: career.branchLocation || "Jaipur (Multiple Branches)",
        employmentType: career.employmentType || "Full Time",
        salary: career.salary || "",
        openings: career.openings || "1 Vacancy",
        experience: career.experience || "1 – 3 Years",
        postedDate: career.postedDate || "Active Now",
        description: career.description || "",
        responsibilities:
          Array.isArray(career.responsibilities) && career.responsibilities.length > 0
            ? career.responsibilities
            : [""],
        requirements:
          Array.isArray(career.requirements) && career.requirements.length > 0
            ? career.requirements
            : [""],
        aliases: Array.isArray(career.aliases)
          ? career.aliases.join(", ")
          : career.aliases || "",
        isActive: career.isActive !== false,
      });
    } else {
      setFormData({
        title: "",
        slug: "",
        department: "Teaching & Faculty",
        branchLocation: "Jaipur (Multiple Branches)",
        employmentType: "Full Time",
        salary: "₹20,000 – ₹35,000 / month",
        openings: "1 Vacancy",
        experience: "1 – 3 Years",
        postedDate: "Active Now",
        description: "",
        responsibilities: [
          "Deliver practical sessions / branch tasks with student-first excellence",
          "Collaborate closely with ThirdEye academic & management teams",
        ],
        requirements: [
          "Relevant practical expertise and fluent Hindi/English communication",
          "Commitment to campus quality and student outcomes",
        ],
        aliases: "",
        isActive: true,
      });
    }
    setActiveTab("core");
  }, [career, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      };
      if (name === "title" && !career) {
        updated.slug = slugify(value);
      }
      return updated;
    });
  };

  const handleAddResp = () => {
    if (!newResp.trim()) return;
    setFormData((prev) => ({
      ...prev,
      responsibilities: [...prev.responsibilities, newResp.trim()],
    }));
    setNewResp("");
  };

  const handleRemoveResp = (idx) => {
    setFormData((prev) => ({
      ...prev,
      responsibilities: prev.responsibilities.filter((_, i) => i !== idx),
    }));
  };

  const handleAddReq = () => {
    if (!newReq.trim()) return;
    setFormData((prev) => ({
      ...prev,
      requirements: [...prev.requirements, newReq.trim()],
    }));
    setNewReq("");
  };

  const handleRemoveReq = (idx) => {
    setFormData((prev) => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.title ||
      !formData.department ||
      !formData.branchLocation ||
      !formData.salary ||
      !formData.description
    ) {
      alert(
        "Please fill in Role Title, Department, Branch Location, Compensation, and Role Description (under Role & Checklist tab)."
      );
      return;
    }

    const payload = {
      ...formData,
      slug: formData.slug ? slugify(formData.slug) : slugify(formData.title),
      aliases: formData.aliases
        ? formData.aliases
            .split(",")
            .map((s) => slugify(s))
            .filter(Boolean)
        : [],
    };

    onSave(payload);
  };

  if (!isOpen) return null;

  return (
    <div className="job-modal-backdrop" onClick={onClose}>
      <div
        className="job-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="job-modal-header">
          <div className="modal-header-titles">
            <span className="modal-header-badge">
              <Briefcase size={14} />
              <span>
                {career
                  ? "EDIT THIRDEYE CAREER OPENING"
                  : "ADD THIRDEYE INTERNAL OPENING"}
              </span>
            </span>
            <h2 className="modal-main-heading">
              {career
                ? `Edit: ${career.title}`
                : "Create ThirdEye Career Role (MongoDB)"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="job-modal-close-icon"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="job-modal-tab-bar">
          <button
            type="button"
            onClick={() => setActiveTab("core")}
            className={`tab-bar-btn ${activeTab === "core" ? "tab-active" : ""}`}
          >
            <Building2 size={15} />
            <span>Role &amp; Campus</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("vacancies")}
            className={`tab-bar-btn ${activeTab === "vacancies" ? "tab-active" : ""}`}
          >
            <Users size={15} />
            <span>Vacancies &amp; Status</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("details")}
            className={`tab-bar-btn ${activeTab === "details" ? "tab-active" : ""}`}
          >
            <FileText size={15} />
            <span>Role &amp; Checklist</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="job-modal-form-content">
          {activeTab === "core" && (
            <div className="modal-tab-pane">
              <div className="modal-fields-grid-2">
                <div className="modal-field-item">
                  <label className="field-title">
                    Role Title <span className="req-star">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Python Technical Trainer, Academic Counselor..."
                    className="modal-text-control"
                  />
                </div>

                <div className="modal-field-item">
                  <label className="field-title">
                    Branch / Campus Location <span className="req-star">*</span>
                  </label>
                  <input
                    type="text"
                    name="branchLocation"
                    value={formData.branchLocation}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Malviya Nagar & Sodala, Jaipur"
                    className="modal-text-control"
                  />
                </div>
              </div>

              <div className="modal-fields-grid-3">
                <div className="modal-field-item">
                  <label className="field-title">Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="modal-select-control"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="modal-field-item">
                  <label className="field-title">Employment Type</label>
                  <select
                    name="employmentType"
                    value={formData.employmentType}
                    onChange={handleChange}
                    className="modal-select-control"
                  >
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="modal-field-item">
                  <label className="field-title">
                    Compensation Package <span className="req-star">*</span>
                  </label>
                  <input
                    type="text"
                    name="salary"
                    value={formData.salary}
                    onChange={handleChange}
                    required
                    placeholder="e.g. ₹22,000 – ₹35,000 / month"
                    className="modal-text-control"
                  />
                </div>
              </div>

              <div className="modal-fields-grid-2">
                <div className="modal-field-item">
                  <label className="field-title">
                    Custom URL Slug (Live at /careers/:slug)
                  </label>
                  <div className="slug-input-wrapper">
                    <span className="slug-prefix">/careers/</span>
                    <input
                      type="text"
                      name="slug"
                      value={formData.slug}
                      onChange={handleChange}
                      placeholder="python-technical-trainer"
                      className="slug-input-control"
                    />
                  </div>
                </div>

                <div className="modal-field-item">
                  <label className="field-title">
                    URL Aliases (Comma separated)
                  </label>
                  <input
                    type="text"
                    name="aliases"
                    value={formData.aliases}
                    onChange={handleChange}
                    placeholder="e.g. trainer, faculty, coding-mentor"
                    className="modal-text-control"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "vacancies" && (
            <div className="modal-tab-pane">
              <div className="modal-fields-grid-3">
                <div className="modal-field-item">
                  <label className="field-title">Number of Openings</label>
                  <input
                    type="text"
                    name="openings"
                    value={formData.openings}
                    onChange={handleChange}
                    placeholder="e.g. 2 Vacancies"
                    className="modal-text-control"
                  />
                </div>

                <div className="modal-field-item">
                  <label className="field-title">Experience Required</label>
                  <input
                    type="text"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    placeholder="e.g. 1 – 3 Years"
                    className="modal-text-control"
                  />
                </div>

                <div className="modal-field-item">
                  <label className="field-title">Hiring Badge</label>
                  <select
                    name="postedDate"
                    value={formData.postedDate}
                    onChange={handleChange}
                    className="modal-select-control"
                  >
                    {POSTED_TAGS.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="modal-checkbox-row">
                <input
                  type="checkbox"
                  id="career-is-active"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="modal-checkbox-control"
                />
                <label htmlFor="career-is-active" className="checkbox-label-text">
                  <strong>Active &amp; Visible on Public Careers Page</strong> (Uncheck to pause hiring)
                </label>
              </div>
            </div>
          )}

          {activeTab === "details" && (
            <div className="modal-tab-pane">
              <div className="modal-field-item">
                <label className="field-title">
                  Role Overview / Description <span className="req-star">*</span>
                </label>
                <textarea
                  name="description"
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  required
                  placeholder="Describe the ThirdEye role, campus responsibilities, batch or leadership scope..."
                  className="modal-textarea-control"
                />
              </div>

              <div className="modal-field-item">
                <label className="field-title">Key Responsibilities</label>
                <div className="bullets-adder-row">
                  <input
                    type="text"
                    value={newResp}
                    onChange={(e) => setNewResp(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddResp();
                      }
                    }}
                    placeholder="Type a responsibility and click Add..."
                    className="modal-text-control"
                  />
                  <button
                    type="button"
                    onClick={handleAddResp}
                    className="bullet-add-btn"
                  >
                    <Plus size={16} />
                    <span>Add</span>
                  </button>
                </div>

                <div className="bullets-tags-list">
                  {formData.responsibilities.map((r, i) => (
                    <div key={i} className="bullet-item-tag">
                      <CheckCircle2 size={14} className="tag-check" />
                      <span className="tag-text">{r}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveResp(i)}
                        className="tag-remove-btn"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="modal-field-item">
                <label className="field-title">Eligibility &amp; Required Skills</label>
                <div className="bullets-adder-row">
                  <input
                    type="text"
                    value={newReq}
                    onChange={(e) => setNewReq(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddReq();
                      }
                    }}
                    placeholder="Type a requirement (e.g. 1+ yr teaching experience)..."
                    className="modal-text-control"
                  />
                  <button
                    type="button"
                    onClick={handleAddReq}
                    className="bullet-add-btn"
                  >
                    <Plus size={16} />
                    <span>Add</span>
                  </button>
                </div>

                <div className="bullets-tags-list">
                  {formData.requirements.map((req, i) => (
                    <div key={i} className="bullet-item-tag">
                      <CheckCircle2 size={14} className="tag-check" />
                      <span className="tag-text">{req}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveReq(i)}
                        className="tag-remove-btn"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="job-modal-footer">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="modal-cancel-btn"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="modal-save-btn"
            >
              <Sparkles size={16} />
              <span>
                {isSaving
                  ? "Saving to MongoDB..."
                  : career
                  ? "Update Career Role"
                  : "Publish Career Opening"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
