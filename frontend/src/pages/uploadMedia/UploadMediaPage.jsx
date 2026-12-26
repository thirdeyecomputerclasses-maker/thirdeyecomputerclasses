import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Image as ImageIcon,
  Video as VideoIcon,
  UploadCloud,
  RotateCcw,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  FolderUp,
  Layers,
  Sparkles,
  RefreshCw,
  Eye,
  Link2,
  X,
  ShieldCheck,
  CheckCircle2,
  Crown,
  Lock,
  Award,
  Plus,
  Trash2,
  Edit3,
} from "lucide-react";
import {
  fetchMedia,
  replaceSlotFile,
  replaceSlotUrl,
  resetSlotToDefault,
  batchUploadSlots,
  getVideoInfo,
  resolveMediaUrl,
  createCertificate,
  updateCertificate,
  deleteCertificate,
} from "../../services/mediaApi";
import { getStoredSession } from "../../services/authApi";
import "./UploadMediaPage.css";

// EXACT 5 SUPPORTED PAGES:
// 1. About Us
// 2. Franchise
// 3. Jobs and Placement
// 4. Campus Memories
// 5. Student Reviews
const SUPPORTED_PAGES = [
  {
    id: "about",
    label: "About Us",
    path: "/about",
    icon: "ℹ️",
    desc: "Brand Showcase Reel (1 video)",
  },
  {
    id: "franchise",
    label: "Franchise",
    path: "/franchise",
    icon: "🏢",
    desc: "Branches (11), Partner Testimonials (6) & Branch Owner Video Testimonials (6 incl. Divyanshu Agarwal)",
  },
  {
    id: "placements",
    label: "Jobs and Placement",
    path: "/jobs-placement",
    icon: "💼",
    desc: "Wall of Fame (12), Placement Drives (3), Awards & Recognition (7) & Celebrations (6) — Photos only",
  },
  {
    id: "memories",
    label: "Campus Memories",
    path: "/sweet-memories",
    icon: "📸",
    desc: "Hero Backdrop, 7 Event Moments, 28 Celebration Spiral Photos & 6 Life at ThirdEye Reels",
  },
  {
    id: "reviews",
    label: "Student Reviews",
    path: "/reviews",
    icon: "⭐",
    desc: "6 Video Testimonials (Video-only Section)",
  },
  {
    id: "team",
    label: "Our Team",
    path: "/our-team-new",
    icon: "👥",
    desc: "The Founders (6), Franchise Owners (4), Department Team (13), Faculties (2) & Mentors Carousel (25)",
  },
  {
    id: "certificates",
    label: "Certifications",
    path: "/certifications",
    icon: "📜",
    desc: "Authorized Certificates & Accreditations (7 presets + Custom Certificates) — Photos only",
  },
];

