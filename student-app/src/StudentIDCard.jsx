import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Camera, Expand, RotateCw, Trash2, Upload, X, CreditCard, CheckCircle2, RefreshCw, Pencil } from 'lucide-react';
import gjuLogo from './assets/gju-logo.png';
import './StudentIDCard.css';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function VirtualStudentCard({ data, portraitUrl, large = false, editable = false }) {
  const cardRef = useRef(null);

  const handleMove = (event) => {
    if (!cardRef.current || editable) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    cardRef.current.style.setProperty('--tilt-x', `${y * -7}deg`);
    cardRef.current.style.setProperty('--tilt-y', `${x * 9}deg`);
    cardRef.current.style.setProperty('--shine-x', `${(x + 0.5) * 100}%`);
    cardRef.current.style.setProperty('--shine-y', `${(y + 0.5) * 100}%`);
  };

  const resetTilt = () => {
    if (!cardRef.current) return;
    cardRef.current.style.setProperty('--tilt-x', '0deg');
    cardRef.current.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <article
      ref={cardRef}
      className={`virtual-student-card${large ? ' is-large' : ''}`}
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
    >
      <img className="virtual-card-watermark" src={gjuLogo} alt="" aria-hidden="true" />
      <div className="virtual-card-reflection" />
      <div className="virtual-card-pattern pattern-one" />
      <div className="virtual-card-pattern pattern-two" />
      <header className="virtual-card-header">
        <img src={gjuLogo} alt="German Jordanian University" />
        <div>
          <strong>German Jordanian University</strong>
          <span>الجامعة الألمانية الأردنية</span>
        </div>
      </header>
      <div className="virtual-card-body">
        <div className="virtual-card-details">
          <span className="virtual-card-kicker">STUDENT CARD</span>
          <dl>
            <div>
              <dt>Student number</dt>
              <dd>{data.studentNumber || '—'}</dd>
            </div>
            <div>
              <dt>School</dt>
              <dd>{data.school || '—'}</dd>
            </div>
            <div>
              <dt>Major</dt>
              <dd>{data.major || '—'}</dd>
            </div>
          </dl>
          <strong className="virtual-card-name">{data.fullName || 'Student Name'}</strong>
        </div>
        <div className="virtual-card-portrait">
          {portraitUrl ? <img src={portraitUrl} alt="" /> : <div className="virtual-card-portrait-empty"><CreditCard size={28} /></div>}
        </div>
      </div>
      <footer className="virtual-card-footer">
        <span className="virtual-card-unimate">UniMate</span>
        <span className="virtual-card-official">Unofficial Digital Copy</span>
      </footer>
    </article>
  );
}

