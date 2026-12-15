const mongoose = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/user");

const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;
const MAX_ATTACHMENTS_PER_TASK = 5;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/plain",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const EXT_TO_MIME = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".txt": "text/plain",
  ".csv": "text/csv",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const resolveMimeType = (mimeType, originalName) => {
  if (mimeType && ALLOWED_MIME_TYPES.has(mimeType)) return mimeType;
  const lower = String(originalName || "").toLowerCase();
  const dotIdx = lower.lastIndexOf(".");
  if (dotIdx !== -1) {
    const ext = lower.slice(dotIdx);
    if (EXT_TO_MIME[ext]) return EXT_TO_MIME[ext];
  }
  return mimeType || "";
};

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const isValidHttpUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const sanitizeFilename = (name) => {
  const base = String(name || "attachment").replace(/[/\\?%*:|"<>]/g, "_").trim();
  return (base || "attachment").slice(0, 120);
};

const normalizeProgressAndStatus = ({ status, progress, currentStatus = "todo", currentProgress = 0 }) => {
  let nextStatus = status ?? currentStatus;
  let nextProgress = progress !== undefined ? Number(progress) : currentProgress;

  if (Number.isNaN(nextProgress) || nextProgress < 0 || nextProgress > 100) {
    return { error: "Progress must be a number between 0 and 100" };
  }

  nextProgress = Math.round(nextProgress);

  if (status !== undefined && progress === undefined) {
    if (status === "completed") nextProgress = 100;
    else if (status === "todo") nextProgress = 0;
    else if (status === "in-progress" && (currentProgress === 0 || currentProgress === 100)) {
      nextProgress = 50;
    }
  } else if (progress !== undefined && status === undefined) {
    if (nextProgress === 100) nextStatus = "completed";
    else if (nextProgress === 0) nextStatus = "todo";
    else nextStatus = "in-progress";
  }

  return { status: nextStatus, progress: nextProgress };
};

const withUserPopulate = (query) => {
  const safeQuery = query.select("-attachments.data");
  if (mongoose.models.User) {
    return safeQuery
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");
  }
  return safeQuery;
};

exports.createTask = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can create tasks",
      });
    }

    const {
      title,
      description,
      projectUrl,
      status,
      priority,
      progress,
      assignedTo,
      dueDate,
    } = req.body;
    const trimmedTitle = typeof title === "string" ? title.trim() : "";
    const trimmedDesc = typeof description === "string" ? description.trim() : "";
    const trimmedUrl = typeof projectUrl === "string" ? projectUrl.trim() : "";

    if (!trimmedTitle || trimmedTitle.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Task title must be at least 3 characters",
      });
    }

    if (!trimmedDesc || trimmedDesc.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Task description must be at least 5 characters",
      });
    }

    if (!isValidHttpUrl(trimmedUrl)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid project URL starting with http:// or https://",
      });
    }

    if (!assignedTo || !isValidId(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid employee to assign this task",
      });
    }

    const assigneeExists = await User.exists({ _id: assignedTo, role: "employee" });
    if (!assigneeExists) {
      return res.status(400).json({
        success: false,
        message: "Selected assignee must be a registered employee",
      });
    }

    if (!dueDate) {
      return res.status(400).json({
        success: false,
        message: "Task deadline is required",
      });
    }

    const parsedDue = new Date(dueDate);
    if (Number.isNaN(parsedDue.getTime()) || parsedDue.getTime() <= Date.now()) {
      return res.status(400).json({
        success: false,
        message: "Task deadline must be a valid future date and time",
      });
    }

    const normalized = normalizeProgressAndStatus({ status, progress });
    if (normalized.error) {
      return res.status(400).json({ success: false, message: normalized.error });
    }

    const task = await Task.create({
      title: trimmedTitle,
      description: trimmedDesc,
      projectUrl: trimmedUrl,
      status: normalized.status,
      progress: normalized.progress,
      priority,
      assignedTo,
      createdBy: req.user.id,
      dueDate: parsedDue,
    });

    const populatedTask = await withUserPopulate(Task.findById(task._id));

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: { task: populatedTask },
    });
    } catch (error) {
    console.error("Error creating task:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create task. Please try again later.",
    });
  }
};

