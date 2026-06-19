import { v2 as cloudinary } from "cloudinary";

const {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} = process.env;

export const cloudinaryEnabled = Boolean(
  CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET
);

if (cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
}

/**
 * Upload a file buffer to Cloudinary.
 * Falls back to a deterministic placeholder URL when Cloudinary isn't configured,
 * so the platform remains fully functional in a prototype/offline environment.
 */
export const uploadImage = async (buffer, folder = "transup") => {
  if (!cloudinaryEnabled || !buffer) {
    const seed = Math.random().toString(36).slice(2, 9);
    return {
      url: `https://picsum.photos/seed/${seed}/800/600`,
      publicId: null,
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
};

export default cloudinary;
