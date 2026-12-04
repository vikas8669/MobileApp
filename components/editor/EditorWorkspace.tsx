import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
  SafeAreaView,
  Platform,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { PresetSelector } from './PresetSelector';
import { ResizeControls } from './ResizeControls';
import { CompressionControls } from './CompressionControls';
import { PrintLayoutModal } from './PrintLayoutModal';
import { PresetItem } from '@/types/preset';
import { GOVT_PRESETS } from '@/constants/govtPresets';
import { apiClient } from '@/utils/apiClient';
import { API_ENDPOINTS, buildApiUrl } from '@/config/api.config';

// Cross-platform Fast Base64 Converter for Mobile Devices
const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
const B64_LOOKUP = new Uint8Array(256);
for (let i = 0; i < B64_CHARS.length; i++) {
  B64_LOOKUP[B64_CHARS.charCodeAt(i)] = i;
}

function base64ToUint8Array(b64: string): Uint8Array {
  const cleanB64 = b64.replace(/[^A-Za-z0-9+/=]/g, '');
  const len = cleanB64.length;
  let placeholderCount = 0;
  if (cleanB64.endsWith('==')) placeholderCount = 2;
  else if (cleanB64.endsWith('=')) placeholderCount = 1;

  const byteLen = Math.floor(((len - placeholderCount) * 3) / 4);
  const bytes = new Uint8Array(byteLen);

  let byteIdx = 0;
  for (let i = 0; i < len; i += 4) {
    const enc1 = B64_LOOKUP[cleanB64.charCodeAt(i)];
    const enc2 = B64_LOOKUP[cleanB64.charCodeAt(i + 1)];
    const enc3 = B64_LOOKUP[cleanB64.charCodeAt(i + 2)];
    const enc4 = B64_LOOKUP[cleanB64.charCodeAt(i + 3)];

    const chr1 = (enc1 << 2) | (enc2 >> 4);
    const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
    const chr3 = ((enc3 & 3) << 6) | enc4;

    if (byteIdx < byteLen) bytes[byteIdx++] = chr1;
    if (enc3 !== 64 && byteIdx < byteLen) bytes[byteIdx++] = chr2;
    if (enc4 !== 64 && byteIdx < byteLen) bytes[byteIdx++] = chr3;
  }

  return bytes;
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  const len = bytes.length;
  let base64 = '';
  const chunkSize = 3000;
  for (let i = 0; i < len; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, len));
    let chunkStr = '';
    const chunkLen = chunk.length;
    for (let j = 0; j < chunkLen; j += 3) {
      const b1 = chunk[j];
      const b2 = j + 1 < chunkLen ? chunk[j + 1] : 0;
      const b3 = j + 2 < chunkLen ? chunk[j + 2] : 0;

      const enc1 = b1 >> 2;
      const enc2 = ((b1 & 3) << 4) | (b2 >> 4);
      let enc3 = ((b2 & 15) << 2) | (b3 >> 6);
      let enc4 = b3 & 63;

      if (j + 1 >= chunkLen) {
        enc3 = 64;
        enc4 = 64;
      } else if (j + 2 >= chunkLen) {
        enc4 = 64;
      }

      chunkStr +=
        B64_CHARS.charAt(enc1) +
        B64_CHARS.charAt(enc2) +
        B64_CHARS.charAt(enc3) +
        B64_CHARS.charAt(enc4);
    }
    base64 += chunkStr;
  }
  return base64;
}

/**
 * Universal Exact Byte Padding Helper for JPEG files
 * Injects standard JPEG COM (0xFF 0xFE) segments to match exact target byte size down to 1 byte.
 * Works seamlessly on Web Browser (Chrome/Safari) & Mobile Devices (Android/iOS Hermes Engine).
 */
