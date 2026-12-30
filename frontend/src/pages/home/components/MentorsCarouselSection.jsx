import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Sparkles, Users, Award, GraduationCap } from "lucide-react";
import TiltedCard from "./TiltedCard";
import { fetchMedia, resolveMediaUrl } from "../../../services/mediaApi";
import { getMentors } from "../../../services/mentorApi";

// Local Fallbacks (Latest updated assets)
import mlChaudharyImg from "../../../assets/leadership/ml_chaudhary.png";
import preetiSharmaWebp from "../../../assets/leadership/preeti_sharma.webp";
import puneetSharmaImg from "../../../assets/leadership/puneet_sharma_new.jpg";
import suumitSharmaWebp from "../../../assets/leadership/suumit_sharma.webp";
import neelamSharmaWebp from "../../../assets/leadership/neelam_sharma.webp";
import khushwangSharmaImg from "../../../assets/leadership/khushwang_sharma.png";
import student9Img from "../../../assets/students/student_9.jpg";
import student7Img from "../../../assets/students/student_7.jpg";

// Comprehensive Mentors & Faculty registry synced with Team page media slots
const INITIAL_MEMBERS = [
  // ── 1. Executive Leadership (Exact 6-Card Display Order) ──
  {
    id: "ml-chaudhary",
    slotKey: "team_member_6",
    carouselSlotKey: "carousel_mentor_6",
    nameMatch: "chaudhary",
    name: "Mr. M.L. Chaudhary",
    designation: "Founder & Chief Patron",
    category: "leadership",
    defaultImage: mlChaudharyImg,
  },
  {
    id: "suumit-sharma",
    slotKey: "team_member_1",
    carouselSlotKey: "carousel_mentor_1",
    nameMatch: "suumit",
    name: "Suumit Sharrma",
    designation: "Chair Person",
    category: "leadership",
    defaultImage: suumitSharmaWebp,
  },
  {
    id: "puneet-sharma",
    slotKey: "team_member_3",
    carouselSlotKey: "carousel_mentor_3",
    nameMatch: "puneet",
    name: "Puneet Sharma",
    designation: "Co-Founder & Executive Director",
    category: "leadership",
    defaultImage: puneetSharmaImg,
  },
  {
    id: "preeti-sharma",
    slotKey: "team_member_2",
    carouselSlotKey: "carousel_mentor_2",
    nameMatch: "preeti",
    name: "Preeti Sharma",
    designation: "Chief Managing Director",
    category: "leadership",
    defaultImage: preetiSharmaWebp,
  },
  {
    id: "neelam-sharma",
    slotKey: "team_member_4",
    carouselSlotKey: "carousel_mentor_4",
    nameMatch: "neelam",
    name: "Neelam Sharma",
    designation: "Chief Executive Director",
    category: "leadership",
    defaultImage: neelamSharmaWebp,
  },
  {
    id: "kushwang-sharma-cmo",
    slotKey: "team_member_5",
    carouselSlotKey: "carousel_mentor_5",
    nameMatch: "kushwang",
    name: "Kushwang Sharma",
    designation: "Chief Marketing Officer (CMO)",
    category: "leadership",
    defaultImage: khushwangSharmaImg,
  },

  // ── 2. Expert Faculty & Mentors ──
  {
    id: "rahul-verma",
    slotKey: "team_member_26",
    carouselSlotKey: "carousel_mentor_26",
    nameMatch: "rahul",
    name: "Rahul Verma",
    designation: "Designing Executive",
    category: "faculty",
    defaultImage: student9Img,
  },
  {
    id: "pramendra-sankhla",
    slotKey: "team_member_27",
    carouselSlotKey: "carousel_mentor_27",
    nameMatch: "pramendra",
    name: "Pramendra Sankhla",
    designation: "Civil & Mechanical Trainer",
    category: "faculty",
    defaultImage: student7Img,
  },
  {
    id: "khushwang-sharma",
    slotKey: "team_member_5",
    carouselSlotKey: "carousel_mentor_5",
    nameMatch: "kushwang",
    name: "Kushwang Sharma",
    designation: "Chief Marketing Officer (CMO)",
    category: "faculty",
    defaultImage: khushwangSharmaImg,
  },
];

