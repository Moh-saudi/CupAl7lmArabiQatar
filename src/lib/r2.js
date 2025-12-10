import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

// Initialize R2 Client
const r2Client = new S3Client({
  region: 'auto',
  endpoint: 'https://14521cdfec73fa908fbf7e760fae362a.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: '40cb76a6b76cf9bf8e1129719efcfa0f',
    secretAccessKey: '660a09f9858e202f8df0b86b3c1a78d9d2cf2593fd94ff2508673604d133bc70',
  },
});

/**
 * Upload file to Cloudflare R2
 * @param {File} file - File to upload
 * @param {string} folder - Folder name (e.g., 'players')
 * @param {string} userId - User ID for organizing files
 * @returns {Promise<string>} - Public URL of uploaded file
 */
export const uploadToR2 = async (file, folder = 'players', userId) => {
  try {
    // Create unique filename
    const timestamp = Date.now();
    const fileName = `${folder}/${userId}/${timestamp}_${file.name}`;

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to R2
    const command = new PutObjectCommand({
      Bucket: 'al7lmarabicupqatar',
      Key: fileName,
      Body: buffer,
      ContentType: file.type,
    });

    await r2Client.send(command);

    // Return public URL using development URL
    const publicUrl = `https://pub-eee47beffd4747d58967b175545ee7b1.r2.dev/${fileName}`;
    return publicUrl;

  } catch (error) {
    console.error('Error uploading to R2:', error);
    throw error;
  }
};

export default r2Client;
