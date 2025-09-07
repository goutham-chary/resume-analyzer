import React, { useEffect, useState } from 'react'

export default function DetailsModal({ id, onClose }) {
    const [data, setData] = useState(null)
    useEffect(() => { fetchDetail() }, [id])
    async function fetchDetail() {
        try {
            const r = await fetch(`https://resume-analyzer-57b4.onrender.com/api/resume/${id}`)
            const j = await r.json()
            setData(j)
        } catch (e) { console.error(e) }
    }

    if (!data) return <div className="modal-back"><div className="modal">Loading...</div></div>

    const a = data.analysis_json || {}
    return (
        <div className="modal-back" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2>{a.personal?.name || 'No name'} — Detailed Analysis</h2>
                    <button onClick={onClose} style={{ border: 0, background: '#eee', padding: '6px 10px', borderRadius: 6 }}>Close</button>
                </div>

                <p><strong>Email:</strong> {a.personal?.email}</p>
                <p><strong>Phone:</strong> {a.personal?.phone}</p>

                <h3>Summary</h3>
                <p>{a.summary}</p>

                <h3>Experience</h3>
                {a.experience?.length ? a.experience.map((e, i) => (
                    <div key={i} style={{ marginBottom: 8 }}>
                        <strong>{e.title} @ {e.company}</strong>
                        <p>{Array.isArray(e.bullets) ? e.bullets.join(' • ') : e.bullets}</p>
                    </div>
                )) : <p>No detailed experience extracted.</p>}

                <h3>Rating</h3>
                <p>{a.rating}/10</p>

                <h3>Improvement Areas</h3>
                <ul>{a.improvementAreas?.map((it, i) => <li key={i}>{it}</li>)}</ul>

                <h3>Upskill Suggestions</h3>
                <ul>{a.upskillSuggestions?.map((it, i) => <li key={i}>{it}</li>)}</ul>
            </div>
        </div>
    )
}
