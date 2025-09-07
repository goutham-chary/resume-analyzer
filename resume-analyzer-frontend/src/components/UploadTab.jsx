import React, { useState } from 'react'

export default function UploadTab() {
    const [file, setFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [analysis, setAnalysis] = useState(null)
    const [error, setError] = useState(null)

    async function handleSubmit(e) {
        e.preventDefault();
        if (!file) return setError('Choose a PDF file');
        setLoading(true); setError(null);
        const form = new FormData(); form.append('file', file);
        try {
            const res = await fetch('https://resume-analyzer-57b4.onrender.com/api/resume/upload', { method: 'POST', body: form });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Upload failed');
            setAnalysis(data.analysis);
        } catch (err) {
            setError(err.message || 'Upload failed');
        } finally { setLoading(false) }
    }

    return (
        <div>
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <input type="file" accept="application/pdf" onChange={e => setFile(e.target.files[0])} />
                <button className="primary" disabled={loading}>{loading ? 'Analyzing...' : 'Upload & Analyze'}</button>
            </form>
            {error && <div style={{ color: 'crimson', marginTop: 10 }}>{error}</div>}

            {analysis && (
                <div style={{ marginTop: 18 }}>
                    <h2>Analysis</h2>
                    <p><strong>Name:</strong> {analysis.personal?.name}</p>
                    <p><strong>Email:</strong> {analysis.personal?.email}</p>
                    <p><strong>Rating:</strong> {analysis.rating}/10</p>

                    <h3 style={{ marginTop: 12 }}>Improvement Areas</h3>
                    <ul>{analysis.improvementAreas?.map((it, i) => <li key={i}>{it}</li>)}</ul>

                    <h3 style={{ marginTop: 12 }}>Upskill Suggestions</h3>
                    <ul>{analysis.upskillSuggestions?.map((it, i) => <li key={i}>{it}</li>)}</ul>

                    <h3 style={{ marginTop: 12 }}>Skills</h3>
                    <div style={{ display: 'flex', gap: 20 }}>
                        <div>
                            <strong>Technical</strong>
                            <ul>{analysis.skills?.technical?.map((s, i) => <li key={i}>{s}</li>)}</ul>
                        </div>
                        <div>
                            <strong>Soft</strong>
                            <ul>{analysis.skills?.soft?.map((s, i) => <li key={i}>{s}</li>)}</ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