export default function StudentIDCard({ userToken, studentName = '' }) {
  const [hasId, setHasId] = useState(false);
  const [data, setData] = useState({ studentNumber: '', fullName: '', school: '', major: '' });
  const [portraitUrl, setPortraitUrl] = useState('');
  const [captureOpen, setCaptureOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedUrl, setSelectedUrl] = useState('');
  const [rotation, setRotation] = useState(0);
  const [crop, setCrop] = useState({ x: 64, y: 10, width: 28, height: 70 });
  const [cardCrop, setCardCrop] = useState({ x: 5, y: 5, width: 90, height: 90 });
  const [processing, setProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState('');
  const [editFallback, setEditFallback] = useState(false);
  const [portraitFile, setPortraitFile] = useState(null);
  const [portraitPreviewUrl, setPortraitPreviewUrl] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [legacyRecord, setLegacyRecord] = useState(false);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [retryAvailable, setRetryAvailable] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const redactedScanRef = useRef(null);
  const extractInFlightRef = useRef(false);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraOpen(false);
  };

  const clearSelection = () => {
    if (selectedUrl) URL.revokeObjectURL(selectedUrl);
    if (portraitPreviewUrl) URL.revokeObjectURL(portraitPreviewUrl);
    setSelectedFile(null);
    setSelectedUrl('');
    setRotation(0);
    setPortraitFile(null);
    setPortraitPreviewUrl('');
    redactedScanRef.current = null;
    setRetryAvailable(false);
    setRetrying(false);
  };

  const loadId = async () => {
    if (!userToken) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/student-id', {
        headers: { Authorization: `Bearer ${userToken}` },
        cache: 'no-store',
      });
      if (response.status === 404) {
        const result = await response.json().catch(() => ({}));
        setLegacyRecord(Boolean(result.error?.includes('Legacy')));
        setHasId(false);
        setPortraitUrl('');
        return;
      }
      if (!response.ok) throw new Error('Could not load your Digital Student ID.');
      const result = await response.json();
      setData({
        studentNumber: result.studentNumber || '',
        fullName: result.fullName || '',
        school: result.school || '',
        major: result.major || '',
      });
      setLegacyRecord(false);
      const imageResponse = await fetch('/api/student-id/image', {
        headers: { Authorization: `Bearer ${userToken}` },
        cache: 'no-store',
      });
      if (!imageResponse.ok) throw new Error('Could not load the student portrait.');
      const blob = await imageResponse.blob();
      setPortraitUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return URL.createObjectURL(blob);
      });
      setHasId(true);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadId();
    return () => {
      if (portraitUrl) URL.revokeObjectURL(portraitUrl);
      stopCamera();
    };
  }, [userToken]);

  useEffect(() => {
    if (!captureOpen && !previewOpen && !confirmRemoveOpen) return undefined;
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        stopCamera();
        setCaptureOpen(false);
        setPreviewOpen(false);
        setConfirmRemoveOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [captureOpen, previewOpen, confirmRemoveOpen]);

  const openCamera = async () => {
    setCameraError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera access is not available in this browser.');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 0);
    } catch (cameraException) {
      setCameraError(cameraException.name === 'NotAllowedError'
        ? 'Camera permission was denied. Allow camera access or upload an image instead.'
        : 'Could not start the camera. Try uploading an image.');
    }
  };

  const validateFile = (file) => {
    if (!file) return false;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please choose a JPG, JPEG, PNG, or WebP image.');
      return false;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('Image must be 5 MB or smaller.');
      return false;
    }
    setError('');
    return true;
  };

  const chooseFile = (file) => {
    if (!validateFile(file)) return;
    if (selectedUrl) URL.revokeObjectURL(selectedUrl);
    setSelectedFile(file);
    setSelectedUrl(URL.createObjectURL(file));
    setRotation(0);
    setCrop({ x: 64, y: 10, width: 28, height: 70 });
    setCardCrop({ x: 5, y: 5, width: 90, height: 90 });
    setPortraitFile(null);
    setEditFallback(false);
    setProcessing(true);
    setProcessingStage('Detecting student card...');
    if (portraitPreviewUrl) URL.revokeObjectURL(portraitPreviewUrl);
    setPortraitPreviewUrl('');
    window.setTimeout(() => runAutomaticScan(file), 80);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) {
        setCameraError('Could not capture the photo. Please try again.');
        return;
      }
      chooseFile(new File([blob], 'student-id.jpg', { type: 'image/jpeg' }));
      stopCamera();
    }, 'image/jpeg', 0.92);
  };

  const prepareRotatedImage = async (file) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    await image.decode();
    const radians = (rotation % 360) * Math.PI / 180;
    const swapSides = rotation % 180 !== 0;
    const canvas = document.createElement('canvas');
    canvas.width = swapSides ? image.naturalHeight : image.naturalWidth;
    canvas.height = swapSides ? image.naturalWidth : image.naturalHeight;
    const context = canvas.getContext('2d');
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(radians);
    context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
    URL.revokeObjectURL(url);
    return canvas;
  };

  const detectAndNormalizeCard = async (file) => {
    const prepared = await prepareRotatedImage(file);
    const maxSide = 720;
    const scale = Math.min(1, maxSide / Math.max(prepared.width, prepared.height));
    const probe = document.createElement('canvas');
    probe.width = Math.max(320, Math.round(prepared.width * scale));
    probe.height = Math.max(202, Math.round(prepared.height * scale));
    const probeContext = probe.getContext('2d', { willReadFrequently: true });
    probeContext.drawImage(prepared, 0, 0, probe.width, probe.height);

    const pixels = probeContext.getImageData(0, 0, probe.width, probe.height).data;
    const gray = new Float32Array(probe.width * probe.height);
    for (let index = 0; index < gray.length; index += 1) {
      const pixel = index * 4;
      gray[index] = (pixels[pixel] * 299 + pixels[pixel + 1] * 587 + pixels[pixel + 2] * 114) / 1000;
    }

    const edgeScoresX = new Float32Array(probe.width);
    const edgeScoresY = new Float32Array(probe.height);
    for (let y = 1; y < probe.height - 1; y += 1) {
      for (let x = 1; x < probe.width - 1; x += 1) {
        const left = gray[y * probe.width + x - 1];
        const right = gray[y * probe.width + x + 1];
        const top = gray[(y - 1) * probe.width + x];
        const bottom = gray[(y + 1) * probe.width + x];
        const edge = Math.abs(right - left) + Math.abs(bottom - top);
        edgeScoresX[x] += edge;
        edgeScoresY[y] += edge;
      }
    }

    const threshold = (scores) => {
      const sorted = Array.from(scores).sort((a, b) => b - a);
      return sorted[Math.floor(sorted.length * 0.12)] * 0.18;
    };

    const findBounds = (scores, limit) => {
      const cut = threshold(scores);
      let start = 0;
      let end = limit - 1;
      for (let index = 0; index < limit; index += 1) {
        if (scores[index] > cut) { start = index; break; }
      }
      for (let index = limit - 1; index >= 0; index -= 1) {
        if (scores[index] > cut) { end = index; break; }
      }
      const margin = 0.08;
      start = Math.max(0, Math.floor(start - limit * margin));
      end = Math.min(limit - 1, Math.ceil(end + limit * margin));
      return { start, end };
    };

    const xBounds = findBounds(edgeScoresX, probe.width);
    const yBounds = findBounds(edgeScoresY, probe.height);
    let x = xBounds.start;
    let y = yBounds.start;
    let width = xBounds.end - xBounds.start + 1;
    let height = yBounds.end - yBounds.start + 1;

    if (width < probe.width * 0.48 || height < probe.height * 0.34) {
      x = Math.round(probe.width * 0.04);
      y = Math.round(probe.height * 0.04);
      width = Math.round(probe.width * 0.92);
      height = Math.round(probe.height * 0.92);
    }

    x = Math.max(0, Math.min(prepared.width - 1, Math.round(x / scale)));
    y = Math.max(0, Math.min(prepared.height - 1, Math.round(y / scale)));
    width = Math.max(1, Math.min(prepared.width - x, Math.round(width / scale)));
    height = Math.max(1, Math.min(prepared.height - y, Math.round(height / scale)));

    const normalized = document.createElement('canvas');
    normalized.width = 1000;
    normalized.height = 630;
    normalized.getContext('2d').drawImage(prepared, x, y, width, height, 0, 0, 1000, 630);
    return normalized;
  };

  const redactPaymentInformation = (cardCanvas) => {
    const redacted = document.createElement('canvas');
    redacted.width = cardCanvas.width;
    redacted.height = cardCanvas.height;
    const context = redacted.getContext('2d');
    context.drawImage(cardCanvas, 0, 0);

    context.save();
    context.fillStyle = '#082F55';
    context.fillRect(
      Math.round(redacted.width * 0.72),
      Math.round(redacted.height * 0.70),
      Math.round(redacted.width * 0.28),
      Math.round(redacted.height * 0.30),
    );
    context.restore();
    return redacted;
  };

  const createRedactedCardCanvas = async () => {
    const cardCanvas = await detectAndNormalizeCard(selectedFile);
    return redactPaymentInformation(cardCanvas);
  };

  const createPortraitFile = async () => {
    const cardCanvas = await detectAndNormalizeCard(selectedFile);
    if (!cardCanvas || !crop.width || !crop.height) return null;
    const sx = Math.round(cardCanvas.width * crop.x / 100);
    const sy = Math.round(cardCanvas.height * crop.y / 100);
    const sw = Math.round(cardCanvas.width * crop.width / 100);
    const sh = Math.round(cardCanvas.height * crop.height / 100);
    if (sw < 20 || sh < 20 || sx + sw > cardCanvas.width || sy + sh > cardCanvas.height) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 450;
    canvas.getContext('2d').drawImage(cardCanvas, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob ? new File([blob], 'portrait.png', { type: 'image/png' }) : null), 'image/png', 0.92);
    });
  };

  const normalizePortraitBox = (box) => {
    if (!box || typeof box !== 'object') return null;
    const getNumber = (key) => typeof box[key] === 'number' ? box[key] : null;

    let x = getNumber('x');
    let y = getNumber('y');
    let width = getNumber('width');
    let height = getNumber('height');

    if ([x, y, width, height].every((value) => value !== null)) {
      const maximum = Math.max(x, y, width, height);
      if (maximum <= 1) {
        x *= 1000;
        y *= 1000;
        width *= 1000;
        height *= 1000;
      }
    } else if ([getNumber('xmin'), getNumber('ymin'), getNumber('xmax'), getNumber('ymax')]
      .every((value) => value !== null)) {
      x = getNumber('xmin');
      y = getNumber('ymin');
      const xmax = getNumber('xmax');
      const ymax = getNumber('ymax');
      const maximum = Math.max(x, y, xmax, ymax);
      if (maximum <= 1) {
        x *= 1000;
        y *= 1000;
        width = (xmax - getNumber('xmin')) * 1000;
        height = (ymax - getNumber('ymin')) * 1000;
      } else {
        width = xmax - x;
        height = ymax - y;
      }
    } else {
      return null;
    }

    if (![x, y, width, height].every((value) => Number.isFinite(value) && value >= 0)) return null;
    if (width <= 0 || height <= 0) return null;

    const maximumCoordinate = Math.max(x, y, x + width, y + height);
    if (maximumCoordinate <= 1000) {
      return { x, y, width, height };
    }
    return null;
  };

  const detectLocalPortraitFallback = async (cardCanvas) => {
    if ('FaceDetector' in window) {
      try {
        const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 3 });
        const faces = await detector.detect(cardCanvas);
        if (faces?.length) {
          const face = faces
            .map((item) => item.boundingBox)
            .filter((box) => box.width > 12 && box.height > 12)
            .sort((first, second) => (second.width * second.height) - (first.width * first.height))[0];
          if (face) {
            const faceWidth = face.width;
            const faceHeight = face.height;
            const headshotHeight = Math.max(faceHeight * 2.05, faceWidth * 1.25);
            const headshotWidth = headshotHeight * 0.8;
            const x = face.x - (headshotWidth - faceWidth) / 2;
            const y = face.y - headshotHeight * 0.16;
            return {
              x: Math.max(0, x),
              y: Math.max(0, y),
              width: Math.min(headshotWidth, cardCanvas.width - Math.max(0, x)),
              height: Math.min(headshotHeight, cardCanvas.height - Math.max(0, y)),
            };
          }
        }
      } catch (faceError) {
        console.warn('Local face detection fallback was unavailable.', faceError);
      }
    }
    return null;
  };

  const requestStudentIdExtraction = async (scanFile) => {
    if (extractInFlightRef.current) return null;
    extractInFlightRef.current = true;
    setRetryAvailable(false);
    setRetrying(true);
    setProcessingStage('AI service is temporarily busy. Retrying automatically...');
    try {
      const formData = new FormData();
      formData.append('scan', scanFile);
      const response = await fetch('/api/student-id/extract', {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}`, 'X-UniMate-Redacted': '1' },
        body: formData,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 503 || result.retryable) {
          setRetryAvailable(true);
          throw new Error('AI service is temporarily busy. Retry when it is available.');
        }
        throw new Error(result.error || 'Could not extract the student ID details.');
      }
      setRetryAvailable(false);
      return result;
    } finally {
      extractInFlightRef.current = false;
      setRetrying(false);
    }
  };

  const runAutomaticScan = async (file) => {
    if (!file) return;
    setExtracting(true);
    setProcessing(true);
    setError('');
    try {
      setProcessingStage('Detecting student card...');
      const originalCardCanvas = await detectAndNormalizeCard(file);
      if (!originalCardCanvas) throw new Error('The student card could not be detected safely.');

      setProcessingStage('Protecting private information...');
      const redactedCardCanvas = redactPaymentInformation(originalCardCanvas);
      await new Promise((resolve) => window.setTimeout(resolve, 180));

      setProcessingStage('Reading university information...');
      const scanBlob = await new Promise((resolve) => redactedCardCanvas.toBlob(resolve, 'image/jpeg', 0.92));
      if (!scanBlob) throw new Error('Could not prepare the redacted card image.');
      const redactedScan = new File([scanBlob], 'redacted-student-id.jpg', { type: 'image/jpeg' });
      redactedScanRef.current = redactedScan;
      setProcessingStage('AI service is temporarily busy. Retrying automatically...');
      const result = await requestStudentIdExtraction(redactedScan);
      if (!result) throw new Error('A student ID extraction request is already in progress.');
      setData({
        fullName: typeof result.fullName === 'string' ? result.fullName : '',
        studentNumber: typeof result.studentNumber === 'string' ? result.studentNumber : '',
        school: typeof result.school === 'string' ? result.school : '',
        major: typeof result.major === 'string' ? result.major : '',
      });

      setProcessingStage('Extracting student portrait...');
      const box = result.portraitBoundingBox;
      let pixelCrop = null;
      pixelCrop = await detectLocalPortraitFallback(originalCardCanvas);

      if (!pixelCrop) {
        const normalizedBox = normalizePortraitBox(box);
        if (normalizedBox) {
          const sx = Math.round(originalCardCanvas.width * normalizedBox.x / 1000);
          const sy = Math.round(originalCardCanvas.height * normalizedBox.y / 1000);
          const sw = Math.round(originalCardCanvas.width * normalizedBox.width / 1000);
          const sh = Math.round(originalCardCanvas.height * normalizedBox.height / 1000);
        if (sw >= 12 && sh >= 12
          && sx >= 0 && sy >= 0
          && sx + sw <= originalCardCanvas.width
          && sy + sh <= originalCardCanvas.height) {
          pixelCrop = { x: sx, y: sy, width: sw, height: sh };
        }
        }
      }

      if (!pixelCrop
        || pixelCrop.width < 12
        || pixelCrop.height < 12) {
        setPortraitFile(null);
        throw new Error('The individual portrait could not be detected automatically.');
      }

      const targetRatio = 4 / 5;
      let refinedWidth = pixelCrop.width;
      let refinedHeight = pixelCrop.height;
      if (refinedWidth / refinedHeight > targetRatio) {
        refinedWidth = refinedHeight * targetRatio;
      } else {
        refinedHeight = refinedWidth / targetRatio;
      }
      const refinedX = pixelCrop.x + (pixelCrop.width - refinedWidth) / 2;
      const refinedY = pixelCrop.y + (pixelCrop.height - refinedHeight) / 2;
      pixelCrop = {
        x: refinedX,
        y: refinedY,
        width: refinedWidth,
        height: refinedHeight,
      };

      const paddingX = pixelCrop.width * 0.04;
      const paddingTop = pixelCrop.height * 0.04;
      const paddingBottom = pixelCrop.height * 0.08;
      const paddedX = Math.max(0, Math.round(pixelCrop.x - paddingX));
      const paddedY = Math.max(0, Math.round(pixelCrop.y - paddingTop));
      const paddedRight = Math.min(originalCardCanvas.width, Math.round(pixelCrop.x + pixelCrop.width + paddingX));
      const paddedBottom = Math.min(originalCardCanvas.height, Math.round(pixelCrop.y + pixelCrop.height + paddingBottom));
      const paddedWidth = paddedRight - paddedX;
      const paddedHeight = paddedBottom - paddedY;

      if (paddedWidth < 12 || paddedHeight < 12) {
        throw new Error('The detected portrait crop was too small to validate safely.');
      }

      const portraitCanvas = document.createElement('canvas');
      portraitCanvas.width = 360;
      portraitCanvas.height = 450;
      const portraitContext = portraitCanvas.getContext('2d', { willReadFrequently: true });
      portraitContext.drawImage(
        originalCardCanvas,
        paddedX,
        paddedY,
        paddedWidth,
        paddedHeight,
        0,
        0,
        360,
        450,
      );
      const portraitPixels = portraitContext.getImageData(0, 0, portraitCanvas.width, portraitCanvas.height);
      const contrast = 1.06;
      for (let index = 0; index < portraitPixels.data.length; index += 4) {
        portraitPixels.data[index] = Math.max(0, Math.min(255, (portraitPixels.data[index] - 128) * contrast + 128));
        portraitPixels.data[index + 1] = Math.max(0, Math.min(255, (portraitPixels.data[index + 1] - 128) * contrast + 128));
        portraitPixels.data[index + 2] = Math.max(0, Math.min(255, (portraitPixels.data[index + 2] - 128) * contrast + 128));
      }
      portraitContext.putImageData(portraitPixels, 0, 0);
      const portraitBlob = await new Promise((resolve) => portraitCanvas.toBlob(resolve, 'image/png', 0.92));
      if (!portraitBlob) throw new Error('The student portrait could not be cropped safely.');
      const portrait = new File([portraitBlob], 'portrait.png', { type: 'image/png' });
      setPortraitFile(portrait);
      const previewUrl = URL.createObjectURL(portrait);
      setPortraitPreviewUrl((current) => {
        if (current) URL.revokeObjectURL(current);
        return previewUrl;
      });

      setProcessingStage('Preparing your virtual ID...');
      await new Promise((resolve) => window.setTimeout(resolve, 220));
      setProcessing(false);
      setExtracting(false);
    } catch (extractError) {
      setError(extractError.message);
      setProcessing(false);
      setExtracting(false);
      setEditFallback(true);
    }
  };

  const saveId = async (mode = 'upload') => {
    if (mode === 'edit') {
      setLoading(true);
      setError('');
      try {
        const response = await fetch('/api/student-id', {
          method: 'PUT',
          headers: { Authorization: `Bearer ${userToken}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Could not update the Digital Student ID.');
        setCaptureOpen(false);
        setStatus('Digital Student ID details updated.');
      } catch (saveError) {
        setError(saveError.message);
      } finally {
        setLoading(false);
      }
      return;
    }
    if (!selectedFile) return;
    if (!portraitFile) {
      setError('A valid cropped portrait is required before saving.');
      return;
    }
    if (!data.fullName.trim() || !data.studentNumber.trim() || !data.school.trim() || !data.major.trim()) {
      setError('Full name, student number, school, and major are required.');
      return;
    }
    setLoading(true);
    setError('');
    setStatus('Creating your Digital Student ID…');
    try {
      const formData = new FormData();
      formData.append('portrait', portraitFile);
      formData.append('studentNumber', data.studentNumber);
      formData.append('fullName', data.fullName);
      formData.append('school', data.school);
      formData.append('major', data.major);
      const response = await fetch('/api/student-id', {
        method: hasId ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: formData,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Could not save the Digital Student ID.');
      clearSelection();
      stopCamera();
      setCaptureOpen(false);
      setStatus('Digital Student ID created.');
      await loadId();
      window.setTimeout(() => setStatus(''), 3000);
    } catch (saveError) {
      setError(saveError.message);
      setStatus('');
    } finally {
      setLoading(false);
    }
  };

  const openEdit = () => {
    setPreviewOpen(false);
    setSelectedFile(null);
    setSelectedUrl('');
    setCaptureOpen(true);
  };

  const openRescan = () => {
    setPreviewOpen(false);
    setCaptureOpen(true);
  };

  const removeId = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/student-id', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${userToken}` },
      });
      if (!response.ok) throw new Error('Could not remove the Digital Student ID.');
      if (portraitUrl) URL.revokeObjectURL(portraitUrl);
      setPortraitUrl('');
      setHasId(false);
      setPreviewOpen(false);
      setConfirmRemoveOpen(false);
      setStatus('Digital Student ID removed.');
    } catch (removeError) {
      setError(removeError.message);
    } finally {
      setLoading(false);
    }
  };

  const canSave = Boolean(
    portraitFile
    && data.fullName.trim()
    && data.studentNumber.trim()
    && data.school.trim()
    && data.major.trim()
  );

  const normalizedProfileName = studentName.trim().toLowerCase().replace(/\s+/g, ' ');
  const normalizedCardName = data.fullName.trim().toLowerCase().replace(/\s+/g, ' ');
  const hasProfileNameMismatch = Boolean(
    normalizedProfileName
    && normalizedCardName
    && normalizedProfileName !== normalizedCardName
  );

  return (
    <div className="digital-id-shell">
      {status && <div className="digital-id-status" role="status"><CheckCircle2 size={14} /> {status}</div>}
      {error && <div className="digital-id-error" role="alert">{error}</div>}

      {!hasId ? (
        <button className="digital-id-placeholder" type="button" onClick={() => setCaptureOpen(true)} disabled={!userToken}>
          <span className="digital-id-icon"><CreditCard size={28} /></span>
          <span className="digital-id-placeholder-copy">
            <strong>Digital Student ID</strong>
            <small>{legacyRecord ? 'Rescan your student ID to continue.' : 'Your student ID, always with you.'}</small>
          </span>
          <span className="digital-id-add">{legacyRecord ? 'Rescan your student ID' : '+ Add Student ID'}</span>
        </button>
      ) : (
        <button className="digital-id-card" type="button" onClick={() => setPreviewOpen(true)} aria-label="Open full Digital Student ID preview">
          <VirtualStudentCard data={data} portraitUrl={portraitUrl} />
          <span className="digital-id-tap"><Expand size={11} /> Tap to enlarge</span>
        </button>
      )}

      {captureOpen && createPortal(
        <div className="digital-id-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) { stopCamera(); clearSelection(); setCaptureOpen(false); }
        }}>
          <div className="digital-id-modal" role="dialog" aria-modal="true" aria-labelledby="digital-id-modal-title">
            <div className="digital-id-modal-header">
              <div>
                <span>UNIVERSITY ID</span>
                <h2 id="digital-id-modal-title">
                  {processing ? 'Scanning Student ID'
                    : selectedFile ? 'Review your Digital Student ID'
                    : hasId ? 'Edit Digital Student ID'
                    : 'Add Student ID'}
                </h2>
              </div>
              <button type="button" onClick={() => { stopCamera(); clearSelection(); setCaptureOpen(false); }} aria-label="Close"><X size={20} /></button>
            </div>

            {!selectedFile ? (
              <div className="digital-id-capture-options">
                {cameraOpen ? (
                  <div className="digital-id-camera">
                    <video ref={videoRef} autoPlay playsInline muted />
                    <div className="digital-id-camera-actions">
                      <button type="button" onClick={stopCamera}>Cancel</button>
                      <button type="button" className="digital-id-camera-capture" onClick={capturePhoto} aria-label="Capture photo"><Camera size={22} /></button>
                      <span />
                    </div>
                  </div>
                ) : (
                  <>
                    {!hasId && (
                      <button type="button" className="digital-id-option" onClick={openCamera}>
                        <span><Camera size={24} /></span><strong>Take a photo</strong><small>Use your device camera</small>
                      </button>
                    )}
                    {!hasId && (
                      <button type="button" className="digital-id-option" onClick={() => fileInputRef.current?.click()}>
                        <span><Upload size={24} /></span><strong>Upload an image</strong><small>Gallery or computer</small>
                      </button>
                    )}
                    {hasId && (
                      <>
                        <button type="button" className="digital-id-option" onClick={openCamera}><span><RefreshCw size={24} /></span><strong>Rescan card</strong><small>Capture a clearer copy</small></button>
                        <button type="button" className="digital-id-option" onClick={() => fileInputRef.current?.click()}><span><Upload size={24} /></span><strong>Replace scan</strong><small>Choose another image</small></button>
                      </>
                    )}
                    <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(event) => chooseFile(event.target.files?.[0])} hidden />
                    {cameraError && <p className="digital-id-camera-error" role="alert">{cameraError}</p>}
                  </>
                )}
                {hasId && (
                  <div className="digital-id-details-form">
                    <label>Student number<input value={data.studentNumber} onChange={(event) => setData({ ...data, studentNumber: event.target.value })} /></label>
                    <label>Full name<input value={data.fullName} onChange={(event) => setData({ ...data, fullName: event.target.value })} /></label>
                    <label>School<input value={data.school} onChange={(event) => setData({ ...data, school: event.target.value })} /></label>
                    <label>Major<input value={data.major} onChange={(event) => setData({ ...data, major: event.target.value })} /></label>
                    <button type="button" className="digital-id-save" onClick={() => saveId('edit')} disabled={loading}>{loading ? 'Saving…' : 'Save details'}</button>
                  </div>
                )}
              </div>
            ) : (
              processing ? (
                <div className="digital-id-processing" role="status" aria-live="polite">
                  <div className="digital-id-processing-scan">
                    <div className="digital-id-processing-line" />
                    <CreditCard size={38} />
                  </div>
                  <strong>{processingStage || 'Detecting student card...'}</strong>
                  <span>Keep this window open while UniMate prepares your card.</span>
                </div>
              ) : (
                <div className="digital-id-automatic-review">
                  {portraitFile && canSave && !editFallback ? (
                    <>
                      <div className="digital-id-review-card">
                        <VirtualStudentCard data={data} portraitUrl={portraitPreviewUrl} large editable />
                      </div>
                          {hasProfileNameMismatch && (
                            <p className="digital-id-name-mismatch" role="status">
                              The extracted name differs from your profile name. Review and correct it before saving.
                            </p>
                          )}
                      <div className="digital-id-review-actions">
                        <button type="button" className="digital-id-save" onClick={() => saveId('upload')} disabled={loading || !canSave}>
                          {loading ? 'Saving…' : 'Confirm & Save'}
                        </button>
                        <button type="button" onClick={() => { clearSelection(); stopCamera(); }}>Retake Photo</button>
                        <button type="button" onClick={() => setEditFallback(true)}><Pencil size={17} /> Edit Details</button>
                      </div>
                    </>
                  ) : (
                    <>
                      {error && <p className="digital-id-auto-error" role="alert">{error}</p>}
                      <div className="digital-id-details-form digital-id-fallback-form">
                        <label>Student number<input value={data.studentNumber} onChange={(event) => setData({ ...data, studentNumber: event.target.value })} /></label>
                        <label>Full name<input value={data.fullName} onChange={(event) => setData({ ...data, fullName: event.target.value })} /></label>
                        <label>School or faculty<input value={data.school} onChange={(event) => setData({ ...data, school: event.target.value })} /></label>
                        <label>Major<input value={data.major} onChange={(event) => setData({ ...data, major: event.target.value })} /></label>
                      </div>
                      {hasProfileNameMismatch && (
                        <p className="digital-id-name-mismatch" role="status">
                          The extracted name differs from your profile name. Correct the full name if needed.
                        </p>
                      )}
                      <div className="digital-id-review-actions">
                        {portraitFile && <button type="button" className="digital-id-save" onClick={() => saveId('upload')} disabled={loading || !canSave}>{loading ? 'Saving…' : 'Confirm & Save'}</button>}
                        {retryAvailable && (
                          <button type="button" onClick={() => selectedFile && runAutomaticScan(selectedFile)} disabled={retrying}>
                            {retrying ? 'Retrying…' : 'Retry'}
                          </button>
                        )}
                        <button type="button" onClick={() => { clearSelection(); stopCamera(); }}>Retake Photo</button>
                        <button type="button" onClick={() => fileInputRef.current?.click()}><Upload size={17} /> Replace Photo</button>
                        <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={(event) => chooseFile(event.target.files?.[0])} hidden />
                      </div>
                    </>
                  )}
                </div>
              )
            )}
          </div>
        </div>,
        document.body
      )}

      {previewOpen && hasId && createPortal(
        <div className="digital-id-full-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPreviewOpen(false);
        }}>
          <div className="digital-id-full-modal" role="dialog" aria-modal="true" aria-label="Full Digital Student ID preview">
            <button className="digital-id-full-close" type="button" onClick={() => setPreviewOpen(false)} aria-label="Close preview"><X size={22} /></button>
            <div className="digital-id-full-card">
              <VirtualStudentCard data={data} portraitUrl={portraitUrl} large editable />
            </div>
            <div className="digital-id-full-actions">
              <button type="button" onClick={openEdit}><Pencil size={17} /> Edit details</button>
              <button type="button" onClick={openRescan}><RefreshCw size={17} /> Rescan</button>
              <button type="button" className="remove" onClick={() => setConfirmRemoveOpen(true)} disabled={loading}><Trash2 size={17} /> Remove</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {confirmRemoveOpen && createPortal(
        <div className="digital-id-modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setConfirmRemoveOpen(false);
        }}>
          <div className="digital-id-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="digital-id-remove-title">
            <button type="button" className="digital-id-confirm-close" onClick={() => setConfirmRemoveOpen(false)} aria-label="Close confirmation"><X size={20} /></button>
            <h2 id="digital-id-remove-title">Remove Digital Student ID?</h2>
            <p>This removes the saved university details and portrait. This action cannot be undone.</p>
            <div className="digital-id-confirm-actions">
              <button type="button" onClick={() => setConfirmRemoveOpen(false)}>Cancel</button>
              <button type="button" className="danger" onClick={removeId} disabled={loading}>{loading ? 'Removing…' : 'Remove ID'}</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
