import cloudinary from "../config/cloudinary.js";

/**
 * Uploads an in-memory buffer directly to Cloudinary using upload_stream
 * @param {Buffer} fileBuffer - req.file.buffer from Multer
 * @param {string} folder - Target folder inside Cloudinary
 * @returns {Promise<{ url: string, public_id: string }>}
 */

export const uploadToCloudinary = (fileBuffer, folder = "blogs_app/posts") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        // Automatic format (WebP/AVIF) and quality optimization
        transformation: [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    // Write the buffer into the stream and close it
    uploadStream.end(fileBuffer);
  });
};

/**
 * Deletes an asset from Cloudinary by its public_id
 * @param {string} publicId - Cloudinary asset public_id
 * @returns {Promise<any>}
 */
export const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return null;
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error(`[Cloudinary Service Error] Failed to delete asset ${publicId}:`, error.message);
    // Don't crash the entire request if external delete fails
    return null;
  }
};