export default function MentorsCarouselSection() {
  const [activeCategory, setActiveCategory] = useState("leadership");
  const [slotMap, setSlotMap] = useState({});
  const [customSlotMap, setCustomSlotMap] = useState({});
  const [dbMentors, setDbMentors] = useState([]);

  // Fetch dynamic mentors created via Admin Panel
  const loadMentorsFromApi = useCallback(() => {
    getMentors({ activeOnly: true })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setDbMentors(data);
        }
      })
      .catch((err) => {
        console.warn("Failed to fetch dynamic mentors list:", err.message);
      });
  }, []);

  // Dynamic fetch directly from backend Team media slots
  const loadMedia = useCallback(() => {
    fetchMedia({ page: "team", type: "image" })
      .then((data) => {
        if (!data || !Array.isArray(data)) return;
        const newMap = {};
        const newCustomMap = {};
        data.forEach((slot) => {
          if (!slot.url) return;
          // Guard against local /uploads/ orphaned URLs when viewed on production
          const isLocalUpload = typeof slot.url === "string" && slot.url.startsWith("/uploads/");
          const isProd =
            typeof window !== "undefined" &&
            window.location.hostname !== "localhost" &&
            window.location.hostname !== "127.0.0.1";
          if (isProd && isLocalUpload) return;

          const resolved = resolveMediaUrl(slot.url);
          if (slot.slotKey) {
            newMap[slot.slotKey] = resolved;
            if (!slot.isDefault) newCustomMap[slot.slotKey] = resolved;
          }
          if (slot.title) {
            const lower = slot.title.toLowerCase();
            if (lower.includes("chaudhary") || lower.includes("chaudhry") || lower.includes("m.l.")) {
              newMap["chaudhary"] = resolved;
              if (!slot.isDefault) newCustomMap["chaudhary"] = resolved;
            }
            if (lower.includes("preeti")) {
              newMap["preeti"] = resolved;
              if (!slot.isDefault) newCustomMap["preeti"] = resolved;
            }
            if (lower.includes("puneet")) {
              newMap["puneet"] = resolved;
              if (!slot.isDefault) newCustomMap["puneet"] = resolved;
            }
            if (lower.includes("suumit") || lower.includes("sumit")) {
              newMap["suumit"] = resolved;
              if (!slot.isDefault) newCustomMap["suumit"] = resolved;
            }
            if (lower.includes("neelam")) {
              newMap["neelam"] = resolved;
              if (!slot.isDefault) newCustomMap["neelam"] = resolved;
            }
            if (lower.includes("rahul")) {
              newMap["rahul"] = resolved;
              if (!slot.isDefault) newCustomMap["rahul"] = resolved;
            }
            if (lower.includes("pramendra")) {
              newMap["pramendra"] = resolved;
              if (!slot.isDefault) newCustomMap["pramendra"] = resolved;
            }
            if (lower.includes("kushwang") || lower.includes("khushwang")) {
              newMap["kushwang"] = resolved;
              if (!slot.isDefault) newCustomMap["kushwang"] = resolved;
            }
          }
        });
        setSlotMap(newMap);
        setCustomSlotMap(newCustomMap);
      })
      .catch((err) => {
        console.warn("Failed to fetch live team media for home page:", err);
      });
  }, []);

  useEffect(() => {
    loadMedia();
    loadMentorsFromApi();

    // Auto-update instantly whenever an admin uploads/updates a media slot or mentors
    const handleUpdate = () => {
      loadMedia();
      loadMentorsFromApi();
    };
    window.addEventListener("thirdeye_media_updated", handleUpdate);
    window.addEventListener("thirdeye_mentors_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    window.addEventListener("focus", handleUpdate);

    return () => {
      window.removeEventListener("thirdeye_media_updated", handleUpdate);
      window.removeEventListener("thirdeye_mentors_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("focus", handleUpdate);
    };
  }, [loadMedia, loadMentorsFromApi]);

  // Compute live profiles with ImageKit dynamic photo or fallback
  const resolvedMembers = useMemo(() => {
    if (dbMentors.length > 0) {
      return dbMentors.map((member) => {
        const match =
          INITIAL_MEMBERS.find(
            (init) =>
              init.category === (member.category || "faculty") &&
              (init.id === member.id ||
                init.name.toLowerCase() === member.name?.toLowerCase() ||
                (init.nameMatch && member.name?.toLowerCase().includes(init.nameMatch)))
          ) ||
          INITIAL_MEMBERS.find(
            (init) =>
              init.id === member.id ||
              init.name.toLowerCase() === member.name?.toLowerCase() ||
              (init.nameMatch && member.name?.toLowerCase().includes(init.nameMatch))
          );

        const isStaleDefaultImg =
          typeof member.image === "string" &&
          member.image.includes("ik.imagekit.io/thirdeye/leadership/puneet_sharma.png");

        const liveUrl =
          (match && customSlotMap[match.slotKey]) ||
          (match && customSlotMap[match.carouselSlotKey]) ||
          (match?.nameMatch && customSlotMap[match.nameMatch]) ||
          (!isStaleDefaultImg ? member.image : "") ||
          match?.defaultImage ||
          (match && slotMap[match.slotKey]) ||
          (match && slotMap[match.carouselSlotKey]) ||
          (match?.nameMatch && slotMap[match.nameMatch]);

        return {
          id: member._id || member.id,
          name: member.name,
          designation: member.designation,
          category: member.category || "faculty",
          order: member.order ?? 10,
          image: liveUrl,
        };
      });
    }

    return INITIAL_MEMBERS.map((member) => {
      const liveUrl =
        slotMap[member.slotKey] ||
        slotMap[member.carouselSlotKey] ||
        (member.nameMatch && slotMap[member.nameMatch]) ||
        member.defaultImage;

      return {
        ...member,
        image: liveUrl,
      };
    });
  }, [dbMentors, slotMap, customSlotMap]);

  // Dynamic counts for tab pills
  const leadershipCount = useMemo(
    () => resolvedMembers.filter((m) => m.category === "leadership").length,
    [resolvedMembers]
  );
  const facultyCount = useMemo(
    () => resolvedMembers.filter((m) => m.category === "faculty").length,
    [resolvedMembers]
  );
  const totalCount = resolvedMembers.length;

  // Filter based on active category tab
  const displayedMembers = useMemo(() => {
    if (activeCategory === "all") return resolvedMembers;
    return resolvedMembers.filter((m) => m.category === activeCategory);
  }, [resolvedMembers, activeCategory]);

  return (
    <section className="relative w-full overflow-hidden bg-transparent py-16 md:py-24 select-none">
      {/* ── Section Header ── */}
      <div className="relative z-10 text-center mb-8 md:mb-12 px-4 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium bg-[#f6d96b]/10 text-[#f6d96b] border border-[#f6d96b]/20 mb-3 sm:mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#f6d96b] animate-pulse" />
          <span className="font-mono tracking-wider uppercase text-[10px] sm:text-[11px]">
            The Leadership & Mentors Behind ThirdEye
          </span>
        </div>

        <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mx-auto leading-tight tracking-tight">
          Learn From People Who&apos;ve{" "}
          <span className="text-[#f6d96b]">Actually Done the Work</span>
        </h2>

        <p className="text-xs sm:text-base text-zinc-400 max-w-xl mx-auto mt-3 leading-relaxed">
          Pioneering educators and creative studio executives shaping world-class design, animation, and tech careers.
        </p>

        {/* ── Interactive Category Filter Tabs ── */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 mt-7 sm:mt-9 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveCategory("leadership")}
            className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm md:text-base font-bold transition-all duration-300 flex items-center gap-2 sm:gap-2.5 border cursor-pointer ${
              activeCategory === "leadership"
                ? "bg-[#f9e209] text-zinc-950 border-[#f9e209] shadow-[0_4px_22px_rgba(249,226,9,0.45)] scale-[1.03]"
                : "bg-[#18130d] text-zinc-200 border-[#3d2e18] hover:border-[#f9e209]/70 hover:text-white hover:bg-[#251d10] hover:shadow-[0_4px_16px_rgba(249,226,9,0.2)]"
            }`}
          >
            <Users className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            <span>Executive Leadership</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-mono font-bold ${
                activeCategory === "leadership"
                  ? "bg-black/15 text-zinc-950"
                  : "bg-[#f9e209]/15 text-[#f9e209] border border-[#f9e209]/30"
              }`}
            >
              {leadershipCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory("faculty")}
            className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm md:text-base font-bold transition-all duration-300 flex items-center gap-2 sm:gap-2.5 border cursor-pointer ${
              activeCategory === "faculty"
                ? "bg-[#f9e209] text-zinc-950 border-[#f9e209] shadow-[0_4px_22px_rgba(249,226,9,0.45)] scale-[1.03]"
                : "bg-[#18130d] text-zinc-200 border-[#3d2e18] hover:border-[#f9e209]/70 hover:text-white hover:bg-[#251d10] hover:shadow-[0_4px_16px_rgba(249,226,9,0.2)]"
            }`}
          >
            <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            <span>Faculty & Mentors</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-mono font-bold ${
                activeCategory === "faculty"
                  ? "bg-black/15 text-zinc-950"
                  : "bg-[#f9e209]/15 text-[#f9e209] border border-[#f9e209]/30"
              }`}
            >
              {facultyCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm md:text-base font-bold transition-all duration-300 flex items-center gap-2 sm:gap-2.5 border cursor-pointer ${
              activeCategory === "all"
                ? "bg-[#f9e209] text-zinc-950 border-[#f9e209] shadow-[0_4px_22px_rgba(249,226,9,0.45)] scale-[1.03]"
                : "bg-[#18130d] text-zinc-200 border-[#3d2e18] hover:border-[#f9e209]/70 hover:text-white hover:bg-[#251d10] hover:shadow-[0_4px_16px_rgba(249,226,9,0.2)]"
            }`}
          >
            <Award className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            <span>All Profiles</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-mono font-bold ${
                activeCategory === "all"
                  ? "bg-black/15 text-zinc-950"
                  : "bg-[#f9e209]/15 text-[#f9e209] border border-[#f9e209]/30"
              }`}
            >
              {totalCount}
            </span>
          </button>
        </div>
      </div>

      {/* ── Dynamic Tilted Cards Grid ── */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap justify-center gap-6 sm:gap-7 lg:gap-8">
          {displayedMembers.map((leader) => (
            <div
              key={leader.id}
              className="w-full sm:w-[calc(50%-14px)] lg:w-[calc(33.333%-22px)] max-w-[340px] flex justify-center"
            >
              <TiltedCard
                imageSrc={leader.image}
                altText={leader.name}
                name={leader.name}
                designation={leader.designation}
                captionText={`${leader.name} • ${leader.designation}`}
                containerHeight="440px"
                containerWidth="100%"
                scaleOnHover={1.04}
                rotateAmplitude={12}
                showTooltip={false}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
