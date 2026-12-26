const Career = require("../models/Career");
const { getDBStatus } = require("../config/db");

const INITIAL_SEED_CAREERS = [
  {
    title: "Full Stack & Python Technical Trainer",
    slug: "full-stack-python-technical-trainer",
    aliases: ["python-trainer", "mern-faculty", "coding-faculty"],
    department: "Teaching & Faculty",
    branchLocation: "Malviya Nagar & Mansarovar, Jaipur",
    employmentType: "Full Time",
    salary: "₹25,000 – ₹45,000 / month",
    openings: "2 Vacancies",
    postedDate: "Urgent Hiring",
    experience: "1 – 4 Years",
    description:
      "Lead hands-on coding batches at ThirdEye Computer Classes across Python, Data Science fundamentals, HTML/CSS/JS, React, and Node.js. Guide students through real-world live capstone projects and technical interview preparation.",
    responsibilities: [
      "Deliver interactive lab sessions on Python, MERN Stack, and Git workflows",
      "Mentor students while debugging live assignments and portfolio capstone projects",
      "Conduct weekly practical skill assessments and mock technical interviews",
      "Collaborate with Academic Head to keep batch curriculum aligned with industry demand",
    ],
    requirements: [
      "Strong practical proficiency in Python or Full Stack JavaScript (React/Node.js)",
      "Prior classroom training, workshop mentoring, or software project experience",
      "Clear bilingual classroom communication (English & Hindi)",
      "Passion for mentoring freshers into confident software professionals",
    ],
    isActive: true,
  },
  {
    title: "Graphic, UI/UX & Video Editing Faculty",
    slug: "graphic-ui-ux-video-editing-faculty",
    aliases: ["graphic-faculty", "design-trainer", "video-faculty"],
    department: "Teaching & Faculty",
    branchLocation: "Sodala & Vaishali Nagar, Jaipur",
    employmentType: "Full Time",
    salary: "₹22,000 – ₹38,000 / month",
    openings: "2 Vacancies",
    postedDate: "Active Now",
    experience: "1 – 3 Years",
    description:
      "Teach creative design workflows including Adobe Photoshop, Illustrator, CorelDraw, Figma UI/UX, Premiere Pro, and After Effects to career-focused batches with studio-grade portfolio reviews.",
    responsibilities: [
      "Conduct structured practical classes on Graphic Design, UI/UX, and Video Editing",
      "Guide learners in creating Behance-ready brand identities, reels, and UI prototypes",
      "Evaluate weekly design submissions and give constructive portfolio feedback",
      "Support ThirdEye internal creative campaigns and student exhibition showcases",
    ],
    requirements: [
      "Hands-on command over Photoshop, Illustrator, Figma, and Premiere Pro",
      "Demonstrable design portfolio or teaching experience in a reputed institute/studio",
      "Encouraging mentoring style suited for beginners and career switchers",
      "Ability to break complex visual tools into simple step-by-step exercises",
    ],
    isActive: true,
  },
  {
    title: "Tally Prime, GST & Advance Excel Faculty",
    slug: "tally-prime-gst-advance-excel-faculty",
    aliases: ["tally-faculty", "accounting-trainer", "excel-faculty"],
    department: "Teaching & Faculty",
    branchLocation: "Brahmpuri & Sanganer, Jaipur",
    employmentType: "Full Time",
    salary: "₹18,000 – ₹30,000 / month",
    openings: "2 Vacancies",
    postedDate: "Active Now",
    experience: "1 – 3 Years",
    description:
      "Train commerce graduates and job seekers on practical Tally Prime with GST return filing, TDS/payroll accounting, Advanced MS Excel formulas, MIS dashboards, and Power BI fundamentals.",
    responsibilities: [
      "Deliver practical accounting and MIS Excel training with live business case studies",
      "Prepare students for corporate accounts executive roles and placement tests",
      "Maintain daily batch attendance, lab progress sheets, and certification readiness",
      "Assist students with real invoice entry, balance sheet, and GST compliance drills",
    ],
    requirements: [
      "B.Com / M.Com or equivalent accounting background with strong Tally Prime expertise",
      "Deep comfort with GST workflows, VLOOKUP/XLOOKUP, Pivot Tables, and Excel charts",
      "1+ year of teaching or corporate accounts experience preferred",
      "Patient, structured classroom delivery and student-first attitude",
    ],
    isActive: true,
  },
  {
    title: "Academic & Career Counselor",
    slug: "academic-career-counselor",
    aliases: ["counselor", "admission-counselor", "telecounselor"],
    department: "Career Counseling",
    branchLocation: "Jaipur (Multiple Branches)",
    employmentType: "Full Time",
    salary: "₹16,000 – ₹28,000 + Incentives",
    openings: "4 Vacancies",
    postedDate: "Urgent Hiring",
    experience: "0.5 – 3 Years",
    description:
      "Be the first guiding voice for visiting students and parents at ThirdEye branches. Understand each learner's career goal, recommend the right IT or accounting track, and manage branch admissions smoothly.",
    responsibilities: [
      "Counsel walk-in students, college undergraduates, and parents on skill tracks",
      "Follow up warmly with online website, WhatsApp, and phone enquiries",
      "Coordinate free demo sessions and aptitude evaluations with branch faculty",
      "Achieve monthly branch enrollment targets while keeping student fit top priority",
    ],
    requirements: [
      "Graduate in any stream with polished Hindi & English communication skills",
      "Prior education counseling, B2C admission, or inside sales experience is a plus",
      "Empathetic listener capable of explaining technical courses simply",
      "Proficiency with CRM/Google Sheets tracking and daily follow-ups",
    ],
    isActive: true,
  },
  {
    title: "Branch Operations & Center Manager",
    slug: "branch-operations-center-manager",
    aliases: ["center-manager", "branch-head", "operations-manager"],
    department: "Branch Management",
    branchLocation: "Pratap Nagar & Jhotwara, Jaipur",
    employmentType: "Full Time",
    salary: "₹28,000 – ₹45,000 + Performance Bonus",
    openings: "2 Vacancies",
    postedDate: "Active Now",
    experience: "2 – 5 Years",
    description:
      "Oversee end-to-end daily operations of a ThirdEye Computer Classes campus — from batch scheduling, faculty coordination, and student satisfaction to enrollment revenue and local brand visibility.",
    responsibilities: [
      "Lead branch counseling, faculty scheduling, and computer lab uptime standards",
      "Track monthly admissions, fee collections, batch completion, and student feedback",
      "Coordinate local college seminars and ThirdEye Saturday Placement Drive readiness",
      "Report branch KPIs directly to ThirdEye central leadership in Jaipur",
    ],
    requirements: [
      "2+ years managing an edtech center, coaching branch, or training institute",
      "Strong leadership, team coordination, and student grievance resolution skills",
      "Hands-on comfort with MIS reporting, MS Office, and operational checklists",
      "Target-driven mindset grounded in academic quality",
    ],
    isActive: true,
  },
  {
    title: "Digital Marketing & Growth Executive",
    slug: "digital-marketing-growth-executive",
    aliases: ["digital-marketing", "seo-ads-executive", "growth-marketer"],
    department: "Digital Marketing",
    branchLocation: "Sodala Corporate Office, Jaipur",
    employmentType: "Full Time",
    salary: "₹20,000 – ₹35,000 / month",
    openings: "1 Vacancy",
    postedDate: "Hot Role",
    experience: "1 – 3 Years",
    description:
      "Drive student leads and franchise visibility across Jaipur and Rajasthan via Meta Ads, Google Search Ads, local SEO for 15+ Google Business Profiles, and high-retention short-form social reels.",
    responsibilities: [
      "Plan, launch, and optimize Meta & Google Ads campaigns for branch admissions",
      "Manage Google Business Profiles and local SEO across all ThirdEye branches",
      "Track cost-per-lead, landing page conversions, and campaign ROI weekly",
      "Coordinate with video editors and designers for student success reels & creatives",
    ],
    requirements: [
      "Proven hands-on experience running Meta Ads Manager & Google Ads campaigns",
      "Solid understanding of SEO, Google Analytics (GA4), and local search rankings",
      "Creative eye for ad hooks tailored to college students and job seekers",
      "Immediate or short-notice availability in Jaipur",
    ],
    isActive: true,
  },
];

