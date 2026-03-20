"use client";

import { useState, useRef, ChangeEvent, DragEvent } from "react";

export default function Home() {
  const [originalImage, setOriginalImage] = useState<string>("");
  const [resultImage, setResultImage] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理文件选择
  const handleFileSelect = (file: File) => {
    if (!file.type.match(/image\/(jpeg|png|webp)/)) {
      setError("请上传 JPG、PNG 或 WEBP 格式的图片");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("文件大小不能超过 10MB");
      return;
    }

    setError("");
    const reader = new FileReader();
    reader.onload = (e) => {
      setOriginalImage(e.target?.result as string);
      setResultImage("");
    };
    reader.readAsDataURL(file);
  };

  // 点击上传
  const handleClick = () => {
    fileInputRef.current?.click();
  };

  // 文件输入变化
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 拖拽处理
  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 处理图片 - 调用 API
  const handleProcess = async () => {
    if (!originalImage) return;

    setIsProcessing(true);
    setError("");

    try {
      // 将 base64 转换为 Blob
      const response = await fetch(originalImage);
      const blob = await response.blob();
      const file = new File([blob], "image.jpg", { type: blob.type });

      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/remove-bg", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "处理失败");
      }

      const resultBlob = await res.blob();
      const resultUrl = URL.createObjectURL(resultBlob);
      setResultImage(resultUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "处理失败，请重试");
    } finally {
      setIsProcessing(false);
    }
  };

  // 下载图片
  const handleDownload = () => {
    if (!resultImage) return;

    const link = document.createElement("a");
    link.href = resultImage;
    link.download = "removed-bg.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8">
        {/* 标题 */}
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
          🖼️ 图片背景移除
        </h1>

        {/* 上传区域 */}
        <div
          className={`
            border-3 border-dashed rounded-xl p-8 text-center cursor-pointer
            transition-all duration-300 mb-6
            ${isDragging
              ? "border-indigo-500 bg-indigo-50"
              : "border-gray-300 hover:border-indigo-400 hover:bg-gray-50"
            }
          `}
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChange}
            className="hidden"
          />
          <div className="text-5xl mb-3">📁</div>
          <p className="text-gray-600 font-medium">
            点击或拖拽上传图片
          </p>
          <p className="text-gray-400 text-sm mt-1">
            支持 JPG、PNG、WEBP，最大 10MB
          </p>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}

        {/* 预览区域 */}
        {originalImage && (
          <div className="mb-6">
            <div className="grid grid-cols-2 gap-4">
              {/* 原图 */}
              <div className="text-center">
                <p className="text-gray-500 text-sm mb-2">原始图片</p>
                <div className="border rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={originalImage}
                    alt="Original"
                    className="w-full h-auto max-h-64 object-contain"
                  />
                </div>
              </div>

              {/* 结果图 */}
              <div className="text-center">
                <p className="text-gray-500 text-sm mb-2">移除背景后</p>
                <div className="border rounded-lg overflow-hidden bg-gray-100">
                  {resultImage ? (
                    <img
                      src={resultImage}
                      alt="Result"
                      className="w-full h-auto max-h-64 object-contain"
                      style={{
                        backgroundImage:
                          "repeating-conic-gradient(#ccc 0% 25%, transparent 0% 50%)",
                        backgroundSize: "20px 20px",
                      }}
                    />
                  ) : (
                    <div className="w-full h-64 flex items-center justify-center text-gray-400">
                      等待处理
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 处理按钮 */}
        <div className="flex gap-4">
          <button
            onClick={handleProcess}
            disabled={!originalImage || isProcessing}
            className={`
              flex-1 py-3 px-6 rounded-xl font-semibold text-white
              transition-all duration-200
              ${!originalImage || isProcessing
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 transform hover:-translate-y-0.5"
              }
            `}
          >
            {isProcessing ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                处理中...
              </span>
            ) : (
              "开始处理"
            )}
          </button>

          {/* 下载按钮 */}
          {resultImage && (
            <button
              onClick={handleDownload}
              className="py-3 px-6 rounded-xl font-semibold text-white bg-green-500 hover:bg-green-600 transition-all duration-200 transform hover:-translate-y-0.5"
            >
              下载 PNG
            </button>
          )}
        </div>

        {/* 页脚 */}
        <p className="text-center text-gray-400 text-sm mt-8">
          Powered by Next.js + Tailwind CSS + remove.bg
        </p>
      </div>
    </main>
  );
}
