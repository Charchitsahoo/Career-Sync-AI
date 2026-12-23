import path from 'node:path';
import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const UNSUPPORTED = 'Only PDF and DOCX files are supported';

const PDF_SIGNATURE = '%PDF-';
const ZIP_SIGNATURE = 'PK\x03\x04';
const OLD_OFFICE_SIGNATURE = '\xD0\xCF\x11\xE0'; // .doc files and encrypted .docx files

const getExtension = (file) => path.extname(file.originalname).toLowerCase();

// Memory storage: the file never touches the disk, so nothing is left behind.
const upload = multer({
  storage: multer.memoryStorage(),
  defParamCharset: 'utf8',
  limits: { fileSize: MAX_FILE_BYTES, files: 1, fields: 0 },
  fileFilter(req, file, callback) {
    const supported = ['.pdf', '.docx'].includes(getExtension(file));
    callback(supported ? null : new ApiError(415, UNSUPPORTED), supported);
  },
}).single('resume');

function toApiError(error) {
  if (error instanceof ApiError) return error;
  if (error.code === 'LIMIT_FILE_SIZE') return new ApiError(413, 'The file must be 5 MB or smaller');
  return new ApiError(400, 'The upload was incomplete or invalid. Please try again.');
}

// The name and MIME type come from the client, so check the actual contents.
function detectFileType(file) {
  if (file.size === 0) throw new ApiError(422, 'This file is empty');

  const extension = getExtension(file);
  const start = file.buffer.subarray(0, 1024).toString('latin1');

  if (extension === '.pdf' && start.includes(PDF_SIGNATURE)) return 'pdf';
  if (extension === '.docx' && start.startsWith(ZIP_SIGNATURE)) return 'docx';
  if (extension === '.docx' && start.startsWith(OLD_OFFICE_SIGNATURE)) {
    throw new ApiError(
      422,
      'This file is password-protected or in the old .doc format. Save it as a DOCX without a password.',
    );
  }
  throw new ApiError(422, `This is not a valid ${extension.slice(1).toUpperCase()} file`);
}

export default function uploadResume(req, res, next) {
  upload(req, res, (error) => {
    if (error) return next(toApiError(error));
    if (!req.file) return next(new ApiError(400, 'Choose a resume to upload'));

    try {
      req.resumeFile = {
        buffer: req.file.buffer,
        fileType: detectFileType(req.file),
        originalName: req.file.originalname.replace(/\p{Cc}/gu, '').slice(-200),
        sizeBytes: req.file.size,
      };
      return next();
    } catch (invalid) {
      return next(invalid);
    }
  });
}