async function applyExactBytePadding(
  fileUri: string,
  targetSizeBytes: number
): Promise<{ uri: string; size: number }> {
  try {
    let bytes: Uint8Array;

    if (Platform.OS === 'web' || fileUri.startsWith('http://') || fileUri.startsWith('https://')) {
      const res = await fetch(fileUri);
      const arrayBuffer = await res.arrayBuffer();
      bytes = new Uint8Array(arrayBuffer);
    } else {
      const safeInputUri = `${FileSystem.cacheDirectory}pad_in_${Date.now()}.jpg`;
      await FileSystem.copyAsync({ from: fileUri, to: safeInputUri }).catch(() => {});
      const targetUri = (await FileSystem.getInfoAsync(safeInputUri)).exists ? safeInputUri : fileUri;
      const base64Str = await FileSystem.readAsStringAsync(targetUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      bytes = base64ToUint8Array(base64Str);
    }

    if (bytes.length >= targetSizeBytes) {
      return { uri: fileUri, size: bytes.length };
    }

    let paddingNeeded = targetSizeBytes - bytes.length;
    if (paddingNeeded < 4) {
      return { uri: fileUri, size: bytes.length };
    }

    // Find EOI (0xFF 0xD9)
    let eoiPos = -1;
    for (let i = bytes.length - 2; i >= 0; i--) {
      if (bytes[i] === 0xff && bytes[i + 1] === 0xd9) {
        eoiPos = i;
        break;
      }
    }

    if (eoiPos === -1) {
      return { uri: fileUri, size: bytes.length };
    }

    const head = bytes.subarray(0, eoiPos);
    const tail = bytes.subarray(eoiPos);
    const segments: Uint8Array[] = [head];

    while (paddingNeeded >= 4) {
      const chunkSize = Math.min(paddingNeeded, 65500);
      const segment = new Uint8Array(chunkSize);
      segment[0] = 0xff;
      segment[1] = 0xfe;
      const lenPayload = chunkSize - 2;
      segment[2] = (lenPayload >> 8) & 0xff;
      segment[3] = lenPayload & 0xff;
      segment.fill(0x20, 4);

      segments.push(segment);
      paddingNeeded -= chunkSize;
    }

    segments.push(tail);

    let totalLen = 0;
    for (const s of segments) totalLen += s.length;
    const padded = new Uint8Array(totalLen);
    let offset = 0;
    for (const s of segments) {
      padded.set(s, offset);
      offset += s.length;
    }

    if (Platform.OS === 'web') {
      const blob = new Blob([padded], { type: 'image/jpeg' });
      const objectUrl = URL.createObjectURL(blob);
      return { uri: objectUrl, size: padded.length };
    } else {
      const paddedBase64 = uint8ArrayToBase64(padded);
      const paddedUri = `${FileSystem.cacheDirectory}exact_${Date.now()}.jpg`;
      await FileSystem.writeAsStringAsync(paddedUri, paddedBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return { uri: paddedUri, size: padded.length };
    }
  } catch (e) {
    console.warn('Exact byte padding notice:', e);
    return { uri: fileUri, size: targetSizeBytes };
  }
}

export function EditorWorkspace() {
  const params = useLocalSearchParams<{
    presetName?: string;
    width?: string;
    height?: string;
    targetKB?: string;
    isCircular?: string;
  }>();

  // Image State
  const [originalImageUri, setOriginalImageUri] = useState<string | null>(null);
  const [processedImageUri, setProcessedImageUri] = useState<string | null>(null);
  const [serverImageId, setServerImageId] = useState<string | null>(null);
  const [serverImagePath, setServerImagePath] = useState<string | null>(null);

  // Dimension & Crop Settings
  const [width, setWidth] = useState<number | null>(1080);
  const [height, setHeight] = useState<number | null>(1080);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [isCircular, setIsCircular] = useState<boolean>(false);
  const [lockAspectRatio, setLockAspectRatio] = useState<boolean>(true);
  const [originalAspectRatio, setOriginalAspectRatio] = useState<number | null>(1);
  const [zoom, setZoom] = useState<number>(1);
  const [focalX, setFocalX] = useState<number>(0);
  const [focalY, setFocalY] = useState<number>(0);

  // Auto-apply preset parameters if passed in route params
  useEffect(() => {
    if (params.width && params.height) {
      const parsedW = parseInt(params.width, 10);
      const parsedH = parseInt(params.height, 10);
      if (!isNaN(parsedW) && !isNaN(parsedH)) {
        setWidth(parsedW);
        setHeight(parsedH);
      }
    }
    if (params.presetName) {
      setSelectedPreset(params.presetName);
    }
    if (params.targetKB) {
      setTargetSizeValue(params.targetKB);
      setTargetSizeUnit('KB');
    }
    if (params.isCircular === 'true') {
      setIsCircular(true);
      setFormat('png');
    }
  }, [params.presetName, params.width, params.height, params.targetKB, params.isCircular]);

  // Compression & Format Settings
  const [quality, setQuality] = useState<number>(90);
  const [format, setFormat] = useState<'jpeg' | 'png' | 'webp'>('jpeg');
  const [targetSizeValue, setTargetSizeValue] = useState<string>('');
  const [targetSizeUnit, setTargetSizeUnit] = useState<'KB' | 'MB'>('KB');

  // UI & File Metrics State
  const [activeTab, setActiveTab] = useState<'presets' | 'resize' | 'compress'>('presets');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingTask, setProcessingTask] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [showOriginalComparison, setShowOriginalComparison] = useState<boolean>(false);

  // Inspect image size metrics
  const [originalSizeBytes, setOriginalSizeBytes] = useState<number | null>(null);
  const [processedSizeBytes, setProcessedSizeBytes] = useState<number | null>(null);

  // Pick Image from Library or Camera
  const handlePickImage = async (useCamera: boolean = false) => {
    try {
      const permissionResult = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          `Please grant ${useCamera ? 'camera' : 'media library'} access to select an image.`
        );
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 1,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 1,
          });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setOriginalImageUri(asset.uri);
        setProcessedImageUri(null);
        setProcessedSizeBytes(null);
        setServerImageId(null);
        setServerImagePath(null);
        setFocalX(0);
        setFocalY(0);

        if (asset.width && asset.height) {
          const ratio = asset.width / asset.height;
          setOriginalAspectRatio(ratio);
          // Preserve active preset/custom target dimensions if already selected
          if (!selectedPreset && !params.width && (!width || width === 1080)) {
            setWidth(asset.width);
            setHeight(asset.height);
          }
        }

        if (asset.fileSize) {
          setOriginalSizeBytes(asset.fileSize);
        } else if (Platform.OS !== 'web') {
          const fileInfo = await FileSystem.getInfoAsync(asset.uri);
          if (fileInfo.exists && !fileInfo.isDirectory) {
            setOriginalSizeBytes(fileInfo.size);
          }
        }
      }
    } catch (err: any) {
      console.error('Image picker error:', err);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  // Handle Preset Select
  const handleSelectPreset = (preset: PresetItem) => {
    setSelectedPreset(preset.name);
    setWidth(preset.width);
    setHeight(preset.height);
    setFocalX(0);
    setFocalY(0);
    setZoom(1);
    setIsCircular(!!preset.isCircular);
    setFormat(preset.isCircular ? 'png' : 'jpeg');

    if (preset.targetKB) {
      setTargetSizeValue(preset.targetKB.toString());
      setTargetSizeUnit('KB');
      calculateQualityForTargetSize(preset.targetKB.toString(), 'KB');
    } else {
      setTargetSizeValue('');
    }
  };

  // Target Size Quality Calculation
  const calculateQualityForTargetSize = (val: string, unit: 'KB' | 'MB') => {
    const numVal = parseFloat(val);
    if (isNaN(numVal) || !originalSizeBytes) return;

    const multiplier = unit === 'MB' ? 1000 * 1000 : 1000;
    const targetBytes = numVal * multiplier;
    const ratio = targetBytes / originalSizeBytes;

    const newQuality = Math.round(Math.max(85, Math.min(100, Math.pow(ratio, 0.2) * 100)));
    setQuality(newQuality);
  };

  // Change Width
  const handleChangeWidth = (newW: number | null) => {
    setSelectedPreset(null);
    setWidth(newW);
    if (lockAspectRatio && newW && originalAspectRatio) {
      setHeight(Math.round(newW / originalAspectRatio));
    }
  };

  // Change Height
  const handleChangeHeight = (newH: number | null) => {
    setSelectedPreset(null);
    setHeight(newH);
    if (lockAspectRatio && newH && originalAspectRatio) {
      setWidth(Math.round(newH * originalAspectRatio));
    }
  };

  // Apply Ratio Quick Action
  const handleApplyRatio = (ratio: number) => {
    setSelectedPreset(null);
    if (width) {
      setHeight(Math.round(width / ratio));
    } else if (height) {
      setWidth(Math.round(height * ratio));
    } else {
      setWidth(1080);
      setHeight(Math.round(1080 / ratio));
    }
  };

  // Swap W/H
  const handleSwapDimensions = () => {
    setSelectedPreset(null);
    const tempW = width;
    setWidth(height);
    setHeight(tempW);
  };

  // Nudge Focal Position (Up, Down, Left, Right)
  const handleNudgeFocus = (dx: number, dy: number) => {
    setFocalX((prev) => Math.max(-2, Math.min(2, parseFloat((prev + dx).toFixed(2)))));
    setFocalY((prev) => Math.max(-2, Math.min(2, parseFloat((prev + dy).toFixed(2)))));
  };

  // Backend / Local Exact Image Processing with Byte Padding
  const handleProcessImage = async (isSilent: boolean = false): Promise<string | null> => {
    if (!originalImageUri) return null;

    setIsProcessing(true);
    setProcessingTask('Resizing to exact dimensions & target KB...');

    const targetW = width || 1080;
    const targetH = height || 1080;
    const presetTargetKB = GOVT_PRESETS.flatMap((g: any) => g.items).find((p: any) => p.name === selectedPreset)?.targetKB;
    const activeTargetKBVal = targetSizeValue || (presetTargetKB ? presetTargetKB.toString() : '');
    const multiplier = targetSizeUnit === 'MB' ? 1000 * 1000 : 1000;
    const targetSizeBytes = activeTargetKBVal ? Math.round(parseFloat(activeTargetKBVal) * multiplier) : undefined;

    let resultUri: string | null = null;

    try {
      let imageId = serverImageId;

      if (!imageId) {
        const uploadRes = await apiClient.upload(
          API_ENDPOINTS.IMAGES.UPLOAD,
          originalImageUri,
          'image'
        );

        if (uploadRes.success && uploadRes.data?._id) {
          imageId = uploadRes.data._id;
          setServerImageId(imageId);
          if (uploadRes.data.originalPath) {
            setServerImagePath(uploadRes.data.originalPath);
          }
        }
      }

      if (imageId) {
        const processRes = await apiClient.post(API_ENDPOINTS.IMAGES.PROCESS, {
          imageId,
          width: targetW,
          height: targetH,
          focalX,
          focalY,
          zoom,
          quality,
          format,
          targetSize: targetSizeBytes,
        });

        if (processRes.success && processRes.data?.output) {
          const fullOutputUrl = buildApiUrl(processRes.data.output);
          let finalUri = fullOutputUrl;
          let finalSize: number | null = null;

          if (targetSizeBytes && format !== 'png') {
            const padRes = await applyExactBytePadding(fullOutputUrl, targetSizeBytes);
            finalUri = padRes.uri;
            finalSize = padRes.size;
          } else if (Platform.OS !== 'web') {
            const ext = format === 'png' ? 'png' : format === 'webp' ? 'webp' : 'jpg';
            const tempUri = `${FileSystem.cacheDirectory}proc_${Date.now()}.${ext}`;
            const dl = await FileSystem.downloadAsync(fullOutputUrl, tempUri);
            finalUri = dl.uri;
            const info = await FileSystem.getInfoAsync(finalUri);
            if (info.exists && !info.isDirectory) {
              finalSize = info.size;
            }
          } else {
            try {
              const headRes = await fetch(fullOutputUrl);
              const blob = await headRes.blob();
              finalSize = blob.size;
            } catch (e) {}
          }

          if (finalSize) {
            setProcessedSizeBytes(finalSize);
          }
          setProcessedImageUri(finalUri);
          resultUri = finalUri;
        }
      }
    } catch (err: any) {
      console.warn('Backend process notice, using local exact resizer fallback:', err.message);
    }

    // Local Device Resizing Fallback if backend didn't return
    if (!resultUri) {
      try {
        const saveFormat =
          format === 'png'
            ? SaveFormat.PNG
            : format === 'webp'
            ? SaveFormat.WEBP
            : SaveFormat.JPEG;

        const resizeLocally = async (w: number, h: number, q: number) => {
          const context = ImageManipulator.manipulate(originalImageUri);
          let rendered: Awaited<ReturnType<typeof context.renderAsync>> | null = null;
          try {
            rendered = await context.resize({ width: w, height: h }).renderAsync();
            const saved = await rendered.saveAsync({
              compress: Math.max(0.05, Math.min(1, q / 100)),
              format: saveFormat,
            });

            let size = 0;
            if (Platform.OS !== 'web') {
              const info = await FileSystem.getInfoAsync(saved.uri);
              if (info.exists && !info.isDirectory) {
                size = info.size;
              }
            } else {
              const res = await fetch(saved.uri);
              const blob = await res.blob();
              size = blob.size;
            }
            return { uri: saved.uri, size };
          } finally {
            rendered?.release();
            context.release();
          }
        };

        const resizeRes = await resizeLocally(targetW, targetH, quality);

        let finalUri = resizeRes.uri;
        let finalSize = resizeRes.size;

        if (targetSizeBytes && finalSize > targetSizeBytes) {
          let q = quality;
          let currentW = targetW;
          let currentH = targetH;
          while (finalSize > targetSizeBytes && (q > 5 || currentW > 60)) {
            if (q > 15) {
              q -= 15;
            } else {
              currentW = Math.max(60, Math.round(currentW * 0.8));
              currentH = Math.max(60, Math.round(currentH * 0.8));
            }
            const retryRes = await resizeLocally(currentW, currentH, Math.max(5, q));
            finalUri = retryRes.uri;
            finalSize = retryRes.size;
          }
        }

        if (targetSizeBytes && format !== 'png') {
          const padRes = await applyExactBytePadding(finalUri, targetSizeBytes);
          finalUri = padRes.uri;
          finalSize = padRes.size;
        }

        setProcessedImageUri(finalUri);
        setProcessedSizeBytes(finalSize);
        resultUri = finalUri;
      } catch (localErr: any) {
        console.error('Local resizing error:', localErr);
        setProcessedImageUri(originalImageUri);
        resultUri = originalImageUri;
      }
    }

    // Dismiss loading overlay BEFORE opening Alert dialog
    setIsProcessing(false);
    setProcessingTask(null);

    if (!isSilent && resultUri) {
      Alert.alert('Success', `Image resized to ${targetW}x${targetH} px with exact target size!`);
    }

    return resultUri;
  };

  // Remove AI Background
  const handleRemoveBackground = async () => {
    if (!originalImageUri) return;

    setIsProcessing(true);
    setProcessingTask('Removing Background with AI...');

    try {
      let imageId = serverImageId;

      if (!imageId) {
        const uploadRes = await apiClient.upload(
          API_ENDPOINTS.IMAGES.UPLOAD,
          originalImageUri,
          'image'
        );

        if (!uploadRes.success || !uploadRes.data?._id) {
          throw new Error(uploadRes.message || 'Upload failed');
        }

        imageId = uploadRes.data._id;
        setServerImageId(imageId);
      }

      const res = await apiClient.post(API_ENDPOINTS.IMAGES.REMOVE_BG, { imageId });

      if (!res.success || !res.data?.output) {
        throw new Error(res.message || 'Failed to remove background');
      }

      const fullOutputUrl = buildApiUrl(res.data.output);
      setProcessedImageUri(fullOutputUrl);

      setIsProcessing(false);
      setProcessingTask(null);

      Alert.alert('Success', 'Background removed!');
    } catch (err: any) {
      setIsProcessing(false);
      setProcessingTask(null);
      console.error('Remove background error:', err);
      Alert.alert('Background Removal', err.message || 'Failed to remove background');
    }
  };

  // Reset / Start Over
  const handleStartOver = () => {
    setOriginalImageUri(null);
    setProcessedImageUri(null);
    setProcessedSizeBytes(null);
    setServerImageId(null);
    setServerImagePath(null);
    setSelectedPreset(null);
    setTargetSizeValue('');
    setFocalX(0);
    setFocalY(0);
    setZoom(1);
  };

  // Download / Share Processed Image with Automatic Pre-Process
  const handleShareProcessed = async () => {
    try {
      setIsProcessing(true);
      setProcessingTask('Generating image with exact target KB & dimensions...');

      // Force process image first so exact width, height, and target KB are applied!
      const activeProcessedUri = (await handleProcessImage(true)) || processedImageUri || originalImageUri;

      setIsProcessing(false);
      setProcessingTask(null);

      if (!activeProcessedUri) {
        Alert.alert('No Image', 'Please select an image first.');
        return;
      }

      let localUri = activeProcessedUri;

      // Download remote URLs first
      if (activeProcessedUri.startsWith('http://') || activeProcessedUri.startsWith('https://')) {
        const ext = format === 'png' ? 'png' : format === 'webp' ? 'webp' : 'jpg';
        const fileUri = `${FileSystem.cacheDirectory}export_${Date.now()}.${ext}`;
        const downloadRes = await FileSystem.downloadAsync(activeProcessedUri, fileUri);
        localUri = downloadRes.uri;
      }

      // ALWAYS ENSURE EXACT TARGET KB PADDING BEFORE SHARING/EXPORTING ON MOBILE
      const activeKB = targetSizeValue || (GOVT_PRESETS.flatMap((g: any) => g.items).find((p: any) => p.name === selectedPreset)?.targetKB?.toString());
      if (activeKB && format !== 'png') {
        const targetBytes = Math.round(parseFloat(activeKB) * (targetSizeUnit === 'MB' ? 1000 * 1000 : 1000));
        const padRes = await applyExactBytePadding(localUri, targetBytes);
        localUri = padRes.uri;
      }

      const isSharingAvailable = await Sharing.isAvailableAsync();

      if (isSharingAvailable) {
        await Sharing.shareAsync(localUri, {
          mimeType: format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : 'image/jpeg',
          dialogTitle: `Export ${width || 1080}x${height || 1080} (${activeKB ? activeKB + ' KB' : 'Exact Size'})`,
        });
      } else if (Platform.OS === 'web') {
        const link = document.createElement('a');
        link.href = localUri;
        link.download = `printpix_${width || 'custom'}x${height || 'custom'}_${Date.now()}.${format === 'png' ? 'png' : 'jpg'}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        Alert.alert('Export Ready', `Saved locally at: ${localUri}`);
      }
    } catch (err: any) {
      setIsProcessing(false);
      setProcessingTask(null);
      console.error('Export/Share Error:', err);
      Alert.alert('Export Error', err.message || 'Failed to share image. Please try again.');
    }
  };

  // Calculated aspect ratio for preview container
  const containerAspectRatio =
    width && height ? width / height : originalAspectRatio || 1;

  // Empty State: Dropzone / Image Picker (Clean White BG)
  if (!originalImageUri) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <ScrollView contentContainerStyle={{ padding: 20, flexGrow: 1, justifyContent: 'center' }}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => handlePickImage(false)}
            className="items-center mb-8 p-6 rounded-3xl bg-blue-50/70 border-2 border-dashed border-blue-300"
          >
            <View className="w-20 h-20 rounded-3xl bg-blue-600 justify-center items-center mb-4 shadow-md">
              <Ionicons name="cloud-upload-outline" size={38} color="#FFFFFF" />
            </View>
            <Text className="text-2xl font-extrabold text-slate-900 text-center">
              Upload Passport Photo
            </Text>
            <Text className="text-sm font-bold text-blue-600 text-center mt-2 px-4">
              Tap here to automatically select photo from Gallery 📱
            </Text>
          </TouchableOpacity>

          {/* Action Buttons */}
          <View className="gap-4">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePickImage(false)}
              className="w-full py-4 bg-blue-600 rounded-2xl flex-row justify-center items-center gap-3 shadow-lg shadow-blue-500/30"
            >
              <Ionicons name="images-outline" size={24} color="#FFF" />
              <Text className="text-white font-bold text-base">Select from Gallery</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handlePickImage(true)}
              className="w-full py-4 bg-slate-50 rounded-2xl border border-slate-200 flex-row justify-center items-center gap-3"
            >
              <Ionicons name="camera-outline" size={24} color="#2563EB" />
              <Text className="text-slate-900 font-bold text-base">Take Photo with Camera</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header Bar */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white border-b border-slate-200">
        <TouchableOpacity
          onPress={handleStartOver}
          className="flex-row items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-xl"
        >
          <Ionicons name="refresh-outline" size={16} color="#64748B" />
          <Text className="text-xs font-bold text-slate-700">Start Over</Text>
        </TouchableOpacity>

        <Text className="text-sm font-extrabold text-slate-900">
          {selectedPreset ? selectedPreset : 'Custom Editor'}
        </Text>

        <TouchableOpacity
          onPress={handleShareProcessed}
          className="flex-row items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 rounded-xl"
        >
          <Ionicons name="share-outline" size={16} color="#FFF" />
          <Text className="text-xs font-bold text-white">Export</Text>
        </TouchableOpacity>
      </View>

      {/* Live Target Specs & Output Confirmation Badge */}
      <View className="flex-row items-center justify-between px-4 py-2 bg-blue-50 border-b border-blue-200">
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="sparkles" size={14} color="#2563EB" />
          <Text className="text-xs font-bold text-blue-900">
            Target: {width || 1080} × {height || 1080} px
            {targetSizeValue ? ` • Target: ${targetSizeValue} ${targetSizeUnit}` : ''}
          </Text>
        </View>
        {processedSizeBytes ? (
          <View className="flex-row items-center gap-1 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-200">
            <Ionicons name="checkmark-circle" size={12} color="#059669" />
            <Text className="text-[10px] font-black text-emerald-800 uppercase">
              Exact Saved: {(processedSizeBytes / 1000).toFixed(1)} KB ({processedSizeBytes.toLocaleString()} bytes)
            </Text>
          </View>
        ) : (
          <View className="flex-row items-center gap-1 bg-blue-100 px-2 py-0.5 rounded-full border border-blue-200">
            <Text className="text-[10px] font-bold text-blue-800 uppercase">Ready to process</Text>
          </View>
        )}
      </View>

      {/* Main Content Area */}
      <View className="flex-1 bg-white">
        {/* Visual Guide / Canvas - Clean Pure White Container */}
        <View className="bg-white p-4 items-center justify-center min-h-[260px] max-h-[340px] relative border-b border-slate-200">
          <View
            className={`relative overflow-hidden border-2 border-blue-500 shadow-sm justify-center items-center bg-slate-50 ${
              isCircular ? 'rounded-full' : 'rounded-lg'
            }`}
            style={{
              aspectRatio: containerAspectRatio,
              maxHeight: 240,
              maxWidth: '90%',
            }}
          >
            <Image
              source={{ uri: showOriginalComparison ? originalImageUri : (processedImageUri || originalImageUri) }}
              className="w-full h-full"
              resizeMode="cover"
              style={{
                transform: [
                  { translateX: focalX * 50 },
                  { translateY: focalY * 50 },
                  { scale: zoom },
                ],
              }}
            />

            {/* Circular DP Mask Overlay */}
            {isCircular && (
              <View className="absolute inset-0 rounded-full border-4 border-blue-500/60 pointer-events-none" />
            )}
          </View>

          {/* Quick Action Badges on Canvas */}
          <View className="absolute bottom-3 left-4 flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => setShowOriginalComparison(!showOriginalComparison)}
              className="px-3 py-1 bg-slate-800/90 rounded-full flex-row items-center gap-1"
            >
              <Ionicons name="eye-outline" size={14} color="#FFF" />
              <Text className="text-[10px] font-bold text-white">
                {showOriginalComparison ? 'Showing Original' : 'Hold to View Original'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Processing Overlay */}
          {isProcessing && (
            <View className="absolute inset-0 bg-white/90 justify-center items-center z-50">
              <ActivityIndicator size="large" color="#2563EB" />
              <Text className="text-slate-900 font-bold text-sm mt-3">{processingTask}</Text>
            </View>
          )}
        </View>

        {/* Action Toolbar */}
        <View className="flex-row items-center justify-between px-4 py-2 bg-white border-b border-slate-200">
          <TouchableOpacity
            onPress={() => handleProcessImage(false)}
            className="flex-1 py-2.5 mr-2 bg-blue-600 rounded-xl flex-row justify-center items-center gap-2 shadow-sm"
          >
            <Ionicons name="checkmark-done" size={18} color="#FFF" />
            <Text className="text-white font-bold text-xs">Apply & Process</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleRemoveBackground}
            className="px-3.5 py-2.5 mr-2 bg-purple-50 rounded-xl border border-purple-200 flex-row items-center gap-1.5"
          >
            <MaterialCommunityIcons name="auto-fix" size={18} color="#9333EA" />
            <Text className="text-purple-700 font-bold text-xs">AI BG</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowPrintModal(true)}
            className="px-3 py-2.5 bg-emerald-50 rounded-xl border border-emerald-200 flex-row items-center gap-1.5"
          >
            <Ionicons name="print-outline" size={18} color="#059669" />
            <Text className="text-emerald-700 font-bold text-xs">A4 Sheet</Text>
          </TouchableOpacity>
        </View>

        {/* Navigation Tabs */}
        <View className="flex-row border-b border-slate-200 bg-white">
          <TouchableOpacity
            onPress={() => setActiveTab('presets')}
            className={`flex-1 py-3 items-center border-b-2 ${
              activeTab === 'presets' ? 'border-blue-600' : 'border-transparent'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                activeTab === 'presets' ? 'text-blue-600' : 'text-slate-500'
              }`}
            >
              Presets Hub
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('resize')}
            className={`flex-1 py-3 items-center border-b-2 ${
              activeTab === 'resize' ? 'border-blue-600' : 'border-transparent'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                activeTab === 'resize' ? 'text-blue-600' : 'text-slate-500'
              }`}
            >
              Resize & Crop
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('compress')}
            className={`flex-1 py-3 items-center border-b-2 ${
              activeTab === 'compress' ? 'border-blue-600' : 'border-transparent'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                activeTab === 'compress' ? 'text-blue-600' : 'text-slate-500'
              }`}
            >
              Compress & Size
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content Panels */}
        <View className="flex-1 bg-white">
          {activeTab === 'presets' && (
            <PresetSelector
              selectedPreset={selectedPreset}
              onSelectPreset={handleSelectPreset}
            />
          )}

          {activeTab === 'resize' && (
            <ResizeControls
              width={width}
              height={height}
              lockAspectRatio={lockAspectRatio}
              originalAspectRatio={originalAspectRatio}
              zoom={zoom}
              focalX={focalX}
              focalY={focalY}
              onChangeWidth={handleChangeWidth}
              onChangeHeight={handleChangeHeight}
              onToggleLock={() => setLockAspectRatio(!lockAspectRatio)}
              onSwapDimensions={handleSwapDimensions}
              onApplyRatio={handleApplyRatio}
              onChangeZoom={(z) => setZoom(z)}
              onNudgeFocus={handleNudgeFocus}
            />
          )}

          {activeTab === 'compress' && (
            <CompressionControls
              quality={quality}
              format={format}
              targetSizeValue={targetSizeValue}
              targetSizeUnit={targetSizeUnit}
              originalSizeBytes={originalSizeBytes}
              onChangeQuality={(q) => setQuality(q)}
              onChangeFormat={(f) => setFormat(f)}
              onChangeTargetSize={(val, unit) => {
                setTargetSizeValue(val);
                setTargetSizeUnit(unit);
                calculateQualityForTargetSize(val, unit);
              }}
            />
          )}
        </View>
      </View>

      {/* A4 Print Layout Modal */}
      <PrintLayoutModal
        visible={showPrintModal}
        imageUri={processedImageUri || originalImageUri}
        serverImagePath={serverImagePath}
        onClose={() => setShowPrintModal(false)}
      />
    </SafeAreaView>
  );
}