exports.getAllTasks = async (req, res) => {
  try {
    const { status, priority, assignedTo, search } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (req.user?.role === "employee") {
      filter.assignedTo = req.user.id;
    } else if (assignedTo) {
      if (!isValidId(assignedTo)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignedTo user ID",
        });
      }
      filter.assignedTo = assignedTo;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const tasks = await withUserPopulate(Task.find(filter)).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: { count: tasks.length, tasks },
    });
    } catch (error) {
    console.error("Error fetching tasks:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch tasks. Please try again later.",
    });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const task = await withUserPopulate(Task.findById(id));
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    if (
      req.user?.role === "employee" &&
      task.assignedTo?._id?.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied for this task",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task fetched successfully",
      data: { task },
    });
    } catch (error) {
    console.error("Error fetching task:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch task. Please try again later.",
    });
  }
};

exports.updateTask = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can update task details",
      });
    }

    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const existingTask = await Task.findById(id).select("status progress dueDate");
    if (!existingTask) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    const allowedUpdates = {};
    const fields = ["title", "description", "projectUrl", "priority", "dueDate"];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        allowedUpdates[field] = req.body[field];
      }
    }

    if (allowedUpdates.title !== undefined) {
      const trimmedTitle = String(allowedUpdates.title).trim();
      if (trimmedTitle.length < 3) {
        return res.status(400).json({
          success: false,
          message: "Task title must be at least 3 characters",
        });
      }
      allowedUpdates.title = trimmedTitle;
    }

    if (allowedUpdates.description !== undefined) {
      const trimmedDesc = String(allowedUpdates.description).trim();
      if (trimmedDesc.length < 5) {
        return res.status(400).json({
          success: false,
          message: "Task description must be at least 5 characters",
        });
      }
      allowedUpdates.description = trimmedDesc;
    }

    if (allowedUpdates.projectUrl !== undefined) {
      const trimmedUrl = String(allowedUpdates.projectUrl).trim();
      if (!isValidHttpUrl(trimmedUrl)) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid project URL starting with http:// or https://",
        });
      }
      allowedUpdates.projectUrl = trimmedUrl;
    }

    if (allowedUpdates.dueDate !== undefined) {
      const parsedDue = new Date(allowedUpdates.dueDate);
      if (Number.isNaN(parsedDue.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Invalid deadline date and time",
        });
      }
      const prevDueMs = existingTask.dueDate ? new Date(existingTask.dueDate).getTime() : null;
      const changed = prevDueMs === null || Math.abs(parsedDue.getTime() - prevDueMs) > 1000;
      if (changed && parsedDue.getTime() <= Date.now()) {
        return res.status(400).json({
          success: false,
          message: "Updated deadline must be a future date and time",
        });
      }
      if (changed) {
        allowedUpdates.reminderSentAt = null;
      }
      allowedUpdates.dueDate = parsedDue;
    }

    const task = await withUserPopulate(
      Task.findByIdAndUpdate(id, allowedUpdates, {
        new: true,
        runValidators: true,
      })
    );

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: { task },
    });
    } catch (error) {
    console.error("Error updating task:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update task. Please try again later.",
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can delete tasks",
      });
    }

    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const task = await Task.findByIdAndDelete(id);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
    } catch (error) {
    console.error("Error deleting task:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete task. Please try again later.",
    });
  }
};


