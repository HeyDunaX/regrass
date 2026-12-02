import React from 'react'

import { cn } from '@/lib/utils'

type LexicalNode = {
  type?: string
  tag?: string
  listType?: 'bullet' | 'number' | 'check'
  text?: string
  format?: number
  url?: string
  newTab?: boolean
  fields?: { url?: string; newTab?: boolean }
  children?: LexicalNode[]
}

type LexicalContent = {
  root?: {
    children?: LexicalNode[]
  }
} | null

function isSafeUrl(url: string | undefined): boolean {
  if (!url) return false
  return (
    /^\/(?!\/)/.test(url) ||
    /^https?:\/\//.test(url) ||
    /^mailto:/.test(url) ||
    /^tel:/.test(url) ||
    /^#/.test(url)
  )
}

function renderText(node: LexicalNode, key: number): React.ReactNode {
  const text = node.text ?? ''
  const fmt = node.format ?? 0
  let el: React.ReactNode = text
  if (fmt & 16) el = <code className="rounded bg-muted px-1 py-0.5 text-sm">{el}</code>
  if (fmt & 1) el = <strong className="font-bold">{el}</strong>
  if (fmt & 2) el = <em>{el}</em>
  if (fmt & 8) el = <span className="underline">{el}</span>
  return <React.Fragment key={key}>{el}</React.Fragment>
}

function renderNode(node: LexicalNode, key: number): React.ReactNode {
  if (node.type === 'text') return renderText(node, key)
  if (node.type === 'linebreak') return <br key={key} />

  const children = (node.children ?? []).map((child, idx) => renderNode(child, idx))

  switch (node.type) {
    case 'paragraph':
      if (children.length === 0) return null
      return (
        <p key={key} className="leading-relaxed">
          {children}
        </p>
      )
    case 'heading': {
      // Reserve h1 for page title; map CMS headings starting at h2/h3
      const tag = node.tag === 'h1' || node.tag === 'h2' ? 'h2' : node.tag === 'h4' ? 'h4' : 'h3'
      return React.createElement(tag, { key, className: 'mt-6 first:mt-0' }, children)
    }
    case 'list':
      return node.listType === 'number' ? (
        <ol key={key} className="list-decimal space-y-1.5 pl-6">
          {children}
        </ol>
      ) : (
        <ul key={key} className="list-disc space-y-1.5 pl-6">
          {children}
        </ul>
      )
    case 'listitem':
      return <li key={key}>{children}</li>
    case 'quote':
      return (
        <blockquote
          key={key}
          className="border-l-2 border-brand-amber pl-4 font-editorial text-lg italic text-brand-forest"
        >
          {children}
        </blockquote>
      )
    case 'link':
    case 'autolink': {
      const href = node.fields?.url ?? node.url
      if (!isSafeUrl(href)) return <React.Fragment key={key}>{children}</React.Fragment>
      const external = /^https?:\/\//.test(href!)
      return (
        <a
          key={key}
          href={href}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          className="underline decoration-brand-forest/50 hover:decoration-brand-forest"
        >
          {children}
        </a>
      )
    }
    default:
      return children.length ? <React.Fragment key={key}>{children}</React.Fragment> : null
  }
}

/**
 * Pure React Lexical rich-text renderer — never uses dangerouslySetInnerHTML
 * (see docs/SECURITY.md XSS requirements).
 */
export function RichText({ content, className }: { content: unknown; className?: string }) {
  const root = (content as LexicalContent)?.root
  if (!root?.children?.length) return null
  return <div className={cn('space-y-4', className)}>{root.children.map(renderNode)}</div>
}
