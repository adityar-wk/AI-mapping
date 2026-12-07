import { useState } from 'react'
import { ChevronLeft, ChevronRight, Download, FileX2 } from 'lucide-react'
import { FileIcon } from './ui'

// Source documents, viewable inside the Document section of the process map screens
// (editor and process view). Left: the files uploaded for this process. Right: the selected file,
// page by page, with the passages the AI used marked. In the app the pages are rendered from the
// stored original (PDF/DOCX/XLS/image), read-only.

// Mock page text for the prototype. Real pages come from the stored file.
const PAGES = {
  'OSP_PreAward_Procedures_2025.pdf': [
    { h: '4.1 Purpose', p: ['These procedures apply to every externally sponsored proposal submitted on behalf of the University of Dallas.'] },
    { h: '4.2 Eligibility review', p: ['The Sponsored Programs Officer (SPO) reviews the funding opportunity for eligibility and the sponsor deadline within 2 business days of the intent to apply.'], used: true },
    { h: '4.3 Routing timeline', p: ['Complete proposals are routed to the Department Chair no later than 5 business days before the sponsor deadline.'], used: true },
    { h: '4.4 Compliance forms', p: ['The SPO prepares compliance forms in Cayuse SP, including IRB protocol numbers where human subjects are involved.'], used: true },
    { h: '4.5 Dean approval', p: ['Proposals with a total budget above $250,000 require Dean sign-off after the Chair approves.'], used: true },
  ],
  'Routing_checklist.xlsx': [
    { h: 'Sheet 1 · Routing', p: ['Step · Owner · Due', 'Intent to apply · PI · Day 0', 'Eligibility check · SPO · Day 2', 'Chair review · Chair · Deadline − 5'], used: true },
    { h: 'Sheet 2 · Contacts', p: ['Sponsored Programs main line and the shared OSP mailbox.'] },
  ],
}

export default function SourceDocs({ files }) {
  const [sel, setSel] = useState(files[0]?.name)
  const [page, setPage] = useState(0)
  if (!files.length) {
    return (
      <div className="empty" style={{ padding: 48 }}>
        <FileX2 />
        <div style={{ color: 'var(--ink-2)', fontWeight: 500 }}>No source documents</div>
        <div className="small" style={{ maxWidth: '44ch' }}>This process was captured from the conversation only. Documents attached during capture appear here.</div>
      </div>
    )
  }
  const file = files.find((f) => f.name === sel) || files[0]
  const pages = PAGES[file.name] || [{ h: file.name, p: ['Preview isn’t available for this file in the design prototype.'] }]
  const at = Math.min(page, pages.length - 1)
  const cur = pages[at]
  return (
    <div className="srcdocs">
      <div className="srcdocs-list" role="listbox" aria-label="Source documents">
        {files.map((f) => (
          <button key={f.name} role="option" aria-selected={f.name === file.name} className={`srcdocs-item ${f.name === file.name ? 'on' : ''}`} onClick={() => { setSel(f.name); setPage(0) }}>
            <FileIcon ext={f.ext} />
            <span className="stack" style={{ gap: 2, minWidth: 0, textAlign: 'left' }}>
              <span className="small" style={{ fontWeight: 500, overflowWrap: 'anywhere' }}>{f.name}</span>
              <span className="hint">{f.meta}{f.usedIn && ` · used for ${f.usedIn.map((v) => `v${v}`).join(', ')}`}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="srcdocs-view">
        <div className="srcdocs-bar">
          <span className="small" style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
          <span className="row gap1">
            <button className="btn ghost sm icon" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label="Previous page"><ChevronLeft /></button>
            <span className="hint num">Page {at + 1} of {pages.length}</span>
            <button className="btn ghost sm icon" disabled={at >= pages.length - 1} onClick={() => setPage(at + 1)} aria-label="Next page"><ChevronRight /></button>
            <button className="btn ghost sm icon" aria-label="Download original" title="Download original"><Download /></button>
          </span>
        </div>
        <div className="srcdocs-page">
          <h4>{cur.h}</h4>
          {cur.p.map((t) => <p key={t} className={cur.used ? 'used' : undefined}>{t}</p>)}
          {cur.used && <span className="hint">Highlighted text was used in the map and document.</span>}
        </div>
      </div>
    </div>
  )
}