exports.assignTask = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can assign tasks",
      });
    }

    const { id } = req.params;
    const { assignedTo } = req.body;

    if (!isValidId(id) || !isValidId(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID or user ID",
      });
    }

    const existingTask = await Task.findById(id).select("assignedTo");

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (existingTask.assignedTo) {
      return res.status(403).json({
        success: false,
        message: "Task is already assigned and cannot be reassigned",
      });
    }

    const employee = await User.findOne({
      _id: assignedTo,
      role: "employee",
    }).select("_id");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const task = await withUserPopulate(
      Task.findByIdAndUpdate(
        id,
        { assignedTo: employee._id },
        { new: true, runValidators: true }
      )
    );

    return res.status(200).json({
      success: true,
      message: "Task assigned successfully",
      data: { task },
    });
  } catch (error) {
    console.error("Error assigning task:", error);

    return res.status(500).json({
      success: false,
      message: "Error assigning task",
    });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, progress } = req.body;
    const allowedStatuses = ["todo", "in-progress", "completed"];

    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${allowedStatuses.join(", ")}`,
      });
    }

    if (status === undefined && progress === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide status or progress to update",
      });
    }

    const existingTask = await Task.findById(id).select("-attachments.data");
    if (!existingTask) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    if (req.user?.role !== "employee") {
      return res.status(403).json({
        success: false,
        message: "Only the assigned employee can update task status or progress",
      });
    }

    if (existingTask.assignedTo?.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Employees can only update progress of their own assigned tasks",
      });
    }

    const normalized = normalizeProgressAndStatus({
      status,
      progress,
      currentStatus: existingTask.status,
      currentProgress: existingTask.progress ?? 0,
    });
    if (normalized.error) {
      return res.status(400).json({ success: false, message: normalized.error });
    }

    existingTask.status = normalized.status;
    existingTask.progress = normalized.progress;
    await existingTask.save();

    res.status(200).json({
      success: true,
      message: "Task progress updated successfully",
      data: { task: existingTask },
    });
    } catch (error) {
    console.error("Error updating task status:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update task status. Please try again later.",
    });
  }
};

exports.addAttachment = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can attach files to tasks",
      });
    }

    const { id } = req.params;
    const { originalName, mimeType, contentBase64 } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    if (!originalName || !mimeType || !contentBase64) {
      return res.status(400).json({
        success: false,
        message: "Attachment file name, type, and content are required",
      });
    }

    const resolvedMime = resolveMimeType(mimeType, originalName);
    if (!ALLOWED_MIME_TYPES.has(resolvedMime)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, TXT, CSV, DOC/DOCX, XLS/XLSX",
      });
    }

    const base64Body = String(contentBase64).includes(",")
      ? String(contentBase64).split(",")[1]
      : String(contentBase64);
    const buffer = Buffer.from(base64Body, "base64");

    if (!buffer.length || buffer.length > MAX_ATTACHMENT_BYTES) {
      return res.status(400).json({
        success: false,
        message: "Attachment must be between 1 byte and 2 MB",
      });
    }

    const task = await Task.findById(id).select("-attachments.data");
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    if (task.attachments.length >= MAX_ATTACHMENTS_PER_TASK) {
      return res.status(400).json({
        success: false,
        message: `Maximum ${MAX_ATTACHMENTS_PER_TASK} attachments allowed per task`,
      });
    }

    task.attachments.push({
      originalName: sanitizeFilename(originalName),
      mimeType: resolvedMime,
      size: buffer.length,
      data: buffer,
      uploadedBy: req.user.id,
    });

    await task.save();

    const updatedTask = await withUserPopulate(Task.findById(task._id));
    return res.status(201).json({
      success: true,
      message: "Attachment uploaded successfully",
      data: { task: updatedTask },
    });
    } catch (error) {
    console.error("Error uploading attachment:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload attachment. Please try again later.",
    });
  }
};

exports.downloadAttachment = async (req, res) => {
  try {
    const { id, attachmentId } = req.params;
    if (!isValidId(id) || !isValidId(attachmentId)) {
      return res.status(400).json({ success: false, message: "Invalid task or attachment ID" });
    }

    // Native driver query: ignores schema-level select rules
    const task = await Task.collection.findOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { projection: { assignedTo: 1, attachments: 1 } }
    );
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    if (
      req.user?.role === "employee" &&
      task.assignedTo?.toString() !== req.user.id
    ) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const attachment = (task.attachments || []).find(
      (item) => item._id.toString() === attachmentId
    );
    if (!attachment || !attachment.data) {
      return res.status(404).json({ success: false, message: "Attachment not found" });
    }

    const raw = attachment.data;
    const fileBuffer = Buffer.isBuffer(raw)
      ? raw
      : Buffer.from(raw.buffer).subarray(0, attachment.size);

    const safeName = sanitizeFilename(attachment.originalName);
    const asciiFallback = safeName.replace(/[^\x20-\x7E]/g, "_") || "attachment";

    res.setHeader("Content-Type", attachment.mimeType || "application/octet-stream");
    res.setHeader("Content-Length", fileBuffer.length);
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(safeName)}`
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(200).send(fileBuffer);
    } catch (error) {
    console.error("Error downloading attachment:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to download attachment. Please try again later.",
    });
  }
};

exports.deleteAttachment = async (req, res) => {
  try {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admins can remove task attachments",
      });
    }

    const { id, attachmentId } = req.params;
    if (!isValidId(id) || !isValidId(attachmentId)) {
      return res.status(400).json({ success: false, message: "Invalid task or attachment ID" });
    }

    const task = await Task.findById(id).select("-attachments.data");
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    const attachment = task.attachments.id(attachmentId);
    if (!attachment) {
      return res.status(404).json({ success: false, message: "Attachment not found" });
    }

    attachment.deleteOne();
    await task.save();

    const updatedTask = await withUserPopulate(Task.findById(task._id));
    return res.status(200).json({
      success: true,
      message: "Attachment deleted successfully",
      data: { task: updatedTask },
    });
    } catch (error) {
    console.error("Error deleting attachment:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete attachment. Please try again later.",
    });
  }
};