export default function UploadMediaPage({ embedded = false }) {
  // Session check for direct / standalone route access
  const session = getStoredSession();
  const isGlobalAdmin = session?.role === "global_admin";

  // Step 1: Media Type ('image' or 'video')
  const [mediaType, setMediaType] = useState("image");

  // Step 2: Page selection ('about', 'franchise', 'placements', 'memories', 'reviews')
  const [selectedPage, setSelectedPage] = useState("franchise");

  // State
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);

  // Active slot being replaced in modal
  const [activeSlot, setActiveSlot] = useState(null);
  // Sub-section filter
  const [sectionFilter, setSectionFilter] = useState("all");

  // Bulk celebration upload modal
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkFiles, setBulkFiles] = useState([]);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkProgress, setBulkProgress] = useState(0);
  const [bulkError, setBulkError] = useState(null);
  const [bulkStatusText, setBulkStatusText] = useState("");
  const [bulkDragOver, setBulkDragOver] = useState(false);
  const bulkFileInputRef = useRef(null);

  // Reset section filter on page or type switch
  useEffect(() => {
    setSectionFilter("all");
  }, [selectedPage, mediaType]);

  const [replaceMode, setReplaceMode] = useState("file"); // 'file' or 'url'
  const [replacementFile, setReplacementFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [replacementUrl, setReplacementUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [modalError, setModalError] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const fileInputRef = useRef(null);

  // Branch Owner Video Testimonials Management State
  const [addBranchVideoModalOpen, setAddBranchVideoModalOpen] = useState(false);
  const [branchVideoFormData, setBranchVideoFormData] = useState({
    ownerName: "",
    branchName: "",
    title: "",
    quote: "",
    badge: "Verified Partner",
    rating: 5,
    videoSourceType: "file",
    videoFile: null,
    videoUrl: "",
    thumbSourceType: "file",
    thumbFile: null,
    thumbUrl: "",
  });
  const [branchVideoUploading, setBranchVideoUploading] = useState(false);
  const [branchVideoUploadProgress, setBranchVideoUploadProgress] = useState(0);
  const [branchVideoModalError, setBranchVideoModalError] = useState(null);

  // Edit Branch Owner Video State
  const [editBranchVideoModalOpen, setEditBranchVideoModalOpen] = useState(false);
  const [editBranchVideoSlot, setEditBranchVideoSlot] = useState(null);
  const [editBranchVideoFormData, setEditBranchVideoFormData] = useState({
    ownerName: "",
    branchName: "",
    title: "",
    quote: "",
    badge: "",
    rating: 5,
    videoSourceType: "keep",
    videoFile: null,
    videoUrl: "",
    thumbSourceType: "keep",
    thumbFile: null,
    thumbUrl: "",
  });
  const [editBranchVideoUploading, setEditBranchVideoUploading] = useState(false);
  const [editBranchVideoUploadProgress, setEditBranchVideoUploadProgress] = useState(0);
  const [editBranchVideoModalError, setEditBranchVideoModalError] = useState(null);

  // Open / Close Add Branch Video Modal
  const handleOpenAddBranchVideoModal = () => {
    setBranchVideoFormData({
      ownerName: "",
      branchName: "",
      title: "",
      quote: "",
      badge: "Verified Partner",
      rating: 5,
      videoSourceType: "file",
      videoFile: null,
      videoUrl: "",
      thumbSourceType: "file",
      thumbFile: null,
      thumbUrl: "",
    });
    setBranchVideoModalError(null);
    setBranchVideoUploadProgress(0);
    setAddBranchVideoModalOpen(true);
  };

  const handleCloseAddBranchVideoModal = () => {
    if (branchVideoUploading) return;
    setAddBranchVideoModalOpen(false);
  };

  // Submit Add Branch Video
  const handleSubmitAddBranchVideo = async (e) => {
    e.preventDefault();
    setBranchVideoModalError(null);

    if (!branchVideoFormData.ownerName.trim()) {
      setBranchVideoModalError("Please provide the Branch Owner's name.");
      return;
    }
    if (!branchVideoFormData.branchName.trim()) {
      setBranchVideoModalError("Please provide the Branch location/name.");
      return;
    }

    if (branchVideoFormData.videoSourceType === "file" && !branchVideoFormData.videoFile) {
      setBranchVideoModalError("Please select a video file to upload, or switch to Video URL.");
      return;
    }
    if (branchVideoFormData.videoSourceType === "url" && !branchVideoFormData.videoUrl.trim()) {
      setBranchVideoModalError("Please enter a valid video link (YouTube, Instagram Reel, or CDN URL).");
      return;
    }

    setBranchVideoUploading(true);
    setBranchVideoUploadProgress(0);

    try {
      const fd = new FormData();
      fd.append("ownerName", branchVideoFormData.ownerName.trim());
      fd.append("branchName", branchVideoFormData.branchName.trim());
      fd.append("title", branchVideoFormData.title.trim() || `${branchVideoFormData.ownerName.trim()} — ${branchVideoFormData.branchName.trim()} Video Testimonial`);
      fd.append("quote", branchVideoFormData.quote.trim());
      fd.append("badge", branchVideoFormData.badge.trim() || "Verified Partner");
      fd.append("rating", String(branchVideoFormData.rating || 5));

      if (branchVideoFormData.videoSourceType === "file" && branchVideoFormData.videoFile) {
        fd.append("file", branchVideoFormData.videoFile);
      } else if (branchVideoFormData.videoUrl) {
        fd.append("url", branchVideoFormData.videoUrl.trim());
      }

      if (branchVideoFormData.thumbSourceType === "file" && branchVideoFormData.thumbFile) {
        fd.append("thumbnail", branchVideoFormData.thumbFile);
      } else if (branchVideoFormData.thumbUrl) {
        fd.append("thumbnailUrl", branchVideoFormData.thumbUrl.trim());
      }

      const created = await createBranchVideo(fd, (pct) => {
        setBranchVideoUploadProgress(pct);
      });

      setSlots((prev) => [created, ...prev]);
      setActionMessage({
        type: "success",
        text: `Branch Owner Video Testimonial for "${created.ownerName || created.title}" published successfully!`,
      });
      setTimeout(() => setActionMessage(null), 5000);
      setAddBranchVideoModalOpen(false);
    } catch (err) {
      console.error("Error creating branch video:", err);
      setBranchVideoModalError(err.message || "Failed to create branch video testimonial.");
    } finally {
      setBranchVideoUploading(false);
    }
  };

  // Open / Close Edit Branch Video Modal
  const handleOpenEditBranchVideoModal = (slot) => {
    setEditBranchVideoSlot(slot);
    setEditBranchVideoFormData({
      ownerName: slot.ownerName || slot.title || "",
      branchName: slot.branchName || "",
      title: slot.title || "",
      quote: slot.description || "",
      badge: slot.badge || "Verified Partner",
      rating: slot.rating || 5,
      videoSourceType: "keep",
      videoFile: null,
      videoUrl: slot.url || "",
      thumbSourceType: "keep",
      thumbFile: null,
      thumbUrl: slot.thumbnailUrl || "",
    });
    setEditBranchVideoModalError(null);
    setEditBranchVideoUploadProgress(0);
    setEditBranchVideoModalOpen(true);
  };

  const handleCloseEditBranchVideoModal = () => {
    if (editBranchVideoUploading) return;
    setEditBranchVideoModalOpen(false);
    setEditBranchVideoSlot(null);
  };

  // Submit Edit Branch Video
  const handleSubmitEditBranchVideo = async (e) => {
    e.preventDefault();
    if (!editBranchVideoSlot) return;
    setEditBranchVideoModalError(null);

    if (!editBranchVideoFormData.ownerName.trim()) {
      setEditBranchVideoModalError("Please provide the Branch Owner's name.");
      return;
    }
    if (!editBranchVideoFormData.branchName.trim()) {
      setEditBranchVideoModalError("Please provide the Branch location/name.");
      return;
    }

    setEditBranchVideoUploading(true);
    setEditBranchVideoUploadProgress(0);

    try {
      const fd = new FormData();
      fd.append("ownerName", editBranchVideoFormData.ownerName.trim());
      fd.append("branchName", editBranchVideoFormData.branchName.trim());
      fd.append("title", editBranchVideoFormData.title.trim() || `${editBranchVideoFormData.ownerName.trim()} — ${editBranchVideoFormData.branchName.trim()} Video Testimonial`);
      fd.append("quote", editBranchVideoFormData.quote.trim());
      fd.append("badge", editBranchVideoFormData.badge.trim() || "Verified Partner");
      fd.append("rating", String(editBranchVideoFormData.rating || 5));

      if (editBranchVideoFormData.videoSourceType === "file" && editBranchVideoFormData.videoFile) {
        fd.append("file", editBranchVideoFormData.videoFile);
      } else if (editBranchVideoFormData.videoSourceType === "url" && editBranchVideoFormData.videoUrl) {
        fd.append("url", editBranchVideoFormData.videoUrl.trim());
      }

      if (editBranchVideoFormData.thumbSourceType === "file" && editBranchVideoFormData.thumbFile) {
        fd.append("thumbnail", editBranchVideoFormData.thumbFile);
      } else if (editBranchVideoFormData.thumbSourceType === "url" && editBranchVideoFormData.thumbUrl) {
        fd.append("thumbnailUrl", editBranchVideoFormData.thumbUrl.trim());
      }

      const updated = await updateBranchVideo(
        editBranchVideoSlot._id || editBranchVideoSlot.slotKey,
        fd,
        (pct) => setEditBranchVideoUploadProgress(pct)
      );

      setSlots((prev) =>
        prev.map((s) => (s._id === updated._id || s.slotKey === updated.slotKey ? updated : s))
      );
      setActionMessage({
        type: "success",
        text: `Branch Owner Video for "${updated.ownerName || updated.title}" updated successfully!`,
      });
      setTimeout(() => setActionMessage(null), 5000);
      setEditBranchVideoModalOpen(false);
    } catch (err) {
      console.error("Error updating branch video:", err);
      setEditBranchVideoModalError(err.message || "Failed to update branch video testimonial.");
    } finally {
      setEditBranchVideoUploading(false);
    }
  };

  // Delete Branch Owner Video Testimonial
  const handleDeleteBranchVideo = async (slot) => {
    if (!window.confirm(`Are you sure you want to permanently delete the video testimonial for "${slot.ownerName || slot.title}"?`)) {
      return;
    }

    try {
      await deleteBranchVideo(slot._id || slot.slotKey);
      setSlots((prev) => prev.filter((s) => s._id !== slot._id && s.slotKey !== slot.slotKey));
      setActionMessage({
        type: "success",
        text: `Branch Owner Video for "${slot.ownerName || slot.title}" has been deleted.`,
      });
      setTimeout(() => setActionMessage(null), 5000);
    } catch (err) {
      console.error("Error deleting branch video:", err);
      alert(err.message || "Failed to delete branch video testimonial.");
    }
  };


  // Certificate Management State
  const [addCertModalOpen, setAddCertModalOpen] = useState(false);
  const [certFormData, setCertFormData] = useState({
    title: "",
    partner: "",
    certId: "",
    category: "Global Tech",
    customCategory: "",
    issuer: "",
    skills: "",
    impact: "",
    description: "",
    url: "",
  });
  const [certFile, setCertFile] = useState(null);
  const [certFilePreview, setCertFilePreview] = useState(null);
  const [certUploading, setCertUploading] = useState(false);
  const [certUploadProgress, setCertUploadProgress] = useState(0);
  const [certModalError, setCertModalError] = useState(null);
  const certFileInputRef = useRef(null);

  // Edit Certificate State
  const [editCertModalOpen, setEditCertModalOpen] = useState(false);
  const [editCertSlot, setEditCertSlot] = useState(null);
  const [editCertFormData, setEditCertFormData] = useState({
    title: "",
    partner: "",
    certId: "",
    category: "Global Tech",
    customCategory: "",
    issuer: "",
    skills: "",
    impact: "",
    description: "",
    url: "",
  });
  const [editCertFile, setEditCertFile] = useState(null);
  const [editCertFilePreview, setEditCertFilePreview] = useState(null);
  const [editCertUploading, setEditCertUploading] = useState(false);
  const [editCertUploadProgress, setEditCertUploadProgress] = useState(0);
  const [editCertModalError, setEditCertModalError] = useState(null);
  const editCertFileInputRef = useRef(null);

  // Preview cleanup for new cert file
  useEffect(() => {
    if (!certFile) {
      setCertFilePreview(null);
      return;
    }
    const url = URL.createObjectURL(certFile);
    setCertFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [certFile]);

  // Preview cleanup for edit cert file
  useEffect(() => {
    if (!editCertFile) {
      setEditCertFilePreview(null);
      return;
    }
    const url = URL.createObjectURL(editCertFile);
    setEditCertFilePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [editCertFile]);

  // Open / Close Add Certificate Modal
  const handleOpenAddCertModal = () => {
    setCertFormData({
      title: "",
      partner: "",
      certId: `CERT-${Math.floor(100000 + Math.random() * 900000)}`,
      category: "Global Tech",
      customCategory: "",
      issuer: "",
      skills: "",
      impact: "",
      description: "",
      url: "",
    });
    setCertFile(null);
    setCertFilePreview(null);
    setCertModalError(null);
    setCertUploadProgress(0);
    setAddCertModalOpen(true);
  };

  const handleCloseAddCertModal = () => {
    if (certUploading) return;
    setAddCertModalOpen(false);
    setCertFile(null);
    setCertFilePreview(null);
    setCertModalError(null);
  };

  // Submit Add Certificate
  const handleSubmitAddCert = async (e) => {
    e.preventDefault();
    if (!certFormData.title.trim()) {
      setCertModalError("Please provide a Certificate Title.");
      return;
    }
    if (!certFormData.partner.trim()) {
      setCertModalError("Please specify the Partner / Organization (e.g. Apna, Google, AWS, Microsoft).");
      return;
    }
    if (!certFile && !certFormData.url.trim()) {
      setCertModalError("Please upload an image file or provide an image URL.");
      return;
    }

    setCertUploading(true);
    setCertModalError(null);
    setCertUploadProgress(0);

    try {
      const fd = new FormData();
      if (certFile) fd.append("file", certFile);
      fd.append("title", certFormData.title.trim());
      fd.append("partner", certFormData.partner.trim());
      fd.append("certId", certFormData.certId.trim());
      const chosenCategory =
        certFormData.category === "custom"
          ? certFormData.customCategory.trim()
          : certFormData.category;
      fd.append("category", chosenCategory || "Global Tech");
      fd.append("issuer", certFormData.issuer.trim());
      fd.append("skills", certFormData.skills.trim());
      fd.append("impact", certFormData.impact.trim());
      fd.append("description", certFormData.description.trim());
      if (certFormData.url.trim()) fd.append("url", certFormData.url.trim());

      const created = await createCertificate(fd, (pct) => {
        setCertUploadProgress(pct);
      });

      if (created) {
        setSlots((prev) => [created, ...prev]);
        setActionMessage(`Certificate "${created.title}" added and uploaded to ImageKit successfully!`);
        setTimeout(() => setActionMessage(null), 5000);
        handleCloseAddCertModal();
      }
    } catch (err) {
      console.error("Error creating certificate:", err);
      setCertModalError(err.message || "Failed to create certificate.");
    } finally {
      setCertUploading(false);
    }
  };

  // Open / Close Edit Certificate Modal
  const handleOpenEditCertModal = (slot) => {
    setEditCertSlot(slot);
    setEditCertFormData({
      title: slot.title || "",
      partner: slot.partner || "",
      certId: slot.certId || slot.slotKey || "",
      category: slot.category || "Global Tech",
      customCategory: "",
      issuer: slot.issuer || "",
      skills: slot.skills || "",
      impact: slot.impact || "",
      description: slot.description || "",
      url: slot.url || "",
    });
    setEditCertFile(null);
    setEditCertFilePreview(null);
    setEditCertModalError(null);
    setEditCertUploadProgress(0);
    setEditCertModalOpen(true);
  };

  const handleCloseEditCertModal = () => {
    if (editCertUploading) return;
    setEditCertModalOpen(false);
    setEditCertSlot(null);
    setEditCertFile(null);
    setEditCertFilePreview(null);
    setEditCertModalError(null);
  };

  // Submit Edit Certificate
  const handleSubmitEditCert = async (e) => {
    e.preventDefault();
    if (!editCertSlot) return;

    if (!editCertFormData.title.trim()) {
      setEditCertModalError("Please provide a Certificate Title.");
      return;
    }
    if (!editCertFormData.partner.trim()) {
      setEditCertModalError("Please specify the Partner / Organization.");
      return;
    }

    setEditCertUploading(true);
    setEditCertModalError(null);
    setEditCertUploadProgress(0);

    try {
      const fd = new FormData();
      if (editCertFile) fd.append("file", editCertFile);
      fd.append("title", editCertFormData.title.trim());
      fd.append("partner", editCertFormData.partner.trim());
      fd.append("certId", editCertFormData.certId.trim());
      const chosenCategory =
        editCertFormData.category === "custom"
          ? editCertFormData.customCategory.trim()
          : editCertFormData.category;
      fd.append("category", chosenCategory || "Global Tech");
      fd.append("issuer", editCertFormData.issuer.trim());
      fd.append("skills", editCertFormData.skills.trim());
      fd.append("impact", editCertFormData.impact.trim());
      fd.append("description", editCertFormData.description.trim());
      if (editCertFormData.url.trim()) fd.append("url", editCertFormData.url.trim());

      const updated = await updateCertificate(
        editCertSlot._id || editCertSlot.slotKey,
        fd,
        (pct) => setEditCertUploadProgress(pct)
      );

      if (updated) {
        setSlots((prev) =>
          prev.map((s) => (s.slotKey === editCertSlot.slotKey || s._id === editCertSlot._id ? { ...s, ...updated } : s))
        );
        setActionMessage(`Certificate "${updated.title}" updated successfully!`);
        setTimeout(() => setActionMessage(null), 5000);
        handleCloseEditCertModal();
      }
    } catch (err) {
      console.error("Error updating certificate:", err);
      setEditCertModalError(err.message || "Failed to update certificate.");
    } finally {
      setEditCertUploading(false);
    }
  };

  // Delete Custom Certificate
  const handleDeleteCert = async (slot) => {
    if (!window.confirm(`Are you sure you want to permanently delete the "${slot.title}" certificate?`)) {
      return;
    }
    try {
      await deleteCertificate(slot._id || slot.slotKey);
      setSlots((prev) => prev.filter((s) => s.slotKey !== slot.slotKey && s._id !== slot._id));
      setActionMessage(`Certificate "${slot.title}" has been deleted.`);
      setTimeout(() => setActionMessage(null), 5000);
    } catch (err) {
      console.error("Error deleting certificate:", err);
      alert(err.message || "Failed to delete certificate.");
    }
  };


  // Load all section slots
  const loadSlots = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMedia({ page: "all", type: "all" });
      const slotMap = new Map();
      (data || [])
        .filter((item) => item.slotKey !== "about_team_photo" && item.slotKey !== "franchise_founder")
        .forEach((item) => {
        const existing = slotMap.get(item.slotKey);
        if (!existing || (!item.isDefault && existing.isDefault)) {
          slotMap.set(item.slotKey, item);
        }
      });
      setSlots(Array.from(slotMap.values()));
    } catch (err) {
      console.error("Error loading section slots:", err);
      setError(err.message || "Failed to load section slots from server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  // Handle file preview cleanup
  useEffect(() => {
    if (!replacementFile) {
      setFilePreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(replacementFile);
    setFilePreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [replacementFile]);

  // Open replace modal for a specific section slot
  const handleOpenReplace = (slot) => {
    setActiveSlot(slot);
    setReplacementFile(null);
    setFilePreview(null);
    setReplacementUrl(slot.isDefault ? "" : slot.url);
    setReplaceMode("file");
    setUploadProgress(0);
    setModalError(null);
  };

  const handleCloseReplace = () => {
    if (uploading) return;
    setActiveSlot(null);
    setReplacementFile(null);
    setFilePreview(null);
    setModalError(null);
  };

  // Validate selected file
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file) => {
    if (!activeSlot) return;
    const isImage = file.type?.startsWith("image/");
    const isVideo = file.type?.startsWith("video/");

    if (activeSlot.type === "image" && !isImage) {
      setModalError("Please select a photo file (.png, .jpg, .webp).");
      return;
    }
    if (activeSlot.type === "video" && !isVideo) {
      setModalError("Please select a video file (.mp4, .webm).");
      return;
    }

    setReplacementFile(file);
    setModalError(null);
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  // Submit slot replacement
  const handleSubmitReplacement = async (e) => {
    e.preventDefault();
    if (!activeSlot) return;

    setUploading(true);
    setUploadProgress(0);
    setModalError(null);

    try {
      let updatedSlot;
      if (replaceMode === "file") {
        if (!replacementFile) {
          throw new Error("Please select a replacement photo or video file.");
        }
        updatedSlot = await replaceSlotFile({
          slotKey: activeSlot.slotKey,
          file: replacementFile,
          onProgress: (percent) => setUploadProgress(percent),
        });
      } else {
        if (!replacementUrl.trim()) {
          throw new Error("Please enter a valid photo or video URL.");
        }
        updatedSlot = await replaceSlotUrl({
          slotKey: activeSlot.slotKey,
          url: replacementUrl.trim(),
        });
      }

const PAIRED_FRANCHISE_SLOTS = {
  team_member_8: "franchise_partner_kapil",
  franchise_partner_kapil: "team_member_8",
  team_member_9: "franchise_partner_diya",
  franchise_partner_diya: "team_member_9",
  team_member_10: "franchise_partner_raj",
  franchise_partner_raj: "team_member_10",
  team_member_12: "franchise_partner_vartika",
  franchise_partner_vartika: "team_member_12",
};

      // Update state locally & refresh
      if (updatedSlot) {
        setSlots((prev) => {
          const map = new Map(prev.map((s) => [s.slotKey, s]));
          map.set(activeSlot.slotKey, updatedSlot);

          // Auto-sync paired slot locally if updated (e.g. team_member_8 <-> franchise_partner_kapil)
          const pairedKey = PAIRED_FRANCHISE_SLOTS[activeSlot.slotKey];
          if (pairedKey && map.has(pairedKey)) {
            const pairedItem = map.get(pairedKey);
            map.set(pairedKey, {
              ...pairedItem,
              url: updatedSlot.url,
              thumbnailUrl: updatedSlot.thumbnailUrl,
              fileId: updatedSlot.fileId,
              isDefault: false,
            });
          }
          return Array.from(map.values());
        });
      }
      setActionMessage({
        type: "success",
        text: `Successfully replaced photo for "${activeSlot.title}"! Auto-synced across Franchise & Team pages.`,
      });
      setTimeout(() => setActionMessage(null), 4000);
      handleCloseReplace();
    } catch (err) {
      console.error("Replacement error:", err);
      setModalError(err.message || "Failed to replace section photo.");
    } finally {
      setUploading(false);
    }
  };

  // Reset slot to original default asset
  const handleResetSlot = async (slot) => {
    const confirmed = window.confirm(
      `Revert "${slot.title}" back to its original default photo? Any custom ImageKit upload will be cleared.`
    );
    if (!confirmed) return;

    try {
      const resetSlot = await resetSlotToDefault(slot.slotKey);
      setSlots((prev) =>
        prev.map((s) => {
          if (s.slotKey === slot.slotKey) return resetSlot;
          const pairedKey = PAIRED_FRANCHISE_SLOTS[slot.slotKey];
          if (s.slotKey === pairedKey) {
            return {
              ...s,
              url: s.defaultUrl,
              thumbnailUrl: s.defaultUrl,
              fileId: "",
              isDefault: true,
            };
          }
          return s;
        })
      );
      setActionMessage({
        type: "info",
        text: `Reverted "${slot.title}" to original default photo.`,
      });
      setTimeout(() => setActionMessage(null), 3500);
    } catch (err) {
      alert(`Failed to reset slot: ${err.message}`);
    }
  };

  // Copy link
  const handleCopyLink = (slotKey, url) => {
    navigator.clipboard.writeText(url);
    setCopiedKey(slotKey);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Page slots and unique section groupings
  const pageSlots = React.useMemo(() => {
    return slots.filter((item) => item.slotKey !== "about_team_photo" && item.slotKey !== "franchise_founder" && item.page === selectedPage && item.type === mediaType);
  }, [slots, selectedPage, mediaType]);

  const uniqueSections = React.useMemo(() => {
    const list = [];
    pageSlots.forEach((s) => {
      if (s.section && s.section !== "founder" && s.section !== "team" && !list.includes(s.section)) {
        list.push(s.section);
      }
    });
    return list;
  }, [pageSlots]);

  // Filter slots for active page, type, section, and search query
  const activeSlots = React.useMemo(() => {
    return pageSlots.filter((item) => {
      const matchesSection = sectionFilter === "all" || item.section === sectionFilter;
      const matchesSearch =
        !searchQuery ||
        item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.section?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.slotKey?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSection && matchesSearch;
    });
  }, [pageSlots, sectionFilter, searchQuery]);

  const getSectionDisplayName = (sec) => {
    switch (sec) {
      case "celebration":
        return "Celebration Spiral (28)";
      case "events":
        return "Campus Events Carousel (7)";
      case "hero":
        return "Hero Panoramic (1)";
      case "branches":
        return "15+ Running Centers";
      case "founder":
        return "Founder Portrait";
      case "driftwall":
        return "Wall of Fame (12)";
      case "team":
        return "Team Showcase";
      case "showcase":
        return "Brand Reel";
      case "instagram_reels":
        return "Instagram Reels (6)";
      case "testimonials":
        return "Video Reviews (6)";
      case "carousel":
        return "Mentors Carousel (25)";
      case "founders":
        return "The Founders (6)";
      case "franchise_owners":
        return "Franchise Owners (4) — Auto-Synced";
      case "partner_testimonials":
        return "Franchise Owners / Partners (6) — Auto-Synced";
      case "awards":
        return "Awards & Recognition (7)";
      case "placement_drive":
        return "Placement Drive Photos (3)";
      case "departments":
        return "The Department Ones (13)";
      case "faculties":
        return "The Faculties (2)";
      default:
        return sec.charAt(0).toUpperCase() + sec.slice(1);
    }
  };

  const isValidImageFile = (f) => {
    if (!f) return false;
    const isImageMime = f.type && f.type.startsWith("image/");
    const isImageExt = /\.(jpe?g|png|webp|avif|gif|bmp|svg)$/i.test(f.name || "");
    return Boolean(isImageMime || isImageExt);
  };

  const handleOpenBulkModal = () => {
    setBulkFiles([]);
    setBulkError(null);
    setBulkProgress(0);
    setBulkStatusText("");
    setBulkModalOpen(true);
  };

  const handleCloseBulkModal = () => {
    if (bulkUploading) return;
    setBulkModalOpen(false);
    setBulkFiles([]);
    setBulkError(null);
    setBulkStatusText("");
  };

  const handleBulkFilesChange = (e) => {
    const rawFiles = Array.from(e.target.files || []);
    const valid = rawFiles.filter(isValidImageFile);

    if (rawFiles.length > 0 && valid.length === 0) {
      setBulkError("Selected files are not recognized image formats (.jpg, .png, .webp).");
      return;
    }

    if (valid.length > 28) {
      setBulkFiles(valid.slice(0, 28));
      setBulkError("Maximum 28 celebration photos allowed (first 28 were selected).");
    } else {
      setBulkFiles(valid);
      setBulkError(null);
    }
  };

  const handleRemoveBulkFile = (indexToRemove) => {
    if (bulkUploading) return;
    setBulkFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleClearAllBulkFiles = () => {
    if (bulkUploading) return;
    setBulkFiles([]);
    setBulkError(null);
  };

  // Robust, fault-tolerant photo batch uploader:
  // Uploads photo by photo directly to ImageKit with live per-photo progress
  const handleExecuteBulkUpload = async (e) => {
    e.preventDefault();
    if (bulkFiles.length === 0) {
      setBulkError("Please select at least 1 celebration photo to upload.");
      return;
    }

    setBulkUploading(true);
    setBulkProgress(0);
    setBulkError(null);
    setBulkStatusText("Starting upload...");

    try {
      const total = bulkFiles.length;
      const uploadedResults = [];
      const failedList = [];

      for (let i = 0; i < total; i++) {
        const file = bulkFiles[i];
        const slotKey = `memories_celebration_${i + 1}`;
        setBulkStatusText(`Uploading photo ${i + 1} of ${total}: ${file.name}...`);

        try {
          const updated = await replaceSlotFile({
            slotKey,
            file,
            onProgress: (percent) => {
              const fileWeight = 100 / total;
              const overall = Math.round(i * fileWeight + (percent * fileWeight) / 100);
              setBulkProgress(Math.min(overall, 99));
            },
          });

          if (updated) {
            uploadedResults.push(updated);
            // Live update the slots in state so the admin dashboard reflects changes immediately!
            setSlots((prev) => {
              const map = new Map(prev.map((s) => [s.slotKey, s]));
              map.set(slotKey, updated);
              return Array.from(map.values());
            });
          }
        } catch (fileErr) {
          console.error(`Failed to upload ${file.name}:`, fileErr);
          failedList.push({ name: file.name, error: fileErr.message });
        }
      }

      setBulkProgress(100);

      if (uploadedResults.length > 0) {
        if (failedList.length === 0) {
          setActionMessage({
            type: "success",
            text: `Successfully uploaded and replaced all ${uploadedResults.length} celebration photos on ImageKit CDN!`,
          });
        } else {
          setActionMessage({
            type: "warning",
            text: `Uploaded ${uploadedResults.length} photos (${failedList.length} failed). Check celebration cards.`,
          });
        }
        setTimeout(() => setActionMessage(null), 5000);
        handleCloseBulkModal();
      } else {
        throw new Error(
          failedList[0]?.error || "Upload failed. Please check your internet connection and try again."
        );
      }
    } catch (err) {
      console.error("Bulk upload error:", err);
      setBulkError(err.message || "Bulk upload failed. Please try again.");
    } finally {
      setBulkUploading(false);
      setBulkStatusText("");
    }
  };

  const getPageSlotCount = (pageId, type) => {
    return slots.filter((s) => s.page === pageId && s.type === type).length;
  };

  const selectedPageObj =
    SUPPORTED_PAGES.find((p) => p.id === selectedPage) || SUPPORTED_PAGES[0];

  // If directly visited via URL (/upload-images) and not authenticated as global_admin
  if (!embedded && !isGlobalAdmin) {
    return (
      <div className="upload-media-page restricted-access-page">
        <div className="media-bg-glow media-glow-top" />
        <div className="restricted-access-card">
          <div className="restricted-icon-wrap">
            <Lock size={36} />
          </div>
          <div className="restricted-badge">
            <Crown size={14} />
            <span>Master Global Admin Clearance Required</span>
          </div>
          <h1 className="restricted-title">Admin Access Only</h1>
          <p className="restricted-desc">
            Website photo & video management is restricted strictly to <strong>Global Admins</strong>.
            Please sign into the Admin Console with Global Admin credentials to manage website media.
          </p>
          <div className="restricted-actions">
            <Link to="/admin" className="restricted-btn-primary">
              <ShieldCheck size={18} />
              <span>Sign In to Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`upload-media-page ${embedded ? "embedded" : ""}`}>
      {/* Ambient Background Glows (standalone only) */}
      {!embedded && (
        <>
          <div className="media-bg-glow media-glow-top" />
          <div className="media-bg-glow media-glow-bottom" />
        </>
      )}

      <div className="media-container">
        {/* Header Section */}
        {embedded ? (
          <div className="embedded-media-strip">
            <div className="media-lock-notice">
              <ShieldCheck size={16} className="text-emerald-400" />
              <span>
                <strong>Section Integrity Protected:</strong> You can only replace photos and videos in existing website sections across the {SUPPORTED_PAGES.length} supported pages.
              </span>
            </div>
            <div className="media-status-bar">
              <div className="status-pill">
                <span className="status-dot status-dot-active" />
                <span>CDN: ik.imagekit.io/l9o8hinjo</span>
              </div>
              <div className="status-pill">
                <span>Supported Pages: {SUPPORTED_PAGES.length}</span>
              </div>
              <button
                type="button"
                onClick={loadSlots}
                className="refresh-btn"
                title="Refresh Slots List"
              >
                <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
                <span>Sync</span>
              </button>
            </div>
          </div>
        ) : (
          <header className="media-header">
            <div className="media-top-nav-bar">
              <Link to="/admin" className="media-back-admin-btn">
                ← Return to Admin Console
              </Link>
            </div>
            <div className="media-badge">
              <Sparkles size={14} className="text-yellow-400" />
              <span>ThirdEye Website Media Manager • ImageKit CDN</span>
            </div>

            <h1 className="media-title">
              Section <span className="media-title-gold">Media Dashboard</span>
            </h1>

            <p className="media-subtitle">
              Update existing section photos and videos across supported pages.
              Changes are saved to ImageKit CDN and immediately reflected on the website.
            </p>

            {/* Strict Section Control Pill */}
            <div className="media-lock-notice">
              <ShieldCheck size={16} className="text-emerald-400" />
              <span>
                <strong>Section Integrity Protected:</strong> You can only replace photos in existing website sections (no random photo uploads).
              </span>
            </div>

            <div className="media-status-bar">
              <div className="status-pill">
                <span className="status-dot status-dot-active" />
                <span>CDN: ik.imagekit.io/l9o8hinjo</span>
              </div>
              <div className="status-pill">
                <span>Supported Pages: {SUPPORTED_PAGES.length}</span>
              </div>
              <button
                type="button"
                onClick={loadSlots}
                className="refresh-btn"
                title="Refresh Slots List"
              >
                <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
                <span>Sync</span>
              </button>
            </div>
          </header>
        )}

        {/* Global Action Feedback Message */}
        {actionMessage && (
          <div className={`action-toast toast-${actionMessage.type}`}>
            <CheckCircle2 size={18} />
            <span>{actionMessage.text}</span>
          </div>
        )}

        {/* STEP 1: Two Options - Change a Photo OR Change a Video */}
        <section className="step-section">
          <div className="step-label-row">
            <span className="step-badge">Step 1</span>
            <h2 className="step-heading">Select Media Type to Change</h2>
          </div>

          <div className="media-type-grid">
            {/* Option 1: Change Section Photos */}
            <button
              type="button"
              className={`type-card ${mediaType === "image" ? "is-active" : ""}`}
              onClick={() => setMediaType("image")}
            >
              <div className="type-card-indicator" />
              <div className="type-card-icon-wrap image-theme">
                <ImageIcon size={32} />
              </div>
              <div className="type-card-content">
                <div className="type-card-title-row">
                  <h3 className="type-card-title">Change Section Photos</h3>
                  <span className="type-count-badge">
                    {slots.filter((m) => m.type === "image").length} Photo Sections
                  </span>
                </div>
                <p className="type-card-desc">
                  Update portraits, classroom labs, placed student wall of fame,
                  and campus memory cards.
                </p>
                <div className="type-card-formats">
                  <span>PNG</span>
                  <span>JPG</span>
                  <span>WEBP</span>
                  <span>Direct ImageKit Upload</span>
                </div>
              </div>
            </button>

            {/* Option 2: Change Section Videos */}
            <button
              type="button"
              className={`type-card ${mediaType === "video" ? "is-active" : ""}`}
              onClick={() => setMediaType("video")}
            >
              <div className="type-card-indicator" />
              <div className="type-card-icon-wrap video-theme">
                <VideoIcon size={32} />
              </div>
              <div className="type-card-content">
                <div className="type-card-title-row">
                  <h3 className="type-card-title">Change Section Videos</h3>
                  <span className="type-count-badge">
                    {slots.filter((m) => m.type === "video").length} Video Sections
                  </span>
                </div>
                <p className="type-card-desc">
                  Update brand showcase reels, Instagram cover-flow reels,
                  placement proof, and video reviews.
                </p>
                <div className="type-card-formats">
                  <span>MP4</span>
                  <span>WEBM</span>
                  <span>YouTube</span>
                  <span>Max 100MB</span>
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* STEP 2: The 5 Supported Pages Only */}
        <section className="step-section">
          <div className="step-label-row">
            <span className="step-badge">Step 2</span>
            <h2 className="step-heading">
              Select Page ({SUPPORTED_PAGES.length} Supported Pages)
            </h2>
          </div>

          <div className="pages-selector-grid">
            {SUPPORTED_PAGES.map((page, idx) => {
              const count = getPageSlotCount(page.id, mediaType);
              const isSelected = selectedPage === page.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  className={`page-pill-card ${isSelected ? "is-selected" : ""}`}
                  onClick={() => setSelectedPage(page.id)}
                >
                  <div className="page-pill-header">
                    <span className="page-num-badge">#{idx + 1}</span>
                    <span className="page-icon">{page.icon}</span>
                  </div>
                  <div className="page-info">
                    <span className="page-name">{page.label}</span>
                    <span className="page-desc-mini">{page.desc}</span>
                    <span className="page-meta">
                      {page.id === "reviews" && mediaType === "image"
                        ? "Video-only section (6 videos)"
                        : page.id === "about" && mediaType === "image"
                        ? "Video-only section (1 video)"
                        : (page.id === "placements" || page.id === "certificates" || page.id === "team") && mediaType === "video"
                        ? "Photo-only section (0 videos)"
                        : `${count} existing ${mediaType === "image" ? "photos" : "videos"}`}
                    </span>
                  </div>
                  {isSelected && <div className="selected-check">✓ Active</div>}
                </button>
              );
            })}
          </div>
        </section>

        {/* STEP 3: Existing Section Slots for Selected Page */}
        <section className="dashboard-section">
          <div className="dashboard-header-bar">
            <div className="dashboard-title-wrap">
              <div className="dashboard-tag">
                <span>{selectedPageObj.icon}</span>
                <span>{selectedPageObj.label}</span>
              </div>
              <h2 className="dashboard-heading">
                Existing {mediaType === "image" ? "Photo" : "Video"} Sections on {selectedPageObj.label}
              </h2>
              <p className="dashboard-subtext">
                Below are all the active photo/video slots for <strong>{selectedPageObj.label}</strong>. Click <strong>Change Photo</strong> on any card to upload a new asset to ImageKit for that exact section.
              </p>
            </div>

            <div className="dashboard-actions">
              <a
                href={selectedPageObj.path}
                target="_blank"
                rel="noopener noreferrer"
                className="view-live-page-btn"
                title={`Open live ${selectedPageObj.label} in new tab`}
              >
                <Eye size={15} />
                <span>View Live {selectedPageObj.label}</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="media-filter-bar">
            <input
              type="text"
              placeholder={`Filter section slots by name or description...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="media-search-input"
            />
            <div className="filter-stats">
              Available Sections: <strong>{activeSlots.length}</strong>
            </div>
          </div>

          {/* Section Sub-Filter Tabs */}
          {uniqueSections.length > 1 && (
            <div className="section-filter-tabs">
              <button
                type="button"
                className={`section-tab-pill ${sectionFilter === "all" ? "is-active" : ""}`}
                onClick={() => setSectionFilter("all")}
              >
                <Layers size={13} />
                <span>All Sections ({pageSlots.length})</span>
              </button>
              {uniqueSections.map((sec) => {
                const count = pageSlots.filter((s) => s.section === sec).length;
                const isActive = sectionFilter === sec;
                const isCelebration = sec === "celebration";
                return (
                  <button
                    key={sec}
                    type="button"
                    className={`section-tab-pill ${isActive ? "is-active" : ""} ${isCelebration ? "celebration-highlight" : ""}`}
                    onClick={() => setSectionFilter(sec)}
                  >
                    {isCelebration && <Sparkles size={13} className="text-yellow-400" />}
                    <span>{getSectionDisplayName(sec)}</span>
                    <span className="section-tab-count">{count}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Special Celebration Banner & Bulk Upload Button for Campus Memories */}
          
          {/* Branch Owners Video Testimonials Action Banner */}
          {selectedPage === "franchise" && mediaType === "video" && (
            <div className="celebration-bulk-bar certificate-action-bar">
              <div className="celebration-bulk-info">
                <VideoIcon size={22} className="text-[#f9e209]" />
                <div>
                  <strong>Branch Owners Video Testimonials Hub</strong>
                  <p>
                    Manage authentic video testimonials of your franchise branch directors. Upload high-definition videos directly to ImageKit CDN, or embed YouTube / Instagram links with custom branch quotes &amp; milestones.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="bulk-upload-btn add-cert-btn"
                onClick={handleOpenAddBranchVideoModal}
              >
                <Plus size={16} />
                <span>+ Add Branch Owner Video Testimonial</span>
              </button>
            </div>
          )}

          
          {/* Certificate Management Action Banner */}
          {selectedPage === "certificates" && mediaType === "image" && (
            <div className="celebration-bulk-bar certificate-action-bar">
              <div className="celebration-bulk-info">
                <Award size={22} className="text-yellow-400" />
                <div>
                  <strong>Authorized Certificates &amp; Accreditations Vault</strong>
                  <p>
                    Manage official certificate templates with ImageKit or add new verified certifications with custom partners, categories &amp; credentials to appear in the 3D Credential Vault.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="bulk-upload-btn add-cert-btn"
                onClick={handleOpenAddCertModal}
              >
                <Plus size={16} />
                <span>+ Add New Certificate</span>
              </button>
            </div>
          )}

          {selectedPage === "memories" && mediaType === "image" && (
            <div className="celebration-bulk-bar">
              <div className="celebration-bulk-info">
                <Sparkles size={20} className="text-yellow-400" />
                <div>
                  <strong>Celebration Infinite Spiral Section (28 Photo Cards)</strong>
                  <p>
                    Manage the yellow-background celebration section. Replace individual cards below or bulk upload photos in one click.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="bulk-upload-btn"
                onClick={handleOpenBulkModal}
              >
                <FolderUp size={16} />
                <span>Bulk Upload Celebration Photos</span>
              </button>
            </div>
          )}

          {/* Slots Grid */}
          {loading ? (
            <div className="media-loading-state">
              <RefreshCw size={24} className="animate-spin text-yellow-400" />
              <p>Loading sections from database & ImageKit...</p>
            </div>
          ) : activeSlots.length === 0 ? (
            selectedPage === "about" && mediaType === "image" ? (
              <div className="media-empty-state">
                <div className="empty-icon-wrap" style={{ background: "rgba(255, 211, 0, 0.12)", color: "#f9e209" }}>
                  <VideoIcon size={36} />
                </div>
                <h3 className="empty-title">
                  About Us Features Video Reel Only
                </h3>
                <p className="empty-desc" style={{ maxWidth: "560px", margin: "8px auto 0" }}>
                  The Executive Team Showcase photo is permanently bundled in the static assets folder and cannot be modified from the backend. Switch to Change Section Videos to manage the Brand Showcase Reel.
                </p>
                <button
                  type="button"
                  onClick={() => setMediaType("video")}
                  className="switch-to-videos-action-btn"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "#f9e209",
                    color: "#09090b",
                    fontWeight: 700,
                    fontSize: "14px",
                    padding: "11px 24px",
                    borderRadius: "999px",
                    marginTop: "20px",
                    cursor: "pointer",
                    border: "none",
                    boxShadow: "0 6px 20px rgba(255, 211, 0, 0.35)",
                    transition: "all 0.25s ease",
                  }}
                >
                  <VideoIcon size={16} />
                  <span>Switch to Change Section Videos (1 Brand Reel)</span>
                </button>
              </div>
            ) : selectedPage === "reviews" && mediaType === "image" ? (
              <div className="media-empty-state">
                <div className="empty-icon-wrap" style={{ background: "rgba(255, 211, 0, 0.12)", color: "#f9e209" }}>
                  <VideoIcon size={36} />
                </div>
                <h3 className="empty-title">
                  Student Reviews Features Video Testimonials Only
                </h3>
                <p className="empty-desc" style={{ maxWidth: "560px", margin: "8px auto 0" }}>
                  The Student Reviews page is exclusively video-based, showcasing 6 authentic student video reviews. There are no photo sections on this page.
                </p>
                <button
                  type="button"
                  onClick={() => setMediaType("video")}
                  className="switch-to-videos-action-btn"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "#f9e209",
                    color: "#09090b",
                    fontWeight: 700,
                    fontSize: "14px",
                    padding: "11px 24px",
                    borderRadius: "999px",
                    marginTop: "20px",
                    cursor: "pointer",
                    border: "none",
                    boxShadow: "0 6px 20px rgba(255, 211, 0, 0.35)",
                    transition: "all 0.25s ease",
                  }}
                >
                  <VideoIcon size={16} />
                  <span>Switch to Change Section Videos (6 Reviews)</span>
                </button>
              </div>
            ) : (selectedPage === "placements") && mediaType === "video" ? (
              <div className="media-empty-state">
                <div className="empty-icon-wrap" style={{ background: "rgba(255, 211, 0, 0.12)", color: "#f9e209" }}>
                  <ImageIcon size={36} />
                </div>
                <h3 className="empty-title">
                  {selectedPageObj.label} Features Photos Only
                </h3>
                <p className="empty-desc" style={{ maxWidth: "560px", margin: "8px auto 0" }}>
                  There are no video sections on {selectedPageObj.label}. Switch to Change Section Photos to manage its photo slots.
                </p>
                <button
                  type="button"
                  onClick={() => setMediaType("image")}
                  className="switch-to-videos-action-btn"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    background: "#f9e209",
                    color: "#09090b",
                    fontWeight: 700,
                    fontSize: "14px",
                    padding: "11px 24px",
                    borderRadius: "999px",
                    marginTop: "20px",
                    cursor: "pointer",
                    border: "none",
                    boxShadow: "0 6px 20px rgba(255, 211, 0, 0.35)",
                    transition: "all 0.25s ease",
                  }}
                >
                  <ImageIcon size={16} />
                  <span>Switch to Change Section Photos</span>
                </button>
              </div>
            ) : (
              <div className="media-empty-state">
                <div className="empty-icon-wrap">
                  <AlertCircle size={36} />
                </div>
                <h3 className="empty-title">
                  No {mediaType === "image" ? "photo" : "video"} sections found matching your query
                </h3>
                <p className="empty-desc">
                  Try clearing your search query to see all available sections for {selectedPageObj.label}.
                </p>
              </div>
            )
          ) : (
            <div className="slots-cards-grid">
              {activeSlots.map((slot) => {
                const isCopied = copiedKey === slot.slotKey;
                const isCustom = !slot.isDefault;

                return (
                  <div
                    key={slot.slotKey || slot._id}
                    className={`slot-card ${isCustom ? "is-custom-updated" : ""}`}
                  >
                    {/* Media Preview Box */}
                    <div className="slot-preview-wrapper">
                      {slot.type === "video" ? (
                        (() => {
                          const info = getVideoInfo(slot.url);
                          if (info.type === "instagram") {
                            return (
                              <div className="ig-embed-preview">
                                <iframe
                                  src={info.embedUrl}
                                  title={slot.title}
                                  className="slot-card-ig-iframe"
                                  scrolling="no"
                                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                                />
                                <div className="ig-play-pill">
                                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                                  </svg>
                                  <span>Instagram Reel ({info.id})</span>
                                </div>
                                <a
                                  href={info.directUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="ig-view-link"
                                  title="Open Reel in new tab"
                                >
                                  Open Reel ↗
                                </a>
                              </div>
                            );
                          }
                          if (info.type === "youtube") {
                            return (
                              <div className="yt-embed-preview">
                                <img
                                  src={resolveMediaUrl(slot.thumbnailUrl) || info.thumbnailUrl}
                                  alt={slot.title}
                                  className="slot-card-img"
                                />
                                <div className="yt-play-pill">YouTube Video ({info.id})</div>
                              </div>
                            );
                          }
                          return (
                            <video
                              src={resolveMediaUrl(slot.url)}
                              poster={slot.thumbnailUrl && !/\.(mp4|webm|mov)$/i.test(slot.thumbnailUrl) ? resolveMediaUrl(slot.thumbnailUrl) : undefined}
                              controls
                              playsInline
                              preload="metadata"
                              className="slot-card-video"
                            />
                          );
                        })()
                      ) : (
                        <img
                          src={resolveMediaUrl(slot.url)}
                          alt={slot.title}
                          loading="eager"
                          className="slot-card-img"
                          onError={(e) => {
                            if (slot.defaultUrl && e.currentTarget.src !== slot.defaultUrl) {
                              e.currentTarget.src = slot.defaultUrl;
                            } else {
                              e.currentTarget.src =
                                "https://via.placeholder.com/600x400/181A20/EAB308?text=Image+Unavailable";
                            }
                          }}
                        />
                      )}

                      {/* Section Name Tag */}
                      <div className="slot-section-badge">
                        Section: {slot.section}
                      </div>

                      {/* Status Badge */}
                      <div className={`slot-status-badge ${isCustom ? "status-custom" : "status-default"}`}>
                        {isCustom ? "★ ImageKit Custom" : "Original Asset"}
                      </div>
                    </div>

                    {/* Slot Info & Content */}
                    <div className="slot-card-body">
                      
                      {/* Branch Video Specific Badges */}
                      {(slot.section === "branch_testimonials" || slot.slotKey?.includes("branch_video")) && (
                        <div className="slot-cert-meta-row" style={{ marginTop: '4px', marginBottom: '8px' }}>
                          {slot.ownerName && (
                            <span className="slot-cert-partner-pill">
                              <UserCheck size={11} />
                              {slot.ownerName}
                            </span>
                          )}
                          {slot.branchName && (
                            <span className="slot-cert-category-pill" style={{ color: '#f9e209', borderColor: 'rgba(249, 226, 9, 0.35)' }}>
                              <MapPin size={11} style={{ display: 'inline', marginRight: '3px' }} />
                              {slot.branchName}
                            </span>
                          )}
                          {slot.badge && (
                            <span className="slot-cert-id-pill" style={{ color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.35)' }}>
                              {slot.badge}
                            </span>
                          )}
                        </div>
                      )}

                      
                      {/* Certificate Specific Badges */}
                      {slot.page === "certificates" && (
                        <div className="slot-cert-meta-row">
                          {slot.partner && (
                            <span className="slot-cert-partner-pill">
                              <Award size={11} />
                              {slot.partner}
                            </span>
                          )}
                          {slot.category && (
                            <span className="slot-cert-category-pill">{slot.category}</span>
                          )}
                          {slot.certId && (
                            <span className="slot-cert-id-pill">{slot.certId}</span>
                          )}
                        </div>
                      )}

                      <h4 className="slot-card-title">{slot.title}</h4>
                      <p className="slot-card-desc">{slot.description}</p>

                      <div className="slot-key-row">
                        <span className="slot-key-label">Slot:</span>
                        <code className="slot-key-code">{slot.slotKey}</code>
                      </div>

                      {/* Action buttons */}
                      <div className="slot-card-actions">
                        <button
                          type="button"
                          className="slot-replace-btn"
                          onClick={() => handleOpenReplace(slot)}
                        >
                          <UploadCloud size={15} />
                          <span>Change {slot.type === "image" ? "Photo" : "Video"}</span>
                        </button>

                        {slot.page === "certificates" && (
                          <button
                            type="button"
                            className="slot-edit-cert-btn"
                            onClick={() => handleOpenEditCertModal(slot)}
                            title="Edit Certificate details (Partner, Skills, Description, etc.)"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              padding: "8px 14px",
                              borderRadius: "8px",
                              fontSize: "0.8rem",
                              fontWeight: "600",
                              background: "rgba(246, 217, 107, 0.12)",
                              color: "#f9e209",
                              border: "1px solid rgba(246, 217, 107, 0.3)",
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                            }}
                          >
                            <Edit3 size={14} />
                            <span>Edit Details</span>
                          </button>
                        )}

                        {slot.page === "certificates" && (
                          <button
                            type="button"
                            className="slot-delete-btn"
                            onClick={() => handleDeleteCert(slot)}
                            title="Delete certificate from vault"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              padding: "8px 14px",
                              borderRadius: "8px",
                              fontSize: "0.8rem",
                              fontWeight: "600",
                              background: "rgba(239, 68, 68, 0.12)",
                              color: "#f87171",
                              border: "1px solid rgba(239, 68, 68, 0.3)",
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                            }}
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        )}

                        {isCustom && (
                          <button
                            type="button"
                            className="slot-reset-btn"
                            onClick={() => handleResetSlot(slot)}
                            title="Revert back to original default"
                          >
                            <RotateCcw size={14} />
                            <span>Reset</span>
                          </button>
                        )}

                        <button
                          type="button"
                          className="slot-copy-btn"
                          onClick={() => handleCopyLink(slot.slotKey, slot.url)}
                          title="Copy direct CDN / Media URL"
                        >
                          {isCopied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                        </button>

                        <a
                          href={slot.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="slot-open-btn"
                          title="Open original resolution in new tab"
                        >
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ==========================================================================
          MODAL: Replace Section Photo/Video via ImageKit
          ========================================================================== */}
      {activeSlot && (
        <div className="modal-backdrop" onClick={handleCloseReplace}>
          <div className="replace-modal-box" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-badge">
                  <span>ImageKit Uploader</span>
                  <span>•</span>
                  <span>{selectedPageObj.label}</span>
                </div>
                <h3 className="modal-title">
                  Change {activeSlot.type === "image" ? "Photo" : "Video"} for Section
                </h3>
                <p className="modal-subtitle">
                  Replacing: <strong>{activeSlot.title}</strong>
                </p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={handleCloseReplace}
                disabled={uploading}
              >
                <X size={18} />
              </button>
            </div>

            {/* Mode Toggle: File to ImageKit vs Direct Link */}
            <div className="modal-mode-tabs">
              <button
                type="button"
                className={`tab-btn ${replaceMode === "file" ? "is-active" : ""}`}
                onClick={() => setReplaceMode("file")}
              >
                <UploadCloud size={14} />
                <span>Upload to ImageKit CDN</span>
              </button>
              <button
                type="button"
                className={`tab-btn ${replaceMode === "url" ? "is-active" : ""}`}
                onClick={() => setReplaceMode("url")}
              >
                <Link2 size={14} />
                <span>Direct URL / Reel Link</span>
              </button>
            </div>

            {/* Error in modal */}
            {modalError && (
              <div className="modal-error-alert">
                <AlertCircle size={16} />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitReplacement} className="modal-form">
              {replaceMode === "file" ? (
                /* Drag & Drop File Zone */
                <div
                  className={`modal-dropzone ${isDragOver ? "is-dragover" : ""} ${
                    replacementFile ? "has-file" : ""
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={activeSlot.type === "image" ? "image/*" : "video/*"}
                    onChange={handleFileChange}
                    className="hidden-file-input"
                  />

                  {replacementFile ? (
                    <div className="modal-selected-file">
                      {activeSlot.type === "image" ? (
                        <img
                          src={filePreview}
                          alt="New preview"
                          className="modal-file-thumbnail"
                        />
                      ) : (
                        <video
                          src={filePreview}
                          controls
                          className="modal-file-thumbnail"
                        />
                      )}
                      <div className="modal-file-meta">
                        <span className="file-name">{replacementFile.name}</span>
                        <span className="file-size">
                          {(replacementFile.size / (1024 * 1024)).toFixed(2)} MB
                        </span>
                        <span className="change-hint">Click or drop to choose different file</span>
                      </div>
                    </div>
                  ) : (
                    <div className="modal-drop-placeholder">
                      <div className="drop-icon-wrap">
                        {activeSlot.type === "image" ? (
                          <ImageIcon size={30} className="text-yellow-400" />
                        ) : (
                          <VideoIcon size={30} className="text-yellow-400" />
                        )}
                      </div>
                      <h4 className="drop-title">
                        Drag & Drop new {activeSlot.type === "image" ? "photo" : "video"}
                      </h4>
                      <p className="drop-desc">
                        Or click to browse from your device (Auto uploads to ImageKit)
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* Direct URL Input */
                <div className="modal-url-input-wrap">
                  <label className="url-label">
                    Direct {activeSlot.type === "image" ? "Image" : "Video"} Link:
                  </label>
                  <input
                    type="url"
                    required
                    placeholder={
                      activeSlot.type === "image"
                        ? "https://ik.imagekit.io/.../image.jpg"
                        : "Paste Instagram Reel (https://www.instagram.com/reel/...) or YouTube link"
                    }
                    value={replacementUrl}
                    onChange={(e) => setReplacementUrl(e.target.value)}
                    className="modal-text-input"
                  />
                  {activeSlot.type === "video" && replacementUrl.trim() && (() => {
                    const parsed = getVideoInfo(replacementUrl.trim());
                    if (parsed.type === "instagram") {
                      return (
                        <div className="url-preview-pill ig-pill">
                          <CheckCircle2 size={14} className="text-pink-400" />
                          <span>Valid Instagram Reel detected: <strong>{parsed.id}</strong></span>
                        </div>
                      );
                    }
                    if (parsed.type === "youtube") {
                      return (
                        <div className="url-preview-pill yt-pill">
                          <CheckCircle2 size={14} className="text-red-400" />
                          <span>Valid YouTube Video detected: <strong>{parsed.id}</strong></span>
                        </div>
                      );
                    }
                    if (replacementUrl.trim().startsWith("http")) {
                      return (
                        <div className="url-preview-pill direct-pill">
                          <CheckCircle2 size={14} className="text-emerald-400" />
                          <span>Direct video stream URL</span>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              )}

              {/* Upload Progress */}
              {uploading && (
                <div className="modal-progress-wrap">
                  <div className="progress-text">
                    <span>Uploading to ImageKit CDN...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Modal Actions */}
              <div className="modal-actions-row">
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={handleCloseReplace}
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    uploading ||
                    (replaceMode === "file" && !replacementFile) ||
                    (replaceMode === "url" && !replacementUrl)
                  }
                  className="modal-submit-btn"
                >
                  {uploading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Saving ({uploadProgress}%)...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud size={16} />
                      <span>Save & Update Section Photo</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================================================
          MODAL: Bulk Upload Celebration Photos
          ========================================================================== */}
      {bulkModalOpen && (
        <div className="modal-backdrop" onClick={handleCloseBulkModal}>
          <div className="replace-modal-box bulk-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-badge">
                  <Sparkles size={12} className="text-yellow-400" />
                  <span>Celebration Section • Batch Uploader</span>
                </div>
                <h3 className="modal-title">Bulk Upload Celebration Photos</h3>
                <p className="modal-subtitle">
                  Upload multiple photos at once. They will be uploaded to ImageKit CDN and automatically assigned to Celebration slots #1, #2, #3... in sequence.
                </p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={handleCloseBulkModal}
                disabled={bulkUploading}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleExecuteBulkUpload} className="modal-body-form">
              {bulkError && (
                <div className="modal-error-alert">
                  <AlertCircle size={16} />
                  <span>{bulkError}</span>
                </div>
              )}

              <input
                ref={bulkFileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleBulkFilesChange}
                style={{ display: "none" }}
              />

              <div
                className="dropzone-area"
                onClick={() => bulkFileInputRef.current?.click()}
                style={{ cursor: "pointer", textAlign: "center", padding: "28px 20px" }}
              >
                <FolderUp size={36} className="text-yellow-400" style={{ margin: "0 auto 12px" }} />
                <p style={{ fontWeight: 700, fontSize: "1rem", color: "#ffffff", marginBottom: "6px" }}>
                  Click to select multiple celebration photos (Up to 28)
                </p>
                <p style={{ fontSize: "0.82rem", color: "#94a3b8" }}>
                  Supports PNG, JPG, JPEG, WEBP.
                </p>
                <span
                  style={{
                    display: "inline-block",
                    marginTop: "12px",
                    padding: "6px 16px",
                    background: "#1f2537",
                    borderRadius: "999px",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    color: "#f9e209",
                    border: "1px solid rgba(255, 211, 0, 0.3)",
                  }}
                >
                  {bulkFiles.length > 0 ? `${bulkFiles.length} photos selected` : "Browse Photos"}
                </span>
              </div>

              {/* Selected Files Preview List */}
              {bulkFiles.length > 0 && (
                <div className="bulk-selected-preview-list">
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "#cbd5e1", marginBottom: "8px" }}>
                    <span>Selected ({bulkFiles.length} files):</span>
                    <span style={{ color: "#f9e209" }}>Will replace slots 1 to {bulkFiles.length}</span>
                  </div>
                  <div className="bulk-file-pill-grid">
                    {bulkFiles.map((file, idx) => (
                      <div key={idx} className="bulk-file-pill">
                        <span className="bulk-slot-index">Slot #{idx + 1}</span>
                        <span className="bulk-file-name" title={file.name}>{file.name}</span>
                        <span className="bulk-file-size">({(file.size / 1024).toFixed(0)} KB)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload Progress */}
              {bulkUploading && (
                <div className="modal-progress-wrap" style={{ marginTop: "16px" }}>
                  <div className="progress-text">
                    <span>Uploading {bulkFiles.length} photos to ImageKit CDN...</span>
                    <span>{bulkProgress}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${bulkProgress}%` }} />
                  </div>
                </div>
              )}

              <div className="modal-actions-row" style={{ marginTop: "20px" }}>
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={handleCloseBulkModal}
                  disabled={bulkUploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bulkUploading || bulkFiles.length === 0}
                  className="modal-submit-btn"
                >
                  {bulkUploading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Uploading ({bulkProgress}%)...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud size={16} />
                      <span>Upload {bulkFiles.length > 0 ? `${bulkFiles.length} Photos` : "Photos"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* ==========================================================================
          MODAL: Add New Verified Certificate (ImageKit Direct)
          ========================================================================== */}
      {addCertModalOpen && (
        <div className="modal-backdrop" onClick={handleCloseAddCertModal}>
          <div className="cert-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-badge">
                  <Award size={14} className="text-yellow-400" />
                  <span>Credential Vault • Add Certificate</span>
                </div>
                <h3 className="modal-title">Add New Verified Certificate</h3>
                <p className="modal-subtitle">
                  Upload official partner certificate credentials directly to ImageKit CDN and publish to the live 3D Credential Vault.
                </p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={handleCloseAddCertModal}
                disabled={certUploading}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitAddCert} className="cert-modal-form">
              {certModalError && (
                <div className="modal-error-alert">
                  <AlertCircle size={16} />
                  <span>{certModalError}</span>
                </div>
              )}

              <div className="cert-form-grid">
                <div className="cert-form-group">
                  <label className="cert-form-label">Certificate Title *</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    placeholder="e.g. AWS Certified Solutions Architect"
                    value={certFormData.title}
                    onChange={(e) =>
                      setCertFormData((prev) => ({ ...prev, title: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="cert-form-group">
                  <label className="cert-form-label">Partner / Organization *</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    placeholder="e.g. AWS, Microsoft, Google, Adobe"
                    value={certFormData.partner}
                    onChange={(e) =>
                      setCertFormData((prev) => ({ ...prev, partner: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="cert-form-group">
                  <label className="cert-form-label">Category *</label>
                  <select
                    className="cert-form-select"
                    value={certFormData.category}
                    onChange={(e) =>
                      setCertFormData((prev) => ({ ...prev, category: e.target.value }))
                    }
                  >
                    <option value="Global Tech">Global Tech</option>
                    <option value="Creative & CAD">Creative & CAD</option>
                    <option value="Industry & Hiring">Industry & Hiring</option>
                    <option value="custom">+ Custom Category</option>
                  </select>
                </div>

                {certFormData.category === "custom" && (
                  <div className="cert-form-group">
                    <label className="cert-form-label">Custom Category Name *</label>
                    <input
                      type="text"
                      className="cert-form-input"
                      placeholder="e.g. AI & Data Science"
                      value={certFormData.customCategory}
                      onChange={(e) =>
                        setCertFormData((prev) => ({
                          ...prev,
                          customCategory: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                )}

                <div className="cert-form-group">
                  <label className="cert-form-label">Credential / Cert ID</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    placeholder="e.g. AWS-SAA-29184"
                    value={certFormData.certId}
                    onChange={(e) =>
                      setCertFormData((prev) => ({ ...prev, certId: e.target.value }))
                    }
                  />
                </div>

                <div className="cert-form-group">
                  <label className="cert-form-label">Accreditation / Issuer</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    placeholder="e.g. Amazon Web Services Inc."
                    value={certFormData.issuer}
                    onChange={(e) =>
                      setCertFormData((prev) => ({ ...prev, issuer: e.target.value }))
                    }
                  />
                </div>

                <div className="cert-form-group">
                  <label className="cert-form-label">Skills Covered</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    placeholder="e.g. Cloud Architecture, S3, EC2, VPC, Lambda"
                    value={certFormData.skills}
                    onChange={(e) =>
                      setCertFormData((prev) => ({ ...prev, skills: e.target.value }))
                    }
                  />
                </div>

                <div className="cert-form-group full-width">
                  <label className="cert-form-label">Industry Impact / Recognition</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    placeholder="e.g. Globally recognized qualification for Cloud & DevOps engineers"
                    value={certFormData.impact}
                    onChange={(e) =>
                      setCertFormData((prev) => ({ ...prev, impact: e.target.value }))
                    }
                  />
                </div>

                <div className="cert-form-group full-width">
                  <label className="cert-form-label">Description / Summary</label>
                  <textarea
                    rows={3}
                    className="cert-form-textarea"
                    placeholder="Brief description of the certification, syllabus, and examination requirements..."
                    value={certFormData.description}
                    onChange={(e) =>
                      setCertFormData((prev) => ({ ...prev, description: e.target.value }))
                    }
                  />
                </div>
              </div>

              {/* Certificate Image Upload Section */}
              <div className="cert-image-section">
                <label className="cert-form-label" style={{ marginBottom: '10px', display: 'block' }}>
                  Certificate Image (Upload File to ImageKit or Image URL) *
                </label>

                <input
                  ref={certFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setCertFile(file);
                      setCertFormData((prev) => ({ ...prev, url: '' }));
                    }
                  }}
                  style={{ display: 'none' }}
                />

                {certFilePreview ? (
                  <div className="cert-preview-wrap">
                    <img
                      src={certFilePreview}
                      alt="Certificate Preview"
                      className="cert-preview-img"
                    />
                    <div className="cert-preview-info">
                      <span>{certFile?.name}</span>
                      <span>({(certFile?.size / 1024).toFixed(0)} KB)</span>
                      <button
                        type="button"
                        onClick={() => {
                          setCertFile(null);
                          setCertFilePreview(null);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          marginLeft: '8px',
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="cert-dropzone"
                    onClick={() => certFileInputRef.current?.click()}
                  >
                    <div className="cert-dropzone-inner">
                      <UploadCloud size={30} className="text-yellow-400" />
                      <p className="cert-dropzone-title">Click to upload certificate image</p>
                      <p className="cert-dropzone-hint">PNG, JPG, WEBP recommended (Max 25MB)</p>
                    </div>
                  </div>
                )}

                <div style={{ marginTop: '12px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>— OR ENTER DIRECT IMAGE URL —</span>
                </div>

                <div style={{ marginTop: '8px' }}>
                  <input
                    type="url"
                    className="cert-form-input"
                    placeholder="https://ik.imagekit.io/... or https://..."
                    value={certFormData.url}
                    onChange={(e) => {
                      setCertFormData((prev) => ({ ...prev, url: e.target.value }));
                      if (e.target.value) {
                        setCertFile(null);
                        setCertFilePreview(null);
                      }
                    }}
                  />
                </div>
              </div>

              {/* Progress */}
              {certUploading && (
                <div className="modal-progress-wrap" style={{ marginTop: '16px' }}>
                  <div className="progress-text">
                    <span>Uploading certificate to ImageKit CDN...</span>
                    <span>{certUploadProgress}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${certUploadProgress}%` }} />
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="modal-actions-row" style={{ marginTop: '20px' }}>
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={handleCloseAddCertModal}
                  disabled={certUploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={certUploading || (!certFile && !certFormData.url.trim())}
                  className="modal-submit-btn"
                >
                  {certUploading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Publishing ({certUploadProgress}%)...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} />
                      <span>Publish Certificate to Vault</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================================================
          MODAL: Edit Certificate Details & Credentials
          ========================================================================== */}
      {editCertModalOpen && editCertSlot && (
        <div className="modal-backdrop" onClick={handleCloseEditCertModal}>
          <div className="cert-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-left">
                <div className="modal-badge">
                  <Edit3 size={14} className="text-yellow-400" />
                  <span>Credential Vault • Edit Certificate</span>
                </div>
                <h3 className="modal-title">Edit Certificate: {editCertSlot.title}</h3>
                <p className="modal-subtitle">
                  Update certificate information, skills covered, category, or replace the certificate image via ImageKit CDN.
                </p>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={handleCloseEditCertModal}
                disabled={editCertUploading}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitEditCert} className="cert-modal-form">
              {editCertModalError && (
                <div className="modal-error-alert">
                  <AlertCircle size={16} />
                  <span>{editCertModalError}</span>
                </div>
              )}

              <div className="cert-form-grid">
                <div className="cert-form-group">
                  <label className="cert-form-label">Certificate Title *</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    value={editCertFormData.title}
                    onChange={(e) =>
                      setEditCertFormData((prev) => ({ ...prev, title: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="cert-form-group">
                  <label className="cert-form-label">Partner / Organization *</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    value={editCertFormData.partner}
                    onChange={(e) =>
                      setEditCertFormData((prev) => ({ ...prev, partner: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="cert-form-group">
                  <label className="cert-form-label">Category *</label>
                  <select
                    className="cert-form-select"
                    value={editCertFormData.category}
                    onChange={(e) =>
                      setEditCertFormData((prev) => ({ ...prev, category: e.target.value }))
                    }
                  >
                    <option value="Global Tech">Global Tech</option>
                    <option value="Creative & CAD">Creative & CAD</option>
                    <option value="Industry & Hiring">Industry & Hiring</option>
                    <option value="custom">+ Custom Category</option>
                  </select>
                </div>

                {editCertFormData.category === "custom" && (
                  <div className="cert-form-group">
                    <label className="cert-form-label">Custom Category Name *</label>
                    <input
                      type="text"
                      className="cert-form-input"
                      value={editCertFormData.customCategory}
                      onChange={(e) =>
                        setEditCertFormData((prev) => ({
                          ...prev,
                          customCategory: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                )}

                <div className="cert-form-group">
                  <label className="cert-form-label">Credential / Cert ID</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    value={editCertFormData.certId}
                    onChange={(e) =>
                      setEditCertFormData((prev) => ({ ...prev, certId: e.target.value }))
                    }
                  />
                </div>

                <div className="cert-form-group">
                  <label className="cert-form-label">Accreditation / Issuer</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    value={editCertFormData.issuer}
                    onChange={(e) =>
                      setEditCertFormData((prev) => ({ ...prev, issuer: e.target.value }))
                    }
                  />
                </div>

                <div className="cert-form-group">
                  <label className="cert-form-label">Skills Covered</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    value={editCertFormData.skills}
                    onChange={(e) =>
                      setEditCertFormData((prev) => ({ ...prev, skills: e.target.value }))
                    }
                  />
                </div>

                <div className="cert-form-group full-width">
                  <label className="cert-form-label">Industry Impact / Recognition</label>
                  <input
                    type="text"
                    className="cert-form-input"
                    value={editCertFormData.impact}
                    onChange={(e) =>
                      setEditCertFormData((prev) => ({ ...prev, impact: e.target.value }))
                    }
                  />
                </div>

                <div className="cert-form-group full-width">
                  <label className="cert-form-label">Description / Summary</label>
                  <textarea
                    rows={3}
                    className="cert-form-textarea"
                    value={editCertFormData.description}
                    onChange={(e) =>
                      setEditCertFormData((prev) => ({ ...prev, description: e.target.value }))
                    }
                  />
                </div>
              </div>

              {/* Certificate Image Replacement Section */}
              <div className="cert-image-section">
                <label className="cert-form-label" style={{ marginBottom: '10px', display: 'block' }}>
                  Certificate Image (Leave blank to keep existing image)
                </label>

                {editCertFilePreview ? (
                  <div className="cert-preview-wrap">
                    <img
                      src={editCertFilePreview}
                      alt="New Preview"
                      className="cert-preview-img"
                    />
                    <div className="cert-preview-info">
                      <span>New File: {editCertFile?.name}</span>
                      <span>({(editCertFile?.size / 1024).toFixed(0)} KB)</span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditCertFile(null);
                          setEditCertFilePreview(null);
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.78rem',
                          marginLeft: '8px',
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    {editCertSlot.url && (
                      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>
                          Current Image:
                        </span>
                        <img
                          src={resolveMediaUrl(editCertSlot.url)}
                          alt={editCertSlot.title}
                          className="cert-existing-thumb"
                        />
                      </div>
                    )}
                    <div
                      className="cert-dropzone"
                      onClick={() => editCertFileInputRef.current?.click()}
                    >
                      <div className="cert-dropzone-inner">
                        <UploadCloud size={26} className="text-yellow-400" />
                        <p className="cert-dropzone-title">Click to replace image file</p>
                        <p className="cert-dropzone-hint">Uploads new image directly to ImageKit CDN</p>
                      </div>
                    </div>
                  </div>
                )}

                <input
                  ref={editCertFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setEditCertFile(file);
                    }
                  }}
                  style={{ display: 'none' }}
                />
              </div>

              {/* Progress */}
              {editCertUploading && (
                <div className="modal-progress-wrap" style={{ marginTop: '16px' }}>
                  <div className="progress-text">
                    <span>Updating certificate on ImageKit CDN...</span>
                    <span>{editCertUploadProgress}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${editCertUploadProgress}%` }} />
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="modal-actions-row" style={{ marginTop: '20px' }}>
                <button
                  type="button"
                  className="modal-cancel-btn"
                  onClick={handleCloseEditCertModal}
                  disabled={editCertUploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editCertUploading}
                  className="modal-submit-btn"
                >
                  {editCertUploading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Saving ({editCertUploadProgress}%)...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
