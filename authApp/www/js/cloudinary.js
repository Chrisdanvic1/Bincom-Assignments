/* ================================================================
   js/cloudinary.js
   ─────────────────────────────────────────────────────────────────
   HOW TO CONFIGURE:
   1. Go to https://cloudinary.com and create a free account
   2. From the Dashboard, copy your "Cloud name"
   3. Go to Settings → Upload → Add upload preset
        • Signing mode: "Unsigned"
        • Give it a name, e.g. "chris_port_uploads"
        • Save
   4. Paste both values into the constants below
   ================================================================ */

// ── YOUR CLOUDINARY CREDENTIALS ─────────────────────────────────
const CLOUDINARY_CLOUD_NAME = "dt9cijn9v"; // e.g. "dxyz123"
const CLOUDINARY_UPLOAD_PRESET = "chris_port_upload"; // e.g. "chris_port_uploads"

// Built upload URL (do not change the format)
const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

/**
 * Upload an image File object to Cloudinary.
 *
 * @param {File}     file              - The image file from an <input type="file">
 * @param {Function} onProgress        - Called with (percentInteger) during upload
 * @returns {Promise<string>}          - Resolves with the secure image URL
 *
 * Usage example:
 *   const url = await uploadToCloudinary(file, pct => console.log(pct + '%'));
 */
function uploadToCloudinary(file, onProgress) {
  return new Promise(function (resolve, reject) {
    // Build multipart form data
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    // Use XMLHttpRequest so we can track upload progress
    const xhr = new XMLHttpRequest();

    xhr.open("POST", CLOUDINARY_UPLOAD_URL, true);

    // Track upload progress and call the callback
    xhr.upload.addEventListener("progress", function (e) {
      if (e.lengthComputable && typeof onProgress === "function") {
        const percent = Math.round((e.loaded / e.total) * 100);
        onProgress(percent);
      }
    });

    xhr.onload = function () {
      if (xhr.status === 200) {
        try {
          const response = JSON.parse(xhr.responseText);
          // secure_url is the HTTPS link Cloudinary returns
          resolve(response.secure_url);
        } catch (parseErr) {
          reject(new Error("Cloudinary response parse error"));
        }
      } else {
        try {
          const errBody = JSON.parse(xhr.responseText);
          reject(new Error(errBody.error?.message || "Upload failed"));
        } catch (_) {
          reject(new Error("Upload failed with status " + xhr.status));
        }
      }
    };

    xhr.onerror = function () {
      reject(new Error("Network error during upload"));
    };

    xhr.send(formData);
  });
}

/**
 * Validate that a file is an image and under the size limit.
 * @param {File} file
 * @param {number} maxMB  - default 5 MB
 * @returns {{ valid: boolean, error?: string }}
 */
function validateImageFile(file, maxMB = 5) {
  if (!file) return { valid: false, error: "No file selected." };

  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: "Please choose a JPG, PNG, GIF, or WebP image.",
    };
  }

  const maxBytes = maxMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return { valid: false, error: `Image must be under ${maxMB} MB.` };
  }

  return { valid: true };
}
