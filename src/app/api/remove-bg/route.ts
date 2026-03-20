import { NextRequest, NextResponse } from "next/server";

const REMOVE_BG_API_URL = "https://api.remove.bg/v1.0/removebg";
const API_KEY = process.env.REMOVE_BG_API_KEY || "";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get("image") as File | null;

    if (!imageFile) {
      return NextResponse.json(
        { error: "No image provided" },
        { status: 400 }
      );
    }

    // 将 File 转换为 ArrayBuffer
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 调用 remove.bg API
    const response = await fetch(REMOVE_BG_API_URL, {
      method: "POST",
      headers: {
        "X-Api-Key": API_KEY,
      },
      body: createFormData(buffer, imageFile.name),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: errorText || "API request failed" },
        { status: response.status }
      );
    }

    // 返回处理后的图片
    const resultBuffer = await response.arrayBuffer();

    return new NextResponse(resultBuffer, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": 'attachment; filename="removed-bg.png"',
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Error processing image:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// 辅助函数：创建 FormData
function createFormData(buffer: Buffer, filename: string) {
  const boundary = "----FormBoundary" + Math.random().toString(36).substring(2);

  const parts: Buffer[] = [];

  // image 文件部分
  parts.push(Buffer.from(`--${boundary}\r\n`));
  parts.push(
    Buffer.from(
      `Content-Disposition: form-data; name="image_file"; filename="${filename}"\r\n`
    )
  );
  parts.push(Buffer.from(`Content-Type: ${getMimeType(filename)}\r\n\r\n`));
  parts.push(buffer);
  parts.push(Buffer.from("\r\n"));

  // output_format
  parts.push(Buffer.from(`--${boundary}\r\n`));
  parts.push(
    Buffer.from('Content-Disposition: form-data; name="format"\r\n\r\n')
  );
  parts.push(Buffer.from("png\r\n"));

  // 结束
  parts.push(Buffer.from(`--${boundary}--\r\n`));

  // 合并所有 parts
  return Buffer.concat(parts);
}

function getMimeType(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const mimeTypes: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  };
  return mimeTypes[ext || "jpg"] || "image/jpeg";
}
