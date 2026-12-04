const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { v4: uuidv4 } = require('uuid');
const config = require('../config/config');

const EXTENSION_BY_TYPE = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'application/pdf': 'pdf'
};

function s3Region() {
  const region = config.aws && config.aws.region;
  if (typeof region === 'string' && /^[a-z]{2}-[a-z]+-\d+$/.test(region)) {
    return region;
  }
  return 'us-east-1';
}

function createClient() {
  const options = { region: s3Region() };
  if (config.aws.accessKeyId && config.aws.secretAccessKey) {
    options.credentials = {
      accessKeyId: config.aws.accessKeyId,
      secretAccessKey: config.aws.secretAccessKey
    };
  }
  return new S3Client(options);
}

const s3 = createClient();

const uploadToS3 = async (file, folder = 'profiles') => {
  const fileExtension = EXTENSION_BY_TYPE[file.mimetype];
  if (!fileExtension) {
    throw new Error('Invalid file type');
  }
  const safeFolder = String(folder).replace(/[^a-zA-Z0-9/_-]/g, '') || 'profiles';
  const fileName = `${safeFolder}/${uuidv4()}.${fileExtension}`;
  const region = s3Region();

  try {
    await s3.send(new PutObjectCommand({
      Bucket: config.aws.s3Bucket,
      Key: fileName,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read'
    }));
    return `https://${config.aws.s3Bucket}.s3.${region}.amazonaws.com/${fileName}`;
  } catch (error) {
    throw new Error(`Error uploading to S3: ${error.message}`);
  }
};

const deleteFromS3 = async (fileUrl) => {
  let key;
  try {
    key = new URL(fileUrl).pathname.replace(/^\/+/, '');
  } catch (error) {
    throw new Error('Invalid file URL');
  }

  try {
    await s3.send(new DeleteObjectCommand({
      Bucket: config.aws.s3Bucket,
      Key: key
    }));
  } catch (error) {
    throw new Error(`Error deleting from S3: ${error.message}`);
  }
};

module.exports = {
  uploadToS3,
  deleteFromS3
};
