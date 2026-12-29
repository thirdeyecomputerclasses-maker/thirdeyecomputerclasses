const submissionStore = require("../storage/submissionStore");
const { uploadBufferToImageKit } = require("../config/imagekit");
const {
  sendLeadToTecc,
  processPendingTeccLeads,
  isEnquiryEligibleForTecc,
} = require("../services/teccPulseService");

exports.createSubmission = async (req, res) => {
  try {
    const body = req.body || {};
    const data = { ...body };

    if (req.file) {
      try {
        const resumeUrl = await uploadBufferToImageKit(
          req.file.buffer,
          req.file.originalname,
          "/third_eye_resumes"
        );
        data.resumeUrl = resumeUrl;
        data.resumeFileName = req.file.originalname;
      } catch (ikError) {
        data.resumeFileName = req.file.originalname;
      }
    }

    const applicantName = (data.name || data.fullName || "").trim();
    if (!applicantName) {
      return res.status(400).json({
        success: false,
        message: "Your name is required to submit this form.",
      });
    }

    const phone = (data.phone || "").trim();
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Your contact phone number is required.",
      });
    }

    data.name = applicantName;
    data.phone = phone;

    const created = await submissionStore.create(data);

    // Non-blocking immediate sync to TECC Pulse CRM (with MongoDB retry tracking on failure)
    if (isEnquiryEligibleForTecc(created)) {
      void sendLeadToTecc(created).catch((err) => {
        console.warn("[TECC Pulse] Initial dispatch error:", err.message);
      });
    }

    res.status(201).json({
      success: true,
      message: "Form inquiry successfully uploaded to database.",
      data: created,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to submit form inquiry.",
    });
  }
};

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No resume file provided" });
    }
    const url = await uploadBufferToImageKit(
      req.file.buffer,
      req.file.originalname,
      "/third_eye_resumes"
    );
    res.status(200).json({
      success: true,
      url,
      fileName: req.file.originalname,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to upload resume to ImageKit.",
    });
  }
};

exports.getSubmissions = async (req, res) => {
  try {
    const submissions = await submissionStore.getAll(req.query);
    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to retrieve form submissions.",
    });
  }
};

exports.getSubmissionStats = async (req, res) => {
  try {
    const stats = await submissionStore.getStats();
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve submission statistics.",
    });
  }
};

exports.updateSubmissionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    const updated = await submissionStore.updateStatus(id, status, adminNotes);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Submission status updated successfully.",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to update submission status.",
    });
  }
};

exports.deleteSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await submissionStore.delete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Submission not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Submission removed from MongoDB.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to delete submission.",
    });
  }
};

exports.retryTeccSync = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await sendLeadToTecc(id);
    const updated = await submissionStore.getById(id);
    res.status(200).json({
      success: true,
      result,
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to retry TECC Pulse sync.",
    });
  }
};

exports.syncAllPendingTecc = async (req, res) => {
  try {
    const summary = await processPendingTeccLeads({ forceAll: true });
    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Failed to sync pending TECC Pulse leads.",
    });
  }
};
