import React, { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Download,
  Share2,
  CheckCircle2,
  MapPin,
  ArrowRight,
  Smartphone,
  Camera,
  Layers,
  Zap,
  Flame,
  Cpu,
  Shield,
  Eye,
  Terminal,
  Compass,
  FileCheck2,
  Check,
  Upload,
  Image as ImageIcon,
  Trash2,
  RefreshCw
} from "lucide-react";
import logo from "../../assets/logo.webp";
import { BRANCHES_DATA } from "../../data/branchesData";
import { useEnquiry } from "../../context/EnquiryContext";
import "./CyberPassPage.css";

// ==========================================================================
// HIGH-TECH CYBERNETIC VECTOR EMBLEMS (Custom Futuristic SVG Crests)
// ==========================================================================
const CYBER_EMBLEMS = [
  {
    id: "iris",
    name: "Cyber Eye",
    subtitle: "All-Seeing Intelligence",
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="iris-g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="45%" stop-color="#f9e209"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
        <radialGradient id="iris-glow" cx="50" cy="50" r="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f9e209" stop-opacity="0.85"/>
          <stop offset="100%" stop-color="#f6d96b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke="url(#iris-g)" stroke-width="1.8" stroke-dasharray="8 4 2 4" opacity="0.8"/>
      <circle cx="50" cy="50" r="40" stroke="#f6d96b" stroke-width="0.8" stroke-dasharray="1 3" opacity="0.5"/>
      <path d="M10 50 Q50 16 90 50 Q50 84 10 50 Z" stroke="url(#iris-g)" stroke-width="2.5" fill="#0d0a06"/>
      <path d="M18 50 Q50 24 82 50 Q50 76 18 50 Z" stroke="#f6d96b" stroke-width="1" fill="none" opacity="0.45"/>
      <circle cx="50" cy="50" r="21" fill="url(#iris-glow)"/>
      <circle cx="50" cy="50" r="18" stroke="url(#iris-g)" stroke-width="2" fill="#140f07"/>
      <polygon points="50,33 56,43 47,45" fill="#f6d96b"/>
      <polygon points="65,45 56,53 54,45" fill="#f6d96b"/>
      <polygon points="53,65 45,56 52,54" fill="#f6d96b"/>
      <polygon points="35,53 44,45 46,53" fill="#f6d96b"/>
      <circle cx="50" cy="50" r="7" fill="#ffffff"/>
      <circle cx="50" cy="50" r="3" fill="#000000"/>
      <line x1="50" y1="23" x2="50" y2="28" stroke="#f6d96b" stroke-width="2"/>
      <line x1="50" y1="72" x2="50" y2="77" stroke="#f6d96b" stroke-width="2"/>
      <line x1="23" y1="50" x2="28" y2="50" stroke="#f6d96b" stroke-width="2"/>
      <line x1="72" y1="50" x2="77" y2="50" stroke="#f6d96b" stroke-width="2"/>
    </svg>`,
  },
  {
    id: "core",
    name: "Quantum Reactor",
    subtitle: "Limitless Computation",
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="core-g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="50%" stop-color="#f9e209"/>
          <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
        <radialGradient id="core-glow" cx="50" cy="50" r="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="45%" stop-color="#f9e209" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#f9e209" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke="url(#core-g)" stroke-width="2" stroke-dasharray="14 4 3 4"/>
      <circle cx="50" cy="50" r="39" stroke="#f6d96b" stroke-width="1" opacity="0.4"/>
      <polygon points="50,12 41,30 59,30" fill="url(#core-g)"/>
      <polygon points="17,69 35,59 27,75" fill="url(#core-g)"/>
      <polygon points="83,69 73,75 65,59" fill="url(#core-g)"/>
      <polygon points="50,23 73,36 73,64 50,77 27,64 27,36" stroke="url(#core-g)" stroke-width="2" fill="#0f0c07"/>
      <circle cx="50" cy="50" r="18" fill="url(#core-glow)"/>
      <circle cx="50" cy="50" r="12" stroke="#ffffff" stroke-width="2" fill="#18130a"/>
      <polygon points="50,38 53,47 62,50 53,53 50,62 47,53 38,50 47,47" fill="#ffffff"/>
    </svg>`,
  },
  {
    id: "falcon",
    name: "Cyber Falcon",
    subtitle: "Supersonic Precision",
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="falcon-g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="40%" stop-color="#f6d96b"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke="#f6d96b" stroke-width="1" stroke-dasharray="8 6" opacity="0.4"/>
      <path d="M50 28 L22 16 L12 34 L28 44 L16 54 L34 58 L50 78" stroke="url(#falcon-g)" stroke-width="2.5" fill="#140f07" stroke-linejoin="round"/>
      <path d="M50 28 L78 16 L88 34 L72 44 L84 54 L66 58 L50 78" stroke="url(#falcon-g)" stroke-width="2.5" fill="#140f07" stroke-linejoin="round"/>
      <line x1="28" y1="44" x2="44" y2="48" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="72" y1="44" x2="56" y2="48" stroke="#f6d96b" stroke-width="1.5"/>
      <polygon points="50,20 43,36 50,50 57,36" fill="url(#falcon-g)" stroke="#ffffff" stroke-width="1.5"/>
      <polygon points="50,42 45,56 50,66 55,56" fill="#f9e209"/>
      <circle cx="46" cy="34" r="2.5" fill="#ffffff"/>
      <circle cx="54" cy="34" r="2.5" fill="#ffffff"/>
      <polygon points="50,70 42,90 50,84 58,90" fill="url(#falcon-g)"/>
    </svg>`,
  },
  {
    id: "crystal",
    name: "Matrix Prism",
    subtitle: "CAD & Geometric Art",
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="crystal-g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="35%" stop-color="#f9e209"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke="#f6d96b" stroke-width="1" stroke-dasharray="4 8" opacity="0.35"/>
      <polygon points="32,24 68,24 86,46 50,88 14,46" stroke="url(#crystal-g)" stroke-width="2.5" fill="#110d06" stroke-linejoin="round"/>
      <line x1="32" y1="24" x2="50" y2="46" stroke="url(#crystal-g)" stroke-width="1.5"/>
      <line x1="68" y1="24" x2="50" y2="46" stroke="url(#crystal-g)" stroke-width="1.5"/>
      <line x1="14" y1="46" x2="86" y2="46" stroke="url(#crystal-g)" stroke-width="2"/>
      <line x1="14" y1="46" x2="50" y2="46" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="86" y1="46" x2="50" y2="46" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="50" y1="46" x2="50" y2="88" stroke="url(#crystal-g)" stroke-width="2"/>
      <line x1="32" y1="24" x2="14" y2="46" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="68" y1="24" x2="86" y2="46" stroke="#f6d96b" stroke-width="1.5"/>
      <polygon points="50,38 52,43 57,45 52,47 50,52 48,47 43,45 48,43" fill="#ffffff"/>
      <circle cx="50" cy="88" r="3" fill="#f9e209"/>
      <circle cx="14" cy="46" r="3" fill="#f9e209"/>
      <circle cx="86" cy="46" r="3" fill="#f9e209"/>
    </svg>`,
  },
  {
    id: "sentinel",
    name: "Aegis Sentinel",
    subtitle: "Defense & SecOps",
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="shield-g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="45%" stop-color="#f6d96b"/>
          <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke="#f6d96b" stroke-width="1" stroke-dasharray="10 4 2 4" opacity="0.4"/>
      <polygon points="50,14 84,24 78,64 50,90 22,64 16,24" stroke="url(#shield-g)" stroke-width="2.5" fill="#120e06" stroke-linejoin="round"/>
      <polygon points="50,24 74,32 68,60 50,80 32,60 26,32" stroke="#f6d96b" stroke-width="1.5" fill="#1c160a" opacity="0.85"/>
      <polygon points="50,34 54,44 64,48 54,52 50,62 46,52 36,48 46,44" fill="url(#shield-g)"/>
      <circle cx="50" cy="48" r="4" fill="#ffffff"/>
      <line x1="50" y1="62" x2="50" y2="76" stroke="#f6d96b" stroke-width="2"/>
      <line x1="38" y1="48" x2="30" y2="48" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="62" y1="48" x2="70" y2="48" stroke="#f6d96b" stroke-width="1.5"/>
    </svg>`,
  },
  {
    id: "neural",
    name: "Neural Nexus",
    subtitle: "AI Deep Intelligence",
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="nexus-g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="50%" stop-color="#f9e209"/>
          <stop offset="100%" stop-color="#ea580c"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="45" stroke="#f6d96b" stroke-width="1" stroke-dasharray="2 6" opacity="0.4"/>
      <circle cx="50" cy="50" r="34" stroke="url(#nexus-g)" stroke-width="1" stroke-dasharray="6 4" opacity="0.6"/>
      <line x1="50" y1="18" x2="78" y2="34" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="78" y1="34" x2="78" y2="66" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="78" y1="66" x2="50" y2="82" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="50" y1="82" x2="22" y2="66" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="22" y1="66" x2="22" y2="34" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="22" y1="34" x2="50" y2="18" stroke="#f6d96b" stroke-width="1.5"/>
      <line x1="50" y1="50" x2="50" y2="18" stroke="url(#nexus-g)" stroke-width="2"/>
      <line x1="50" y1="50" x2="78" y2="34" stroke="url(#nexus-g)" stroke-width="2"/>
      <line x1="50" y1="50" x2="78" y2="66" stroke="url(#nexus-g)" stroke-width="2"/>
      <line x1="50" y1="50" x2="50" y2="82" stroke="url(#nexus-g)" stroke-width="2"/>
      <line x1="50" y1="50" x2="22" y2="66" stroke="url(#nexus-g)" stroke-width="2"/>
      <line x1="50" y1="50" x2="22" y2="34" stroke="url(#nexus-g)" stroke-width="2"/>
      <circle cx="50" cy="18" r="5" fill="#f6d96b" stroke="#ffffff" stroke-width="1.5"/>
      <circle cx="78" cy="34" r="5" fill="#f6d96b" stroke="#ffffff" stroke-width="1.5"/>
      <circle cx="78" cy="66" r="5" fill="#f6d96b" stroke="#ffffff" stroke-width="1.5"/>
      <circle cx="50" cy="82" r="5" fill="#f6d96b" stroke="#ffffff" stroke-width="1.5"/>
      <circle cx="22" cy="66" r="5" fill="#f6d96b" stroke="#ffffff" stroke-width="1.5"/>
      <circle cx="22" cy="34" r="5" fill="#f6d96b" stroke="#ffffff" stroke-width="1.5"/>
      <circle cx="50" cy="50" r="14" fill="#140f07" stroke="url(#nexus-g)" stroke-width="2.5"/>
      <circle cx="50" cy="50" r="6" fill="#ffffff"/>
    </svg>`,
  },
  {
    id: "stack",
    name: "Dev Stack Hex",
    subtitle: "Architecture & Systems",
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="stack-g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="45%" stop-color="#f6d96b"/>
          <stop offset="100%" stop-color="#ea580c"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke="#f6d96b" stroke-width="1" stroke-dasharray="3 6" opacity="0.4"/>
      <polygon points="50,16 78,30 50,44 22,30" stroke="url(#stack-g)" stroke-width="2" fill="#18130a"/>
      <polygon points="50,36 78,50 50,64 22,50" stroke="url(#stack-g)" stroke-width="2" fill="#140f07"/>
      <polygon points="50,56 78,70 50,84 22,70" stroke="url(#stack-g)" stroke-width="2" fill="#0e0a04"/>
      <path d="M38 29 L32 31 L38 33" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M62 29 L68 31 L62 33" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="53" y1="27" x2="47" y2="35" stroke="#f9e209" stroke-width="2" stroke-linecap="round"/>
      <circle cx="50" cy="30" r="2.5" fill="#ffffff"/>
      <circle cx="50" cy="50" r="2.5" fill="#f9e209"/>
      <circle cx="50" cy="70" r="2.5" fill="#f9e209"/>
    </svg>`,
  },
  {
    id: "dragon",
    name: "Solar Dragon",
    subtitle: "Creative Mastery",
    svg: `<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="dragon-g" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="45%" stop-color="#f9e209"/>
          <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" stroke="#f6d96b" stroke-width="1" stroke-dasharray="12 4" opacity="0.35"/>
      <path d="M50 14 L62 26 L56 34 L72 32 L62 44 L78 48 L64 58 L50 84 L36 58 L22 48 L38 44 L28 32 L44 34 L38 26 Z" stroke="url(#dragon-g)" stroke-width="2.5" fill="#120e06" stroke-linejoin="round"/>
      <polygon points="50,24 45,38 50,48 55,38" fill="url(#dragon-g)"/>
      <polygon points="41,40 44,46 39,45" fill="#ffffff"/>
      <polygon points="59,40 56,46 61,45" fill="#ffffff"/>
      <path d="M50 56 L44 68 L50 64 L56 68 Z" fill="url(#dragon-g)"/>
      <circle cx="50" cy="74" r="3" fill="#ffffff"/>
    </svg>`,
  },
];

// Available Tech Specialization Tracks with Cybernetic Glyphs
const TRACK_ARCHETYPES = [
  {
    id: "fullstack",
    code: "DEV_01",
    title: "Full-Stack Cyber Architect",
    course: "Full Stack Web Development",
    short: "MERN • Next.js • Cloud APIs",
    emblemId: "stack",
    stats: { code: 98, design: 84, logic: 96 },
  },
  {
    id: "vfx",
    code: "VFX_02",
    title: "3D VFX & Metaverse Creator",
    course: "2D & 3D Animation & VFX",
    short: "Blender • Maya • Unreal VFX",
    emblemId: "core",
    stats: { code: 76, design: 99, logic: 92 },
  },
  {
    id: "cad",
    code: "CAD_03",
    title: "CAD Jewelry Matrix Specialist",
    course: "AutoCAD & 3D Matrix Design",
    short: "Matrix 3D • Rhino • Precision CAD",
    emblemId: "crystal",
    stats: { code: 82, design: 96, logic: 94 },
  },
  {
    id: "ai",
    code: "AI_04",
    title: "Python AI & Data Maverick",
    course: "Data Analytics & Python with AI",
    short: "PyTorch • Machine Learning • AI",
    emblemId: "neural",
    stats: { code: 99, design: 72, logic: 98 },
  },
  {
    id: "design",
    code: "DES_05",
    title: "Visual Brand & UI/UX Alchemist",
    course: "Graphic Design & Digital Art",
    short: "Figma • Motion • Creative Direction",
    emblemId: "iris",
    stats: { code: 74, design: 99, logic: 88 },
  },
  {
    id: "cyber",
    code: "SEC_06",
    title: "Cyber Security & Ethical Hacker",
    course: "Cyber Security & Ethical Hacking",
    short: "Network Defense • Penetration Testing",
    emblemId: "sentinel",
    stats: { code: 95, design: 70, logic: 99 },
  },
];

export default function CyberPassPage() {
  const { openEnquiry } = useEnquiry();

  // Customizer State
  const [studentName, setStudentName] = useState("Aryan Sharma");
  const [selectedTrack, setSelectedTrack] = useState(TRACK_ARCHETYPES[0]);
  const [selectedCampus, setSelectedCampus] = useState(BRANCHES_DATA[0]);
  const [selectedEmblem, setSelectedEmblem] = useState(CYBER_EMBLEMS[0]);
  const [passId] = useState(() => `TEC-CP26-${Math.floor(1000 + Math.random() * 9000)}`);

  // Avatar Mode: "emblem" vs "photo" (User custom uploaded image)
  const [avatarMode, setAvatarMode] = useState("emblem"); // "emblem" | "photo"
  const [userPhotoUrl, setUserPhotoUrl] = useState(null);
  const fileInputRef = useRef(null);

  // Interactive 3D Card Physics State
  const cardRef = useRef(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [glareX, setGlareX] = useState(50);
  const [glareY, setGlareY] = useState(50);
  const [isHovered, setIsHovered] = useState(false);

  // Export State
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccessMsg, setExportSuccessMsg] = useState("");
  const canvasRef = useRef(null);

  // Handle Photo Upload (100% Client-Side FileReader, 0 KB Server Bandwidth)
  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPG, or WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (typeof dataUrl === "string") {
        setUserPhotoUrl(dataUrl);
        setAvatarMode("photo");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setUserPhotoUrl(null);
    setAvatarMode("emblem");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Smooth mouse tilt handler
  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -14;
    const rotY = ((x - centerX) / centerX) * 14;

    setRotateX(rotX);
    setRotateY(rotY);
    setGlareX((x / rect.width) * 100);
    setGlareY((y / rect.height) * 100);
  }, []);

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
    setGlareX(50);
    setGlareY(50);
  };

  // Touch move for mobile gyroscopic feel
  const handleTouchMove = (e) => {
    if (!cardRef.current || !e.touches[0]) return;
    const touch = e.touches[0];
    const rect = cardRef.current.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -12;
    const rotY = ((x - centerX) / centerX) * 12;

    setRotateX(rotX);
    setRotateY(rotY);
    setGlareX((x / rect.width) * 100);
    setGlareY((y / rect.height) * 100);
  };

  // Helper function to draw an image centered and cropped inside a circular clipping path
  const drawImageCoverCircle = (ctx, img, cx, cy, radius) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    const w = img.width;
    const h = img.height;
    const targetSize = radius * 2;
    const aspect = w / h;
    let drawW, drawH, drawX, drawY;

    if (aspect > 1) {
      drawH = targetSize;
      drawW = targetSize * aspect;
      drawX = cx - drawW / 2;
      drawY = cy - radius;
    } else {
      drawW = targetSize;
      drawH = targetSize / aspect;
      drawX = cx - radius;
      drawY = cy - drawH / 2;
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();
  };

  // Draw High-Resolution Pass to HTML5 Canvas (Local in-browser, 0 KB server bandwidth)
  const drawPassToCanvas = useCallback(
    (isStoryFormat = false) => {
      return new Promise((resolve) => {
        const canvas = canvasRef.current;
        if (!canvas) {
          resolve(null);
          return;
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }

        const width = isStoryFormat ? 1080 : 1200;
        const height = isStoryFormat ? 1920 : 1600;
        canvas.width = width;
        canvas.height = height;

        // 1. Base Canvas Background (Deep Void Black)
        ctx.fillStyle = "#060503";
        ctx.fillRect(0, 0, width, height);

        // 2. Tech Cyber Circuit Grid
        ctx.strokeStyle = "rgba(246, 217, 107, 0.05)";
        ctx.lineWidth = 1;
        const gridSize = 40;
        for (let x = 0; x < width; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 0; y < height; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // 3. Ambient Atmospheric Glows
        const radial = ctx.createRadialGradient(
          width / 2,
          height * 0.45,
          50,
          width / 2,
          height * 0.45,
          width * 0.7
        );
        radial.addColorStop(0, "rgba(246, 217, 107, 0.14)");
        radial.addColorStop(0.5, "rgba(234, 179, 8, 0.04)");
        radial.addColorStop(1, "transparent");
        ctx.fillStyle = radial;
        ctx.fillRect(0, 0, width, height);

        // Card Boundaries on Canvas
        const cardW = isStoryFormat ? 920 : 1000;
        const cardH = isStoryFormat ? 1340 : 1380;
        const cardX = (width - cardW) / 2;
        const cardY = isStoryFormat ? (height - cardH) / 2 + 30 : (height - cardH) / 2;

        // Outer Glow around card
        ctx.shadowColor = "rgba(246, 217, 107, 0.28)";
        ctx.shadowBlur = 45;

        // Card Body Fill (Deep Obsidian Cyber Capsule)
        ctx.fillStyle = "#0a0805";
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 36);
        ctx.fill();

        // Card Border (Glowing Gold)
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(246, 217, 107, 0.65)";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Card Inner Subtle Bevel
        ctx.strokeStyle = "rgba(255, 255, 255, 0.07)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(cardX + 6, cardY + 6, cardW - 12, cardH - 12, 30);
        ctx.stroke();

        // ── Header Bar Inside Card ──
        const headerY = cardY + 50;

        ctx.font = 'bold 38px "Rajdhani", sans-serif';
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "left";
        ctx.fillText("THIRDEYE COMPUTER CLASSES", cardX + 60, headerY + 30);

        ctx.font = '600 20px "Rajdhani", sans-serif';
        ctx.fillStyle = "#f6d96b";
        ctx.fillText("AUTHENTIC STUDENT CYBER PASS • ESTD. 2008", cardX + 60, headerY + 62);

        // Chip Emulation Top Right
        const chipX = cardX + cardW - 140;
        const chipY = headerY + 5;
        ctx.fillStyle = "#16120b";
        ctx.strokeStyle = "#f6d96b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(chipX, chipY, 80, 56, 10);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = "rgba(246, 217, 107, 0.6)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(chipX + 16, chipY + 12, 48, 32);

        // ── Divider Line ──
        ctx.strokeStyle = "rgba(246, 217, 107, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cardX + 60, headerY + 100);
        ctx.lineTo(cardX + cardW - 60, headerY + 100);
        ctx.stroke();

        // ── Middle Section: Avatar Emblem / Photo & Name ──
        const bodyY = headerY + 150;
        const avatarX = cardX + 150;
        const avatarY = bodyY + 70;
        const avatarR = 85;

        // Base circle for avatar
        ctx.fillStyle = "#120e06";
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#f6d96b";
        ctx.lineWidth = 3;
        ctx.stroke();

        // Text Identity details
        ctx.textBaseline = "alphabetic";
        ctx.textAlign = "left";

        ctx.font = 'bold 22px "Rajdhani", monospace';
        ctx.fillStyle = "rgba(246, 217, 107, 0.9)";
        ctx.fillText(`ID // ${passId}`, avatarX + avatarR + 50, bodyY + 15);

        ctx.font = '900 60px "Rajdhani", sans-serif';
        ctx.fillStyle = "#ffffff";
        const nameText = (studentName || "STUDENT NAME").toUpperCase();
        ctx.fillText(nameText, avatarX + avatarR + 50, bodyY + 75);

        ctx.font = 'bold 30px "Rajdhani", sans-serif';
        ctx.fillStyle = "#f6d96b";
        ctx.fillText(selectedTrack.title.toUpperCase(), avatarX + avatarR + 50, bodyY + 120);

        ctx.font = '500 22px "Rajdhani", sans-serif';
        ctx.fillStyle = "#d4d4d8";
        ctx.fillText(selectedTrack.short, avatarX + avatarR + 50, bodyY + 155);

        // ── Campus Location Ribbon ──
        const locY = bodyY + 230;
        ctx.fillStyle = "rgba(246, 217, 107, 0.1)";
        ctx.strokeStyle = "rgba(246, 217, 107, 0.3)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(cardX + 60, locY, cardW - 120, 68, 14);
        ctx.fill();
        ctx.stroke();

        ctx.font = 'bold 24px "Rajdhani", sans-serif';
        ctx.fillStyle = "#ffffff";
        ctx.fillText(
          `📍 CAMPUS: ${selectedCampus.shortName.toUpperCase()} • JAIPUR`,
          cardX + 85,
          locY + 42
        );

        // ── Power Stats Matrix ──
        const statY = locY + 120;
        const statsList = [
          { label: "CODE RIGOR", val: selectedTrack.stats.code },
          { label: "VISUAL VELOCITY", val: selectedTrack.stats.design },
          { label: "PROBLEM SOLVING", val: selectedTrack.stats.logic },
        ];

        statsList.forEach((stat, i) => {
          const rowY = statY + i * 70;

          ctx.font = '600 20px "Rajdhani", sans-serif';
          ctx.fillStyle = "#a1a1aa";
          ctx.fillText(stat.label, cardX + 60, rowY + 20);

          ctx.font = 'bold 22px "Rajdhani", monospace';
          ctx.fillStyle = "#f6d96b";
          ctx.textAlign = "right";
          ctx.fillText(`${stat.val}%`, cardX + cardW - 60, rowY + 20);
          ctx.textAlign = "left";

          const barX = cardX + 60;
          const barW = cardW - 120;
          const barH = 10;
          ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
          ctx.beginPath();
          ctx.roundRect(barX, rowY + 30, barW, barH, 5);
          ctx.fill();

          const fillW = (barW * stat.val) / 100;
          const grad = ctx.createLinearGradient(barX, 0, barX + fillW, 0);
          grad.addColorStop(0, "#f9e209");
          grad.addColorStop(1, "#f6d96b");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(barX, rowY + 30, fillW, barH, 5);
          ctx.fill();
        });

        // ── Bottom Security Bar ──
        const footY = cardY + cardH - 120;

        ctx.strokeStyle = "rgba(246, 217, 107, 0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardX + 60, footY);
        ctx.lineTo(cardX + cardW - 60, footY);
        ctx.stroke();

        ctx.font = 'bold 20px "Rajdhani", monospace';
        ctx.fillStyle = "#71717a";
        ctx.fillText("ISO 9001:2015 CERTIFIED • RAJASTHAN #1 IT SKILL POWERHOUSE", cardX + 60, footY + 45);

        ctx.font = '600 18px "Rajdhani", sans-serif';
        ctx.fillStyle = "#f6d96b";
        ctx.fillText("VALID FOR 2026 ADMISSION & LAB PRACTICE PRIVILEGES", cardX + 60, footY + 75);

        ctx.textAlign = "right";
        ctx.font = '900 24px "Rajdhani", sans-serif';
        ctx.fillStyle = "rgba(246, 217, 107, 0.85)";
        ctx.fillText("THIRDEYE JAIPUR", cardX + cardW - 60, footY + 50);

        ctx.font = '500 18px "Rajdhani", sans-serif';
        ctx.fillStyle = "#a1a1aa";
        ctx.fillText("thirdeyeclasses.com", cardX + cardW - 60, footY + 75);

        // If Story Format: Add top and bottom stickers
        if (isStoryFormat) {
          ctx.textAlign = "center";
          ctx.font = 'bold 36px "Rajdhani", sans-serif';
          ctx.fillStyle = "#ffffff";
          ctx.fillText("✨ MY OFFICIAL THIRDEYE CYBER PASS ✨", width / 2, cardY - 50);

          ctx.font = 'bold 26px "Rajdhani", sans-serif';
          ctx.fillStyle = "#f6d96b";
          ctx.fillText("@thirdeyeclasses • 11+ Campuses in Jaipur", width / 2, cardY + cardH + 75);
        }

        // Draw Avatar: Either User Uploaded Photo OR Vector SVG Emblem
        if (avatarMode === "photo" && userPhotoUrl) {
          const userImg = new Image();
          userImg.onload = () => {
            drawImageCoverCircle(ctx, userImg, avatarX, avatarY, avatarR - 3);
            resolve(canvas);
          };
          userImg.onerror = () => {
            resolve(canvas);
          };
          userImg.src = userPhotoUrl;
        } else {
          const svgDataUri = `data:image/svg+xml;utf8,${encodeURIComponent(selectedEmblem.svg)}`;
          const emblemImg = new Image();
          emblemImg.onload = () => {
            const emblemSize = avatarR * 1.6;
            ctx.drawImage(
              emblemImg,
              avatarX - emblemSize / 2,
              avatarY - emblemSize / 2,
              emblemSize,
              emblemSize
            );
            resolve(canvas);
          };
          emblemImg.onerror = () => {
            resolve(canvas);
          };
          emblemImg.src = svgDataUri;
        }
      });
    },
    [studentName, selectedTrack, selectedCampus, selectedEmblem, passId, avatarMode, userPhotoUrl]
  );

  // Download Action
  const handleDownloadCard = async (isStoryFormat = false) => {
    setIsExporting(true);
    setExportSuccessMsg("");

    const canvas = await drawPassToCanvas(isStoryFormat);
    if (!canvas) {
      setIsExporting(false);
      return;
    }

    const link = document.createElement("a");
    const safeName = (studentName || "Student").replace(/\s+/g, "_");
    link.download = `ThirdEye_CyberPass_${safeName}_${isStoryFormat ? "Story" : "Card"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    setIsExporting(false);
    setExportSuccessMsg(
      isStoryFormat
        ? "Instagram Story format downloaded! Ready to post on your story."
        : "HD Cyber Pass downloaded to your device!"
    );
  };

  // Web Share API for Mobile Devices
  const handleSharePass = async () => {
    setIsExporting(true);
    const canvas = await drawPassToCanvas(true);
    if (!canvas) {
      setIsExporting(false);
      return;
    }

    if (navigator.share && canvas.toBlob) {
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setIsExporting(false);
          return;
        }
        const file = new File([blob], `ThirdEye_CyberPass_${studentName}.png`, {
          type: "image/png",
        });

        try {
          await navigator.share({
            title: `${studentName}'s ThirdEye Cyber Pass`,
            text: `Just generated my official ThirdEye Cyber Pass in ${selectedTrack.title} at ${selectedCampus.shortName}, Jaipur! https://thirdeyeclasses.com/cyber-pass`,
            files: [file],
          });
        } catch {
          handleDownloadCard(true);
        } finally {
          setIsExporting(false);
        }
      });
    } else {
      handleDownloadCard(true);
    }
  };

  // Bridge to Smart Enquiry Modal
  const handleClaimDemoSeat = () => {
    openEnquiry({
      course: selectedTrack.course,
      preferredBranch: selectedCampus.shortName,
      sourcePage: `Cyber Pass Generator (${selectedTrack.title})`,
      initialNote: `Student generated Cyber Pass #${passId} for ${selectedTrack.title} with name ${studentName}`,
    });
  };

  return (
    <div className="cyber-pass-page">
      {/* Hidden processing canvas for export */}
      <canvas ref={canvasRef} style={{ display: "none" }} />

      {/* Hidden file input for photo upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handlePhotoUpload}
        style={{ display: "none" }}
      />

      {/* Cyber Ambient Backdrop */}
      <div className="cyber-ambient-orb orb-top" />
      <div className="cyber-ambient-orb orb-bottom" />
      <div className="cyber-grid-mesh" />

      <div className="cyber-pass-container">
        {/* Header Hero Section */}
        <div className="cyber-header-block">
          <div className="cyber-pill-badge">
            <Sparkles size={14} className="text-[#f6d96b]" />
            <span>THIRDEYE CYBER LAB • 2026 EDITION</span>
          </div>

          <h1 className="cyber-page-title">
            GENERATE YOUR <span className="title-gold-glow">CYBER STUDENT PASS</span>
          </h1>

          <p className="cyber-page-subtitle">
            Customize your personalized 3D holographic digital credential. Select your tech
            specialization, power attributes, and Jaipur campus. Upload your own photo or choose a
            vector crest. Download in 4K or share directly to your Instagram story!
          </p>
        </div>

        {/* Main Two-Column Interactive Studio */}
        <div className="cyber-studio-layout">
          {/* ============================================================ */}
          {/* LEFT: 3D Holographic Card Interactive Preview                */}
          {/* ============================================================ */}
          <div className="cyber-preview-column">
            <div
              className="cyber-card-3d-wrapper"
              onMouseMove={handleMouseMove}
              onTouchMove={handleTouchMove}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <div
                ref={cardRef}
                className={`cyber-holographic-card ${isHovered ? "is-tilted" : ""}`}
                style={{
                  transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`,
                }}
              >
                {/* Dynamic Holographic Foil Glare */}
                <div
                  className="card-holographic-glare"
                  style={{
                    background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.45) 0%, rgba(246, 217, 107, 0.25) 25%, rgba(139, 92, 246, 0.15) 50%, transparent 75%)`,
                    opacity: isHovered ? 0.75 : 0.35,
                  }}
                />

                {/* Cyber Card Inner Content */}
                <div className="card-inner-shell">
                  {/* Card Top Branding Bar */}
                  <div className="card-top-bar">
                    <div className="card-brand-group">
                      <img src={logo} alt="ThirdEye Logo" className="card-logo-img" />
                      <div className="card-brand-text">
                        <span className="card-brand-name">THIRDEYE COMPUTER CLASSES</span>
                        <span className="card-brand-tag">AUTHENTIC STUDENT PASS • JAIPUR</span>
                      </div>
                    </div>

                    {/* Virtual Smart Chip */}
                    <div className="card-smart-chip" title="Encrypted Digital Credential">
                      <div className="chip-line chip-line-1" />
                      <div className="chip-line chip-line-2" />
                      <div className="chip-line chip-line-3" />
                    </div>
                  </div>

                  {/* Card Body: Avatar Emblem / Photo + Student Name */}
                  <div className="card-body-section">
                    <div className="card-avatar-box">
                      <div className="card-avatar-ring">
                        {avatarMode === "photo" && userPhotoUrl ? (
                          <img
                            src={userPhotoUrl}
                            alt="Student Portrait"
                            className="card-avatar-photo"
                          />
                        ) : (
                          <div
                            className="card-avatar-svg-wrap"
                            dangerouslySetInnerHTML={{ __html: selectedEmblem.svg }}
                          />
                        )}
                      </div>
                      <div className="card-rank-badge">{selectedTrack.code}</div>
                    </div>

                    <div className="card-identity-box">
                      <div className="card-id-code">
                        <span>ID // {passId}</span>
                      </div>
                      <h2 className="card-student-name">
                        {studentName.trim() ? studentName : "STUDENT NAME"}
                      </h2>
                      <div className="card-track-title">{selectedTrack.title}</div>
                      <div className="card-track-short">{selectedTrack.short}</div>
                    </div>
                  </div>

                  {/* Selected Campus Badge Ribbon */}
                  <div className="card-campus-ribbon">
                    <MapPin size={14} className="text-[#f6d96b] shrink-0" />
                    <span className="card-campus-text">
                      CAMPUS: {selectedCampus.shortName.toUpperCase()} • JAIPUR
                    </span>
                  </div>

                  {/* Power Stat Meters */}
                  <div className="card-stats-matrix">
                    <div className="card-stat-row">
                      <div className="card-stat-meta">
                        <span>CODE RIGOR</span>
                        <strong>{selectedTrack.stats.code}%</strong>
                      </div>
                      <div className="card-stat-track">
                        <div
                          className="card-stat-fill"
                          style={{ width: `${selectedTrack.stats.code}%` }}
                        />
                      </div>
                    </div>

                    <div className="card-stat-row">
                      <div className="card-stat-meta">
                        <span>VISUAL VELOCITY</span>
                        <strong>{selectedTrack.stats.design}%</strong>
                      </div>
                      <div className="card-stat-track">
                        <div
                          className="card-stat-fill"
                          style={{ width: `${selectedTrack.stats.design}%` }}
                        />
                      </div>
                    </div>

                    <div className="card-stat-row">
                      <div className="card-stat-meta">
                        <span>PROBLEM SOLVING</span>
                        <strong>{selectedTrack.stats.logic}%</strong>
                      </div>
                      <div className="card-stat-track">
                        <div
                          className="card-stat-fill"
                          style={{ width: `${selectedTrack.stats.logic}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Security Footer */}
                  <div className="card-footer-bar">
                    <div className="card-security-meta">
                      <span className="card-iso-stamp">ISO 9001:2015 CERTIFIED</span>
                      <span className="card-privilege-note">
                        VALID FOR 2026 ADMISSION & LAB PRACTICE
                      </span>
                    </div>

                    <div className="card-seal-box">
                      <span className="card-seal-text">THIRDEYE JAIPUR</span>
                      <span className="card-seal-year">ESTD. 2008</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="card-hint-row">
              <span className="hint-indicator" />
              <span>Hover or move cursor over the pass to inspect 3D holographic foil reflection</span>
            </div>
          </div>

          {/* ============================================================ */}
          {/* RIGHT: Customizer Studio Controls                            */}
          {/* ============================================================ */}
          <div className="cyber-controls-column">
            <div className="controls-card">
              <h3 className="controls-heading">
                <span>Pass Customizer Studio</span>
                <span className="controls-live-tag">LIVE SYNC</span>
              </h3>

              {/* 1. Student Name */}
              <div className="control-group">
                <label htmlFor="student-name-input" className="control-label">
                  1. Your Full Name
                </label>
                <div className="input-wrap">
                  <input
                    id="student-name-input"
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Enter your name..."
                    maxLength={32}
                    className="cyber-input"
                  />
                  <span className="input-char-count">{studentName.length}/32</span>
                </div>
              </div>

              {/* 2. Choose Tech Track / Archetype */}
              <div className="control-group">
                <label className="control-label">2. Select Your Tech Specialization</label>
                <div className="track-options-grid">
                  {TRACK_ARCHETYPES.map((track) => {
                    const isSelected = selectedTrack.id === track.id;
                    const matchingEmblem = CYBER_EMBLEMS.find((e) => e.id === track.emblemId);

                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          setSelectedTrack(track);
                          if (matchingEmblem && avatarMode === "emblem") {
                            setSelectedEmblem(matchingEmblem);
                          }
                        }}
                        className={`track-option-btn ${isSelected ? "is-selected" : ""}`}
                      >
                        <div className="track-btn-top">
                          {matchingEmblem && (
                            <div
                              className="track-mini-emblem"
                              dangerouslySetInnerHTML={{ __html: matchingEmblem.svg }}
                            />
                          )}
                          <span className="track-code">{track.code}</span>
                        </div>
                        <div className="track-btn-title">{track.title}</div>
                        <div className="track-btn-short">{track.short}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Preferred Jaipur Campus */}
              <div className="control-group">
                <label htmlFor="campus-select" className="control-label">
                  3. Select Your Preferred Jaipur Campus
                </label>
                <div className="select-wrap">
                  <select
                    id="campus-select"
                    value={selectedCampus.id}
                    onChange={(e) => {
                      const branch = BRANCHES_DATA.find((b) => b.id === e.target.value);
                      if (branch) setSelectedCampus(branch);
                    }}
                    className="cyber-select"
                  >
                    {BRANCHES_DATA.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.zone})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4. Avatar Mode Selector: User Upload vs Cyber Emblems */}
              <div className="control-group">
                <div className="avatar-header-row">
                  <label className="control-label" style={{ marginBottom: 0 }}>
                    4. Choose Avatar Photo or Cyber Crest
                  </label>
                  <div className="avatar-mode-switch">
                    <button
                      type="button"
                      onClick={() => setAvatarMode("emblem")}
                      className={`mode-switch-btn ${avatarMode === "emblem" ? "is-active" : ""}`}
                    >
                      <Sparkles size={13} />
                      <span>Cyber Crests</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMode("photo");
                        if (!userPhotoUrl && fileInputRef.current) {
                          fileInputRef.current.click();
                        }
                      }}
                      className={`mode-switch-btn ${avatarMode === "photo" ? "is-active" : ""}`}
                    >
                      <Camera size={13} />
                      <span>Upload My Photo</span>
                    </button>
                  </div>
                </div>

                {/* Sub-view A: User Upload Zone */}
                {avatarMode === "photo" ? (
                  <div className="photo-upload-container">
                    {userPhotoUrl ? (
                      <div className="photo-uploaded-card">
                        <img
                          src={userPhotoUrl}
                          alt="Uploaded Avatar Preview"
                          className="photo-thumb-preview"
                        />
                        <div className="photo-uploaded-info">
                          <span className="photo-uploaded-tag">
                            <CheckCircle2 size={14} className="text-[#f6d96b]" />
                            <span>Photo Ready for Pass</span>
                          </span>
                          <span className="photo-uploaded-sub">
                            Processed locally in 4K resolution (0 KB server data)
                          </span>
                        </div>
                        <div className="photo-uploaded-actions">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="photo-action-btn btn-change"
                            title="Change photo"
                          >
                            <RefreshCw size={14} />
                            <span>Change</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleRemovePhoto}
                            className="photo-action-btn btn-delete"
                            title="Remove photo"
                          >
                            <Trash2 size={14} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="photo-dropzone-btn"
                      >
                        <div className="dropzone-icon-circle">
                          <Upload size={22} className="text-[#f6d96b]" />
                        </div>
                        <span className="dropzone-title">Click to upload your portrait or selfie</span>
                        <span className="dropzone-sub">
                          Supports PNG, JPG, or WEBP • Processed 100% locally in your browser
                        </span>
                      </button>
                    )}
                  </div>
                ) : (
                  /* Sub-view B: Vector SVG Emblem Grid */
                  <div className="emblem-options-grid">
                    {CYBER_EMBLEMS.map((emblem) => {
                      const isSelected = selectedEmblem.id === emblem.id;
                      return (
                        <button
                          key={emblem.id}
                          type="button"
                          onClick={() => setSelectedEmblem(emblem)}
                          className={`emblem-btn ${isSelected ? "is-selected" : ""}`}
                          title={emblem.name}
                        >
                          <div
                            className="emblem-svg-icon"
                            dangerouslySetInnerHTML={{ __html: emblem.svg }}
                          />
                          <span className="emblem-name">{emblem.name}</span>
                          <span className="emblem-sub">{emblem.subtitle}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Success Notification Bar */}
              {exportSuccessMsg && (
                <div className="export-notification">
                  <CheckCircle2 size={16} className="text-[#f6d96b] shrink-0" />
                  <span>{exportSuccessMsg}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="controls-actions-group">
                <button
                  type="button"
                  onClick={() => handleDownloadCard(false)}
                  disabled={isExporting}
                  className="cyber-action-btn btn-primary"
                >
                  <Download size={18} />
                  <span>Download Pass (HD PNG)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownloadCard(true)}
                  disabled={isExporting}
                  className="cyber-action-btn btn-story"
                >
                  <Smartphone size={18} />
                  <span>Instagram Story (9:16)</span>
                </button>

                <button
                  type="button"
                  onClick={handleSharePass}
                  disabled={isExporting}
                  className="cyber-action-btn btn-secondary"
                >
                  <Share2 size={18} />
                  <span>Share Pass</span>
                </button>
              </div>

              {/* Conversion Bridge to Demo Batch */}
              <div className="controls-claim-box">
                <div className="claim-box-left">
                  <div className="claim-badge">EXCLUSIVE PRIVILEGE</div>
                  <h4 className="claim-title">Want to experience our live lab in person?</h4>
                  <p className="claim-desc">
                    Hold this pass to claim a free 1-on-1 demo seat and hands-on lab access at{" "}
                    <strong>{selectedCampus.shortName}</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClaimDemoSeat}
                  className="claim-btn"
                >
                  <span>Book Free Demo Batch</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Highlights Section */}
        <div className="cyber-perks-section">
          <div className="perk-card">
            <div className="perk-icon-wrap">
              <Zap size={20} className="text-[#f6d96b]" />
            </div>
            <h4 className="perk-title">100% Client-Side Speed</h4>
            <p className="perk-desc">
              Your photo and pass render locally in your browser memory with zero server upload and
              instant speed.
            </p>
          </div>

          <div className="perk-card">
            <div className="perk-icon-wrap">
              <Compass size={20} className="text-[#f6d96b]" />
            </div>
            <h4 className="perk-title">11 Jaipur Tech Campuses</h4>
            <p className="perk-desc">
              Your pass links directly with our state-of-the-art facilities across Brahmpuri
              (Chandpole), Malviya Nagar, Mansarovar, and beyond.
            </p>
          </div>

          <div className="perk-card">
            <div className="perk-icon-wrap">
              <Camera size={20} className="text-[#f6d96b]" />
            </div>
            <h4 className="perk-title">Instagram Story Ready</h4>
            <p className="perk-desc">
              Instantly formatted in 1080×1920 ratio with custom stickers, ready to flaunt on your
              socials.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