const generateSlug = (text) => {
  return (text || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const CareerStore = {
  checkDB() {
    if (!getDBStatus()) {
      throw new Error("MongoDB is not connected.");
    }
  },

  async seedIfEmpty() {
    try {
      if (!getDBStatus()) return;
      const count = await Career.countDocuments();
      if (count === 0) {
        await Career.insertMany(INITIAL_SEED_CAREERS);
      }
    } catch (err) {}
  },

  async getAll(query = {}) {
    this.checkDB();
    await this.seedIfEmpty();

    const filter = {};
    if (query.activeOnly === "true" || query.activeOnly === true) {
      filter.isActive = { $ne: false };
    }
    if (query.department && query.department !== "all") {
      filter.department = new RegExp(query.department, "i");
    }
    if (query.employmentType && query.employmentType !== "all") {
      filter.employmentType = query.employmentType;
    }
    if (query.branchLocation && query.branchLocation !== "all") {
      filter.branchLocation = new RegExp(query.branchLocation, "i");
    }
    if (query.search) {
      const regex = new RegExp(query.search.trim(), "i");
      filter.$or = [
        { title: regex },
        { department: regex },
        { branchLocation: regex },
        { description: regex },
      ];
    }

    return await Career.find(filter).sort({ createdAt: -1 });
  },

  async getBySlugOrId(identifier) {
    this.checkDB();
    await this.seedIfEmpty();

    const cleanId = (identifier || "").trim().toLowerCase();

    if (cleanId.match(/^[0-9a-fA-F]{24}$/)) {
      const byId = await Career.findById(cleanId);
      if (byId) return byId;
    }

    let career = await Career.findOne({ slug: cleanId });
    if (career) return career;

    career = await Career.findOne({ aliases: cleanId });
    if (career) return career;

    return null;
  },

  async create(data) {
    this.checkDB();

    const baseSlug = data.slug ? generateSlug(data.slug) : generateSlug(data.title);
    const existing = await Career.findOne({ slug: baseSlug });
    const finalSlug = existing
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const responsibilities = Array.isArray(data.responsibilities)
      ? data.responsibilities
      : typeof data.responsibilities === "string"
      ? data.responsibilities.split("\n").map((s) => s.trim()).filter(Boolean)
      : [];

    const requirements = Array.isArray(data.requirements)
      ? data.requirements
      : typeof data.requirements === "string"
      ? data.requirements.split("\n").map((s) => s.trim()).filter(Boolean)
      : [];

    const aliases = Array.isArray(data.aliases)
      ? data.aliases
      : typeof data.aliases === "string"
      ? data.aliases.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
      : [finalSlug];

    const career = new Career({
      ...data,
      slug: finalSlug,
      responsibilities,
      requirements,
      aliases: Array.from(new Set([finalSlug, ...aliases])),
    });

    return await career.save();
  },

  async update(id, data) {
    this.checkDB();

    const updateFields = { ...data };

    if (updateFields.slug) {
      updateFields.slug = generateSlug(updateFields.slug);
    }

    if (typeof updateFields.responsibilities === "string") {
      updateFields.responsibilities = updateFields.responsibilities
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (typeof updateFields.requirements === "string") {
      updateFields.requirements = updateFields.requirements
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    if (typeof updateFields.aliases === "string") {
      updateFields.aliases = updateFields.aliases
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    }

    const updated = await Career.findByIdAndUpdate(id, updateFields, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!updated) {
      throw new Error("Career opening not found to update");
    }

    return updated;
  },

  async delete(id) {
    this.checkDB();
    const deleted = await Career.findByIdAndDelete(id);
    if (!deleted) {
      throw new Error("Career opening not found to delete");
    }
    return { success: true, id };
  },
};

module.exports = CareerStore;
