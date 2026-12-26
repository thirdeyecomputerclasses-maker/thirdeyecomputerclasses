import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Briefcase,
  Search,
  Sparkles,
  GraduationCap,
  Users,
  Building2,
  Code2,
  Megaphone,
  TrendingUp,
  HeartHandshake,
  Award,
  ArrowRight,
  PhoneCall,
} from "lucide-react";
import { CAREER_OPENINGS } from "./careersData";
import { getCareers } from "../../services/careerApi";
import "../placements/JobsAndPlacement.css";
import "./CareersPage.css";

const WHY_THIRDEYE_PERKS = [
  {
    icon: GraduationCap,
    title: "Mentor 11,500+ Future Tech Leaders",
    desc: "Teach practical skills directly to college students and career builders across Jaipur in real interactive lab classrooms.",
  },
  {
    icon: TrendingUp,
    title: "Fast-Track Leadership Growth",
    desc: "As ThirdEye expands across 15+ Jaipur campuses and franchise centers, top faculty and counselors grow into Center Heads.",
  },
  {
    icon: HeartHandshake,
    title: "Supportive Educator Culture",
    desc: "Performance incentives, structured curriculum resources, collaborative academic peers, and transparent monthly recognition.",
  },
];

export default function CareersPage() {
  const navigate = useNavigate();

  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [careersList, setCareersList] = useState(CAREER_OPENINGS);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    document.title = "Careers at ThirdEye Computer Classes | Join Our Jaipur Team";

    getCareers()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCareersList(data);
        }
      })
      .catch((err) => {
        console.warn("Using default career seed data:", err?.message);
      });
  }, []);

  const activeCareers = useMemo(() => {
    return careersList.filter((item) => item.isActive !== false);
  }, [careersList]);

  const departmentsList = useMemo(() => {
    const set = new Set(activeCareers.map((c) => c.department).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [activeCareers]);

  const typesList = useMemo(() => {
    const set = new Set(activeCareers.map((c) => c.employmentType).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [activeCareers]);

  const locationsList = useMemo(() => {
    const set = new Set(["Jaipur", "Sodala", "Malviya Nagar", "Mansarovar", "Brahmpuri", "Vaishali Nagar"]);
    activeCareers.forEach((c) => {
      if (c.branchLocation) set.add(c.branchLocation);
    });
    return ["all", ...Array.from(set)];
  }, [activeCareers]);

  const filteredCareers = useMemo(() => {
    return activeCareers.filter((career) => {
      const matchDept = selectedDepartment === "all" || career.department === selectedDepartment;
      const matchType = selectedType === "all" || career.employmentType === selectedType;
      const matchLoc =
        selectedLocation === "all" ||
        (career.branchLocation &&
          career.branchLocation.toLowerCase().includes(selectedLocation.toLowerCase()));
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        career.title?.toLowerCase().includes(q) ||
        career.department?.toLowerCase().includes(q) ||
        career.branchLocation?.toLowerCase().includes(q) ||
        career.description?.toLowerCase().includes(q);

      return matchDept && matchType && matchLoc && matchSearch;
    });
  }, [activeCareers, selectedDepartment, selectedType, selectedLocation, searchQuery]);

  const handleOpenCareer = (career) => {
    navigate(`/careers/${career.slug}`);
  };

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    e.currentTarget.style.setProperty("--card-mx", `${x}%`);
    e.currentTarget.style.setProperty("--card-my", `${y}%`);
  };

  const getDepartmentIcon = (department) => {
    const dept = (department || "").toLowerCase();
    if (dept.includes("teach") || dept.includes("faculty") || dept.includes("train")) {
      return <Code2 size={22} />;
    }
    if (dept.includes("counsel")) {
      return <Users size={22} />;
    }
    if (dept.includes("market") || dept.includes("growth")) {
      return <Megaphone size={22} />;
    }
    if (dept.includes("branch") || dept.includes("manage") || dept.includes("oper")) {
      return <Building2 size={22} />;
    }
    return <Briefcase size={22} />;
  };

  return (
    <div className="jobs-placement-page">
      {/* Background ambient lighting */}
      <div className="jobs-ambient-glow glow-1" />
      <div className="jobs-ambient-glow glow-2" />
      <div className="jobs-grid-lines" />

      <div className="jobs-page-container">
        {/* HERO SECTION */}
        <div className="jobs-hero-header">
          <div className="jobs-hero-badge">
            <Sparkles size={14} className="badge-gold-icon" />
            <span>WORK WITH THIRDEYE • INTERNAL HIRING</span>
          </div>
          <h1 className="jobs-hero-title">
            CAREERS AT <span className="title-gold-spark">THIRDEYE</span>
          </h1>
          <p className="jobs-hero-sub">
            Join Rajasthan&apos;s fastest-growing computer education and IT skill powerhouse.
            Explore faculty, academic counseling, center leadership, and growth roles across our 15+ Jaipur campuses.
          </p>

          {/* Metrics Bar */}
          <div className="jobs-metrics-ribbon">
            <div className="metric-ribbon-item">
              <span className="metric-number">15+</span>
              <span className="metric-label">Jaipur Campuses</span>
            </div>
            <div className="metric-ribbon-sep" />
            <div className="metric-ribbon-item">
              <span className="metric-number">11,500+</span>
              <span className="metric-label">Students Trained</span>
            </div>
            <div className="metric-ribbon-sep" />
            <div className="metric-ribbon-item">
              <span className="metric-number">Since 2015</span>
              <span className="metric-label">EdTech Legacy</span>
            </div>
            <div className="metric-ribbon-sep" />
            <div className="metric-ribbon-item">
              <span className="metric-number">{activeCareers.length}</span>
              <span className="metric-label">Active Internal Roles</span>
            </div>
          </div>
        </div>

        {/* CURRENT OPENINGS AT THIRDEYE */}
        <section className="job-openings-section" id="thirdeye-openings">
          <div className="section-title-wrap">
            <div className="section-left-header">
              <div className="section-eyebrow">
                <Briefcase size={16} />
                <span>WE ARE HIRING</span>
              </div>
              <h2 className="section-main-heading">Current Openings at ThirdEye</h2>
            </div>
            <div className="section-right-count">
              Showing <strong>{filteredCareers.length}</strong> of {activeCareers.length} Positions
            </div>
          </div>

          {/* Filter Bar */}
          <div className="jobs-filters-bar">
            <div className="filter-search-box">
              <Search size={17} className="search-icon" />
              <input
                type="text"
                placeholder="Search role title, department, or Jaipur branch..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input-field"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="search-clear-btn"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="filter-selects-group">
              <div className="filter-select-wrapper">
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="filter-native-select"
                >
                  <option value="all">All Departments</option>
                  {departmentsList
                    .filter((d) => d !== "all")
                    .map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                </select>
              </div>

              <div className="filter-select-wrapper">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="filter-native-select"
                >
                  <option value="all">All Employment Types</option>
                  {typesList
                    .filter((t) => t !== "all")
                    .map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                </select>
              </div>

              <div className="filter-select-wrapper">
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="filter-native-select"
                >
                  <option value="all">All Jaipur Campuses</option>
                  {locationsList
                    .filter((l) => l !== "all")
                    .map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          {/* Openings Grid */}
          {filteredCareers.length > 0 ? (
            <div className="jobs-cards-grid">
              {filteredCareers.map((career, idx) => (
                <div
                  key={career._id || career.id || idx}
                  className="job-card-item"
                  onClick={() => handleOpenCareer(career)}
                  onMouseMove={handleCardMouseMove}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      handleOpenCareer(career);
                    }
                  }}
                  aria-label={`${career.title} in ${career.department}`}
                >
                  <div className="job-card-top-row">
                    <span className="job-card-index">{String(idx + 1).padStart(2, "0")}</span>
                    <div className="job-card-icon-box">
                      {getDepartmentIcon(career.department)}
                    </div>
                  </div>

                  <div className="job-card-body-block">
                    <span className="job-card-duration-pill">
                      {career.employmentType || "Full Time"}
                    </span>
                    <h3 className="job-card-title">{career.title}</h3>
                    <div className="job-card-company">THIRDEYE COMPUTER CLASSES</div>
                  </div>

                  <div className="job-card-meta-list">
                    <div className="meta-line">
                      <span className="meta-key">Department:</span>
                      <span className="meta-val">{career.department}</span>
                    </div>
                    <div className="meta-line">
                      <span className="meta-key">Campus:</span>
                      <span className="meta-val">{career.branchLocation}</span>
                    </div>
                    <div className="meta-line">
                      <span className="meta-key">Compensation:</span>
                      <span className="meta-val highlight-salary">{career.salary}</span>
                    </div>
                  </div>

                  <div className="job-card-footer">
                    <button
                      type="button"
                      className="more-details-action"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenCareer(career);
                      }}
                    >
                      <span>View Role & Apply</span>
                      <span className="action-arrow">→</span>
                    </button>
                    <span className="openings-pill">{career.openings || "1 Vacancy"}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="jobs-empty-notice">
              <Briefcase size={36} className="empty-briefcase-icon" />
              <h3>No Internal Openings Matching Your Filters</h3>
              <p>Try clearing your department, employment type, or search keyword to see all active ThirdEye roles.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDepartment("all");
                  setSelectedType("all");
                  setSelectedLocation("all");
                  setSearchQuery("");
                }}
                className="reset-filters-btn"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </section>

        {/* WHY BUILD YOUR CAREER AT THIRDEYE */}
        <section className="careers-why-section">
          <div className="section-eyebrow">
            <Award size={16} />
            <span>LIFE AT THIRDEYE</span>
          </div>
          <h2 className="section-main-heading" style={{ marginTop: "6px" }}>
            Why Educators & Leaders Choose Us
          </h2>
          <div className="careers-why-grid">
            {WHY_THIRDEYE_PERKS.map((perk) => {
              const Icon = perk.icon;
              return (
                <div key={perk.title} className="careers-perk-card">
                  <div className="careers-perk-icon">
                    <Icon size={22} />
                  </div>
                  <h3 className="careers-perk-title">{perk.title}</h3>
                  <p className="careers-perk-desc">{perk.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* HR CONTACT / GENERAL APPLICATION CTA */}
        <div className="careers-cta-banner">
          <div className="careers-cta-copy">
            <h3>Looking for Student Placements Instead?</h3>
            <p>
              If you are a student or alumni exploring corporate hiring drives with partner companies, visit our dedicated Jobs &amp; Placements portal.
            </p>
          </div>
          <div className="careers-cta-actions">
            <Link to="/jobs-placement" className="careers-primary-cta-btn">
              <span>Jobs &amp; Placements Portal</span>
              <ArrowRight size={16} />
            </Link>
            <a href="tel:+918058061222" className="reset-filters-btn" style={{ display: "inline-flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
              <PhoneCall size={15} />
              <span>HR Desk: +91 805 806 1222</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
