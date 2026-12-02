const sharp = require('sharp');
const AppError = require('../../utils/AppError');

const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function validateImageBuffer(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new AppError('Image file is required.', 400, 'MISSING_IMAGE');
  }

  if (buffer.length > 5 * 1024 * 1024) {
    throw new AppError('Image must be 5 MB or smaller.', 400, 'FILE_TOO_LARGE');
  }

  let metadata;
  try {
    metadata = await sharp(buffer).metadata();
  } catch {
    throw new AppError('Uploaded file is not a valid image.', 400, 'INVALID_IMAGE');
  }

  if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
    throw new AppError('Only JPG, PNG, and WebP images are supported.', 400, 'UNSUPPORTED_IMAGE');
  }

  return metadata;
}

async function processProfilePhoto(buffer) {
  await validateImageBuffer(buffer);
  return sharp(buffer)
    .rotate()
    .resize(512, 512, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}

async function processStatusImage(buffer) {
  await validateImageBuffer(buffer);
  return sharp(buffer)
    .rotate()
    .resize(1080, 1350, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
}

async function fetchImageBuffer(imageUrl) {
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new AppError('Could not load source status image.', 502, 'SOURCE_IMAGE_FETCH_FAILED');
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

async function generateBrandedStatusImage(sourceBufferOrUrl, { name, trade, slug }) {
  const sourceBuffer = Buffer.isBuffer(sourceBufferOrUrl)
    ? sourceBufferOrUrl
    : await fetchImageBuffer(sourceBufferOrUrl);

  const normalizedBuffer = await sharp(sourceBuffer)
    .rotate()
    .resize(1080, null, { fit: 'inside', withoutEnlargement: false })
    .toBuffer();

  const meta = await sharp(normalizedBuffer).metadata();
  const width = meta.width || 1080;
  const stripHeight = 112;

  const displayNameTrade = escapeXml(`${name} – ${trade}`.slice(0, 64));
  const displayLink = escapeXml(`bizparichay.com/${slug}`);

  const svgOverlay = `
    <svg width="${width}" height="${stripHeight}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${stripHeight}" fill="#0f172a"/>
      <rect width="${width}" height="5" fill="#10b981"/>
      <text
        x="32"
        y="48"
        font-family="Arial, Helvetica, sans-serif"
        font-size="28"
        font-weight="700"
        fill="#ffffff"
      >${displayNameTrade}</text>
      <text
        x="32"
        y="86"
        font-family="Arial, Helvetica, sans-serif"
        font-size="23"
        font-weight="600"
        fill="#34d399"
      >${displayLink}</text>
    </svg>
  `;

  return sharp(normalizedBuffer)
    .extend({
      bottom: stripHeight,
      background: { r: 15, g: 23, b: 42, alpha: 1 },
    })
    .composite([
      {
        input: Buffer.from(svgOverlay),
        gravity: 'south',
      },
    ])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}

module.exports = {
  validateImageBuffer,
  processProfilePhoto,
  processStatusImage,
  generateBrandedStatusImage,
};
