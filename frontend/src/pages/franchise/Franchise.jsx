import React, { useRef } from "react";
import "./Franchise.css";

// Components inside components/ folder
import BranchOwnerVideoTestimonials from "./components/BranchOwnerVideoTestimonials";
import HowThirdEyeHelpsYouGrow from "./components/HowThirdEyeHelpsYouGrow";
import JoinHandsBrand from "./components/JoinHandsBrand";
import FranchiseCourses from "./components/FranchiseCourses";
import IndustryOverviewQA from "./components/IndustryOverviewQA";
import ExpansionTimeline from "./components/ExpansionTimeline";
import PartnerTestimonials from "./components/PartnerTestimonials";
import NetworkCentres from "./components/NetworkCentres";
import FranchiseInquiryForm from "./components/FranchiseInquiryForm";
import ScrollReveal from "./components/ScrollReveal";

export default function Franchise() {
  const inquiryRef = useRef(null);

  const scrollToInquiry = () => {
    if (inquiryRef.current) {
      inquiryRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="franchise-page-wrapper">
      {/* Global Seamless Yellow-Tinted Tech Grid */}
      <div className="franchise-grid-overlay" />

      {/* 1. Branch Owners Video Testimonials Showcase (Top Section) */}
      <ScrollReveal direction="up" delay={20} duration={700}>
        <BranchOwnerVideoTestimonials onOpenInquiry={scrollToInquiry} />
      </ScrollReveal>

      {/* 2. How ThirdEye Helps You Grow & Bank EMI Facilities (Second Section) */}
      <ScrollReveal direction="up" delay={30} duration={700}>
        <HowThirdEyeHelpsYouGrow onOpenInquiry={scrollToInquiry} />
      </ScrollReveal>

      {/* 3. Join Hands with Rajasthan's Leading IT Skill Development Brand */}
      <ScrollReveal direction="up" delay={35} duration={700}>
        <JoinHandsBrand />
      </ScrollReveal>

      {/* 4. 300+ Courses Portfolio */}
      <ScrollReveal direction="up" delay={40} duration={750}>
        <FranchiseCourses />
      </ScrollReveal>

      {/* 5. Education Industry Overview & Quality Assurance */}
      <ScrollReveal direction="up" delay={40} duration={750}>
        <IndustryOverviewQA />
      </ScrollReveal>

      {/* 6. Growth Journey — Ascending Expansion Timeline (2023–2026) */}
      <ScrollReveal direction="up" delay={40} duration={750}>
        <ExpansionTimeline />
      </ScrollReveal>

      {/* 7. Success Begins Here — Our Partner's Journey */}
      <ScrollReveal direction="up" delay={40} duration={750}>
        <PartnerTestimonials />
      </ScrollReveal>

      {/* 8. Network Centres (15+ Running Centres & Branch Cards) */}
      <ScrollReveal direction="up" delay={40} duration={750}>
        <NetworkCentres onOpenInquiry={scrollToInquiry} />
      </ScrollReveal>

      {/* 9. Interactive Franchise Application Form & Direct Helpline */}
      <ScrollReveal direction="up" delay={40} duration={750}>
        <FranchiseInquiryForm formRef={inquiryRef} />
      </ScrollReveal>
    </div>
  );
}
