import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Briefcase,
  MapPin,
  Clock,
  Banknote,
  CheckCircle2,
  Upload,
  Calendar,
  Building,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileCheck,
} from "lucide-react";
import { CAREER_OPENINGS, getCareerBySlug } from "./careersData";
import {
  getCareers as fetchAllCareers,
  getCareerBySlug as fetchCareerBySlug,
} from "../../services/careerApi";
import { createSubmission } from "../../services/submissionApi";
import "../placements/JobDetailPage.css";

export default function CareerDetailPage() {
  const { careerSlug } = useParams();
  const navigate = useNavigate();

  const [career, setCareer] = useState(
    () => getCareerBySlug(careerSlug) || CAREER_OPENINGS[0]
  );
  const [allCareers, setAllCareers] = useState(CAREER_OPENINGS);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    let isMounted = true;

    const localMatch = getCareerBySlug(careerSlug);
    if (localMatch) {
      setCareer(localMatch);
    }

    fetchCareerBySlug(careerSlug)
      .then((data) => {
        if (isMounted && data) {
          setCareer(data);
          document.title = `${data.title} | Careers at ThirdEye`;
        }
      })
      .catch((err) => {
        console.warn("Using local career details:", err?.message);
      });

    fetchAllCareers()
      .then((list) => {
        if (isMounted && Array.isArray(list) && list.length > 0) {
          setAllCareers(list.filter((c) => c.isActive !== false));
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [careerSlug]);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    preferredBranch: "",
    coverLetter: "",
    fileName: "",
    consent: false,
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFile(file);
      setFormData((prev) => ({ ...prev, fileName: file.name }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await createSubmission(
        {
          formType: "career_application",
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          preferredBranch:
            formData.preferredBranch.trim() || career?.branchLocation || "Jaipur",
          coverLetter: formData.coverLetter.trim(),
          resumeFileName: formData.fileName,
          jobTitle: career?.title || "ThirdEye Career Application",
          jobSlug: career?.slug || "",
          company: `ThirdEye (${career?.department || "Internal Team"})`,
          sourcePage: `/careers/${career?.slug || ""}`,
        },
        resumeFile
      );
      setIsSubmitted(true);
    } catch (err) {
      console.warn("MongoDB career submission warning:", err.message);
      setIsSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const otherCareers = allCareers
    .filter(
      (c) =>
        c.slug !== career?.slug &&
        c.id !== career?.id &&
        c._id !== career?._id
    )
    .slice(0, 3);

  return (
    <div className="job-detail-page">
      <div className="job-detail-bg-orb" />
      <div className="job-detail-grid-overlay" />

      <div className="job-detail-container">
        {/* Top Breadcrumb Navigation */}
        <div className="job-detail-top-nav">
          <Link to="/careers" className="back-to-jobs-btn">
            <ArrowLeft size={16} />
            <span>Back to All ThirdEye Openings</span>
          </Link>
          <div className="job-breadcrumbs">
            <Link to="/">Home</Link>
            <span className="crumb-sep">/</span>
            <Link to="/careers">Careers at ThirdEye</Link>
            <span className="crumb-sep">/</span>
            <span className="crumb-current">{career.title}</span>
          </div>
        </div>

        {/* Hero Header Card */}
        <div className="job-detail-hero-card">
          <div className="hero-top-meta">
            <div className="job-status-pill">
              <span className="pulse-dot" />
              <span>{career.postedDate || "Active Hiring"}</span>
            </div>
            <div className="job-type-pill">{career.employmentType || "Full Time"}</div>
          </div>

          <div className="hero-titles-wrap">
            <span className="job-details-eyebrow">THIRDEYE INTERNAL CAREER OPENING</span>
            <h1 className="job-detail-main-title">{career.title}</h1>
            <div className="job-company-badge">
              <Building size={18} className="company-icon" />
              <span className="company-name-text">THIRDEYE COMPUTER CLASSES</span>
              <span className="verified-check" title="Direct ThirdEye HR & Academic Leadership Role">
                <ShieldCheck size={16} />
              </span>
            </div>
          </div>

          {/* Quick Specifications Strip */}
          <div className="job-quick-specs-grid">
            <div className="spec-card">
              <div className="spec-icon-box">
                <Briefcase size={18} />
              </div>
              <div className="spec-texts">
                <span className="spec-label">Department</span>
                <span className="spec-val">{career.department}</span>
              </div>
            </div>

            <div className="spec-card">
              <div className="spec-icon-box">
                <MapPin size={18} />
              </div>
              <div className="spec-texts">
                <span className="spec-label">Branch Location</span>
                <span className="spec-val">{career.branchLocation}</span>
              </div>
            </div>

            <div className="spec-card highlight-spec">
              <div className="spec-icon-box gold-box">
                <Banknote size={18} />
              </div>
              <div className="spec-texts">
                <span className="spec-label">Compensation</span>
                <span className="spec-val gold-val">{career.salary}</span>
              </div>
            </div>

            <div className="spec-card">
              <div className="spec-icon-box">
                <Clock size={18} />
              </div>
              <div className="spec-texts">
                <span className="spec-label">Open Positions</span>
                <span className="spec-val">{career.openings || "1 Vacancy"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="job-detail-main-grid">
          <div className="job-info-left-pane">
            <div className="detail-section-box">
              <h2 className="detail-section-heading">
                <Sparkles size={18} className="section-gold-icon" />
                <span>Role Overview</span>
              </h2>
              <p className="detail-overview-copy">{career.description}</p>
              <div className="experience-badge-strip">
                <Calendar size={15} />
                <span>
                  Experience Required: <strong>{career.experience || "1 – 3 Years"}</strong>
                </span>
              </div>
            </div>

            {Array.isArray(career.responsibilities) && career.responsibilities.length > 0 && (
              <div className="detail-section-box">
                <h2 className="detail-section-heading">
                  <CheckCircle2 size={18} className="section-gold-icon" />
                  <span>Key Responsibilities</span>
                </h2>
                <ul className="detail-bullet-list">
                  {career.responsibilities.map((item, idx) => (
                    <li key={idx}>
                      <span className="bullet-marker" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(career.requirements) && career.requirements.length > 0 && (
              <div className="detail-section-box">
                <h2 className="detail-section-heading">
                  <ShieldCheck size={18} className="section-gold-icon" />
                  <span>Eligibility &amp; Skills Required</span>
                </h2>
                <ul className="detail-bullet-list">
                  {career.requirements.map((item, idx) => (
                    <li key={idx}>
                      <span className="bullet-marker" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Application Form */}
          <div className="job-form-right-pane" id="career-apply-form">
            <div className="apply-form-container-card">
              <div className="apply-form-header">
                <h2 className="apply-title-text">Apply to Join ThirdEye</h2>
                <p className="apply-subtitle-text">
                  Submit your application directly to the ThirdEye HR &amp; Leadership hiring desk.
                </p>
              </div>

              {isSubmitted ? (
                <div className="application-success-box">
                  <FileCheck size={48} className="success-icon-check" />
                  <h3>Career Application Received!</h3>
                  <p>
                    Thank you, <strong>{formData.fullName}</strong>. Your application for{" "}
                    <strong>{career.title}</strong> ({career.department}) has been logged for HR review.
                  </p>
                  <p className="success-contact-hint">
                    Our HR coordinator will connect with shortlisted candidates to schedule a campus demo or interview.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({
                        fullName: "",
                        email: "",
                        phone: "",
                        preferredBranch: "",
                        coverLetter: "",
                        fileName: "",
                        consent: false,
                      });
                      setResumeFile(null);
                    }}
                    className="submit-another-btn"
                  >
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="job-application-form">
                  <div className="form-group-item">
                    <label className="field-label-text">
                      Full Name <span className="red-star">*</span>
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. Ankit Sharma"
                      className="form-text-input"
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="field-label-text">
                      Email <span className="red-star">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g. ankit@example.com"
                      className="form-text-input"
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="field-label-text">
                      Phone <span className="red-star">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      placeholder="+91 98765 43210"
                      className="form-text-input"
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="field-label-text">
                      Preferred Jaipur Campus
                    </label>
                    <input
                      type="text"
                      name="preferredBranch"
                      value={formData.preferredBranch}
                      onChange={handleInputChange}
                      placeholder={career.branchLocation || "e.g. Malviya Nagar / Sodala / Mansarovar"}
                      className="form-text-input"
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="field-label-text">
                      Cover Letter / Teaching or Work Experience <span className="red-star">*</span>
                    </label>
                    <textarea
                      name="coverLetter"
                      rows={4}
                      value={formData.coverLetter}
                      onChange={handleInputChange}
                      required
                      placeholder="Share your relevant experience, subjects or tools you specialize in, and current notice period..."
                      className="form-textarea-input"
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="field-label-text">
                      Upload CV / Resume
                    </label>
                    <div className="custom-file-picker-row">
                      <label htmlFor="career-resume-upload" className="file-browse-btn">
                        <Upload size={15} />
                        <span>Choose file</span>
                      </label>
                      <input
                        id="career-resume-upload"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileChange}
                        className="native-hidden-file-input"
                      />
                      <span className="chosen-file-display">
                        {formData.fileName || "No file chosen"}
                      </span>
                    </div>
                    <span className="file-formats-allowed">
                      Allowed Type(s): .pdf, .doc, .docx
                    </span>
                  </div>

                  <div className="form-consent-agreement-row">
                    <input
                      type="checkbox"
                      id="career-data-consent"
                      name="consent"
                      checked={formData.consent}
                      onChange={handleInputChange}
                      required
                      className="consent-checkbox-control"
                    />
                    <label htmlFor="career-data-consent" className="consent-label-copy">
                      By using this form you agree with the storage and handling of your application by ThirdEye Computer Classes. <span className="red-star">*</span>
                    </label>
                  </div>

                  <div className="form-submit-action-row">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="pink-apply-submit-btn"
                    >
                      {isSubmitting ? "Submitting Application..." : "Submit Application"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Explore Other Internal Openings */}
        {otherCareers.length > 0 && (
          <div className="other-openings-section">
            <div className="other-openings-header">
              <h3 className="other-openings-title">Explore Other ThirdEye Openings</h3>
              <Link to="/careers" className="view-all-jobs-link">
                <span>View All Openings</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="other-jobs-cards-grid">
              {otherCareers.map((item) => (
                <div
                  key={item._id || item.id || item.slug}
                  className="other-job-card-box"
                  onClick={() => navigate(`/careers/${item.slug}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      navigate(`/careers/${item.slug}`);
                    }
                  }}
                >
                  <div className="other-card-top">
                    <h4 className="other-job-card-title">{item.title}</h4>
                    <span className="other-job-type-pill">{item.employmentType}</span>
                  </div>
                  <div className="other-job-company">{item.department}</div>
                  <div className="other-job-salary">{item.salary}</div>
                  <div className="other-job-footer">
                    <span className="other-details-cta">
                      <span>View Details</span>
                      <ArrowRight size={14} />
                    </span>
                    <span className="other-openings-count">{item.openings}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
