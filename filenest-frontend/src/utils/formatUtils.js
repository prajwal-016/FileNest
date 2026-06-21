export const formatBytes = (bytes) => {
  const numBytes = Number(bytes);
  if (isNaN(numBytes) || numBytes <= 0) return "0 KB";

  // If less than 1MB (1048576 bytes), show in KB. Else show in MB.
  if (numBytes < 1048576) {
    return (numBytes / 1024.0).toFixed(2) + " KB";
  } else {
    return (numBytes / 1048576.0).toFixed(2) + " MB";
  }
};
