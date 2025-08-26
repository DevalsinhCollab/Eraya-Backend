// utils/s3.js
const { S3Client, PutObjectCommand } = require("@aws-sdk/client-s3");

const s3 = new S3Client({
  region: process.env.AWS_REGION, // e.g., "ap-south-1"
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const uploadFileToS3 = async (file) => {
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME, // bucket name
    Key: `${Date.now()}-${file.originalname}`, // unique file name
    Body: file.buffer, // file buffer from multer
    ContentType: file.mimetype, // keep correct type
  };

  await s3.send(new PutObjectCommand(params));

  // Return the public URL (if bucket is public)
  return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${params.Key}`;
};

module.exports = { uploadFileToS3 };
