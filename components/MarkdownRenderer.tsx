"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = (codeText: string, index: number) => {
    navigator.clipboard.writeText(codeText);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const renderFormattedText = (text: string) => {
    let parts: React.ReactNode[] = [text];

    // Inline code `code`
    const codeRegex = /`([^`]+)`/g;
    parts = parts.flatMap((part) => {
      if (typeof part !== "string") return part;
      const subParts: React.ReactNode[] = [];
      let lastIdx = 0;
      let match;
      while ((match = codeRegex.exec(part)) !== null) {
        if (match.index > lastIdx) {
          subParts.push(part.substring(lastIdx, match.index));
        }
        subParts.push(
          <code key={match.index} className="px-1.5 py-0.5 rounded text-sm bg-gray-100 text-red-700 font-mono font-semibold border border-gray-200">
            {match[1]}
          </code>
        );
        lastIdx = match.index + match[0].length;
      }
      if (lastIdx < part.length) {
        subParts.push(part.substring(lastIdx));
      }
      return subParts;
    });

    // Bold **text**
    parts = parts.flatMap((part) => {
      if (typeof part !== "string") return part;
      const boldRegex = /\*\*([^*]+)\*\*/g;
      const subParts: React.ReactNode[] = [];
      let lastIdx = 0;
      let match;
      while ((match = boldRegex.exec(part)) !== null) {
        if (match.index > lastIdx) {
          subParts.push(part.substring(lastIdx, match.index));
        }
        subParts.push(
          <strong key={match.index} className="font-bold text-black">
            {match[1]}
          </strong>
        );
        lastIdx = match.index + match[0].length;
      }
      if (lastIdx < part.length) {
        subParts.push(part.substring(lastIdx));
      }
      return subParts;
    });

    // Italic *text*
    parts = parts.flatMap((part) => {
      if (typeof part !== "string") return part;
      const italicRegex = /\*([^*]+)\*/g;
      const subParts: React.ReactNode[] = [];
      let lastIdx = 0;
      let match;
      while ((match = italicRegex.exec(part)) !== null) {
        if (match.index > lastIdx) {
          subParts.push(part.substring(lastIdx, match.index));
        }
        subParts.push(
          <em key={match.index} className="italic text-black">
            {match[1]}
          </em>
        );
        lastIdx = match.index + match[0].length;
      }
      if (lastIdx < part.length) {
        subParts.push(part.substring(lastIdx));
      }
      return subParts;
    });

    return parts;
  };

  // Split content by code blocks ```lang ... ```
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const sections: { type: "code" | "markdown"; content: string; lang?: string }[] = [];
  let lastIndex = 0;
  let codeMatch;

  while ((codeMatch = codeBlockRegex.exec(content)) !== null) {
    if (codeMatch.index > lastIndex) {
      sections.push({
        type: "markdown",
        content: content.substring(lastIndex, codeMatch.index),
      });
    }
    sections.push({
      type: "code",
      lang: codeMatch[1] || "text",
      content: codeMatch[2],
    });
    lastIndex = codeMatch.index + codeMatch[0].length;
  }

  if (lastIndex < content.length) {
    sections.push({
      type: "markdown",
      content: content.substring(lastIndex),
    });
  }

  return (
    <div className="gfg-article-content space-y-4">
      {sections.map((section, sIndex) => {
        if (section.type === "code") {
          return (
            <div key={sIndex} className="my-6 rounded-lg overflow-hidden border border-gray-300 bg-[#1e1e1e]">
              <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-[#3e3e3e] text-xs font-mono text-gray-300">
                <span className="uppercase font-bold tracking-wider">{section.lang}</span>
                <button
                  onClick={() => handleCopy(section.content, sIndex)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#3e3e3e] hover:bg-[#4e4e4e] text-white transition-colors"
                >
                  {copiedIndex === sIndex ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-green-400" />
                      <span className="text-green-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 text-sm font-mono overflow-x-auto text-[#d4d4d4] leading-relaxed m-0 bg-[#1e1e1e]">
                <code>{section.content}</code>
              </pre>
            </div>
          );
        }

        const lines = section.content.split("\n");
        return (
          <div key={sIndex} className="space-y-3">
            {lines.map((line, lIndex) => {
              const trimmed = line.trim();
              if (!trimmed) return null;

              if (trimmed.startsWith("### ")) {
                return (
                  <h3 key={lIndex} className="text-xl font-bold text-black pt-4 pb-1">
                    {renderFormattedText(trimmed.replace("### ", ""))}
                  </h3>
                );
              }

              if (trimmed.startsWith("## ")) {
                return (
                  <h2 key={lIndex} className="text-2xl font-bold text-black pt-6 pb-2 border-b border-gray-200">
                    {renderFormattedText(trimmed.replace("## ", ""))}
                  </h2>
                );
              }

              if (trimmed.startsWith("# ")) {
                return (
                  <h1 key={lIndex} className="text-3xl font-extrabold text-black pt-6 pb-2 border-b-2 border-gray-200">
                    {renderFormattedText(trimmed.replace("# ", ""))}
                  </h1>
                );
              }

              if (trimmed.startsWith("> ")) {
                return (
                  <blockquote key={lIndex} className="pl-4 border-l-4 border-blue-600 italic text-black bg-gray-50 py-2.5 my-4 rounded-r">
                    {renderFormattedText(trimmed.replace("> ", ""))}
                  </blockquote>
                );
              }

              if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                return (
                  <li key={lIndex} className="ml-6 list-disc text-black leading-relaxed font-normal">
                    {renderFormattedText(trimmed.substring(2))}
                  </li>
                );
              }

              if (/^\d+\.\s/.test(trimmed)) {
                return (
                  <li key={lIndex} className="ml-6 list-decimal text-black leading-relaxed font-normal">
                    {renderFormattedText(trimmed.replace(/^\d+\.\s/, ""))}
                  </li>
                );
              }

              return (
                <p key={lIndex} className="text-base sm:text-lg leading-relaxed text-black">
                  {renderFormattedText(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
