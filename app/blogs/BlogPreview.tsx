"use client";

import React from "react";
import Image from "next/image";
import type { Blog, BlogBlock } from "../lib/blog-types";

export type BlogPreviewProps = {
  blog: Blog;
  device: "desktop" | "mobile";
};

// Función simple para parsear Markdown básico (solo negritas con **)
function parseMarkdown(text: string): React.ReactNode {
  if (!text) return text;
  
  // Reemplazar **texto** con <strong>texto</strong>
  return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
}

function renderBlock(block: BlogBlock, index: number) {
  if (block.type === "subtitle") {
    const style: React.CSSProperties = {
      color: block.style?.color,
      fontSize: block.style?.fontSize,
      fontWeight: (block.style?.fontWeight as any) || "600",
      textDecoration: block.style?.textDecoration,
    };
    return (
      <h2
        key={block.id || index}
        className="font-semibold mt-8 mb-4 text-slate-900 dark:text-white scroll-m-20"
        style={style}
        dangerouslySetInnerHTML={{ __html: parseMarkdown(block.text || "") }}
      />
    );
  }
  
  if (block.type === "paragraph") {
    const style: React.CSSProperties = {
      color: block.style?.color,
      fontSize: block.style?.fontSize,
      paddingBlock: block.style?.paddingBlock,
      backgroundColor: block.style?.backgroundColor,
    };
    return (
      <p
        key={block.id || index}
        className="text-base leading-7 mb-6 text-slate-700 dark:text-slate-300"
        style={style}
        dangerouslySetInnerHTML={{ __html: parseMarkdown(block.text || "") }}
      />
    );
  }
  
  if (block.type === "image") {
    const style: React.CSSProperties = {
      borderRadius: block.style?.borderRadius,
      padding: block.style?.paddingBlock,
    };
    return (
      <figure
        key={block.id || index}
        className="my-8 flex flex-col items-center"
        style={style}
      >
        {block.url && (
          <Image
            src={block.url}
            alt={block.alt || "Imagen del blog"}
            width={800}
            height={400}
            className="w-full rounded-lg max-h-96 object-cover shadow-md"
            sizes="(max-width: 768px) 100vw, 800px"
            loading="lazy"
          />
        )}
        {block.caption && (
          <figcaption className="mt-3 text-sm text-slate-500 dark:text-slate-400 text-center">
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  if (block.type === "video") {
    const style: React.CSSProperties = {
      borderRadius: block.style?.borderRadius,
      padding: block.style?.paddingBlock,
    };
    
    // Verificar si es una URL de YouTube (cualquier formato)
    const isYouTube = block.url && (
      block.url.includes('youtube.com') || 
      block.url.includes('youtu.be')
    );
    
    // Si es YouTube pero no está en formato embed, convertirlo
    let youtubeEmbedUrl = block.url;
    if (isYouTube && !block.url.includes('/embed/')) {
      const videoIdMatch = block.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
      if (videoIdMatch) {
        youtubeEmbedUrl = `https://www.youtube.com/embed/${videoIdMatch[1]}`;
      }
    }
    
    // Agregar parámetros para evitar bloqueos de YouTube
    if (isYouTube) {
      const separator = youtubeEmbedUrl.includes('?') ? '&' : '?';
      youtubeEmbedUrl += `${separator}rel=0&modestbranding=1`;
    }
    
    return (
      <figure
        key={block.id || index}
        className="my-8 flex flex-col items-center"
        style={style}
      >
        {block.url && (
          <div className="w-full rounded-lg shadow-md overflow-hidden">
            {isYouTube ? (
              // YouTube embed
              <div className="relative" style={{ paddingBottom: '56.25%' }}>
                <iframe
                  src={youtubeEmbedUrl}
                  title="Video de YouTube"
                  className="absolute top-0 left-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              // Video normal
              <video
                src={block.url}
                controls
                className="w-full"
                style={{ maxHeight: '600px', objectFit: 'contain' }}
                preload="metadata"
              />
            )}
          </div>
        )}
        {block.caption && (
          <figcaption className="mt-3 text-sm text-slate-500 dark:text-slate-400 text-center">
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return null;
}

export default function BlogPreview({ blog, device }: BlogPreviewProps) {
  const wrapperClass =
    device === "mobile"
      ? "w-[390px] max-w-full mx-auto px-4 py-8"
      : "w-full max-w-3xl mx-auto px-4 py-12 lg:px-0";

  return (
    <article className={wrapperClass}>
      <header className="mb-12 border-b border-slate-200 dark:border-slate-800 pb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-slate-900 dark:text-white leading-tight">
          {blog.title || "(Sin título)"}
        </h1>
        {blog.description && (
          <p className="text-lg text-slate-600 dark:text-slate-400">
            {blog.description}
          </p>
        )}
      </header>
      
      <section className="prose prose-sm md:prose-base dark:prose-invert max-w-none">
        {Array.isArray(blog.blocks) && blog.blocks.length > 0 ? (
          blog.blocks.map(renderBlock)
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-500 dark:text-slate-400">
              No hay contenido disponible en este blog.
            </p>
          </div>
        )}
      </section>
    </article>
  );
}

