import React, { useEffect, useId, useState } from "react";
import { Layers } from "lucide-react";
import { usePluginCatalog } from "../domain/pluginCatalog";
import { getToolBrandMeta as resolveToolBrandMeta } from "../domain/toolRegistry";
import { isApiProviderToolId } from "../types/apiProvider";
import type { AdapterManifest } from "../types/qwitch";
import { ApiProviderIconByToolId } from "./ApiProviderIcon";

export { getToolBrandMeta, type ToolBrandMeta } from "../domain/toolRegistry";

/**
 * 尺寸刻度对齐 4px 栅格：16 / 24 / 36 / 44 px。
 * 圆角随尺寸递增，避免小尺寸出现过尖的 4px 圆角（这是「廉价感」的常见来源）。
 */
const SIZE_CLASSES: Record<"xs" | "sm" | "md" | "lg", string> = {
  xs: "h-4 w-4 rounded-inner",
  sm: "h-6 w-6 rounded-inner",
  md: "h-9 w-9 rounded-control",
  lg: "h-11 w-11 rounded-card",
};

export const ToolBrandIcon = React.memo(function ToolBrandIcon({
  toolId,
  adapters,
  size = "md",
  className = "",
  decorative = true,
}: {
  toolId: string;
  adapters?: AdapterManifest[];
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
  decorative?: boolean;
}) {
  // 订阅插件目录：安装/启停外部插件后图标与品牌信息同步刷新。
  usePluginCatalog();
  const meta = resolveToolBrandMeta(toolId, adapters);
  const sizeClass = SIZE_CLASSES[size];
  const [iconFailed, setIconFailed] = useState(false);
  const iconSrc = meta.icon;

  useEffect(() => {
    setIconFailed(false);
  }, [iconSrc]);

  // 自定义 API 厂商可以上传图标：优先渲染上传的图，缺失或加载失败时再退回
  // 预设字形 / 首字母标（旧实现无条件短路，导致 icon 字段存了却永远不显示）
  if (isApiProviderToolId(toolId) && (!iconSrc || iconFailed)) {
    return <ApiProviderIconByToolId toolId={toolId} size={size} className={className} />;
  }

  if (!iconSrc || iconFailed) {
    const FallbackIcon = Layers;
    return (
      <div
        aria-hidden={decorative || undefined}
        className={`inline-flex shrink-0 items-center justify-center bg-zinc-100 text-zinc-500 ring-1 ring-black/6 dark:bg-zinc-800/80 dark:text-zinc-400 dark:ring-white/10 ${sizeClass} ${className}`}
      >
        <FallbackIcon
          className={size === "xs" ? "h-2.5 w-2.5" : size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"}
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden={decorative || undefined}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-white shadow-xs ring-1 ring-black/8 dark:bg-zinc-900 dark:ring-white/12 ${sizeClass} ${className}`}
    >
      <img
        src={iconSrc}
        alt={decorative ? "" : meta.name}
        className="h-full w-full object-cover select-none"
        draggable={false}
        onError={() => setIconFailed(true)}
      />
    </div>
  );
});

export function NexusLogo({
  size = "md",
  bare = false,
}: {
  size?: "sm" | "md";
  /** 去掉外层底衬/描边，仅保留图形，用于折叠图标栏等场景 */
  bare?: boolean;
}) {
  // React useId 默认包含冒号（:r0:），作为 SVG url(#id) 引用时部分 WebKit 版本会解析失败
  const uid = useId().replace(/:/g, "");
  const bgId = `${uid}-anBg`;
  const box = size === "sm" ? "h-5 w-5" : "h-8 w-8";
  const bareBox = size === "sm" ? "h-5 w-5" : "h-7 w-7";
  return (
    <div
      className={
        bare
          ? `inline-flex shrink-0 items-center justify-center ${bareBox}`
          : `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-xs ring-1 ring-black/10 dark:ring-white/15 ${box}`
      }
      aria-hidden="true"
    >
      <svg viewBox="0 0 1024 1024" className="h-full w-full">
        <defs>
          <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAF9F5" />
            <stop offset="100%" stopColor="#F0EBE2" />
          </linearGradient>
        </defs>
        <rect width="1024" height="1024" rx="228" fill={`url(#${bgId})`} />
        <rect x="8" y="8" width="1008" height="1008" rx="222" fill="none" stroke="#1B1815" strokeOpacity="0.10" strokeWidth="8" />
        <g fill="none" strokeLinecap="round">
          <line x1="375" y1="262" x2="241" y2="734" stroke="#1B1815" strokeWidth="102" />
          <line x1="375" y1="262" x2="509" y2="734" stroke="#1B1815" strokeWidth="102" />
          <line x1="284.15" y1="582" x2="465.85" y2="582" stroke="#1B1815" strokeWidth="66" />
          <line x1="792" y1="262" x2="658" y2="734" stroke="#D97757" strokeWidth="102" />
        </g>
      </svg>
    </div>
  );
}
