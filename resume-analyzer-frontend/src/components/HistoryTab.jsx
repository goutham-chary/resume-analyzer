import React, { useEffect, useState } from 'react'
import DetailsModal from './DetailsModal'

export default function HistoryTab() {
    const [rows, setRows] = useState([])
    const [loading, setLoading] = useState(false)
    const [selected, setSelected] = useState(null)

    useEffect(() => { fetchHistory() }, [])
    async function fetchHistory() {
        setLoading(true)
        try {
            const r = await fetch('https://resume-analyzer-57b4.onrender.com/api/resume/history')
            const j = await r.json()
            setRows(j)
        } catch (e) { console.error(e) }
        setLoading(false)
    }

    return (
        <div>
            {loading ? <div>Loading...</div> : (
                <table className="table">
                    <thead>
                        <tr><th>Name</th><th>Email</th><th>File</th><th>When</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                        {rows.map(r => (
                            <tr key={r.id}>
                                <td>{r.name}</td>
                                <td>{r.email}</td>
                                <td>{r.file_name}</td>
                                <td>{new Date(r.created_at).toLocaleString()}</td>
                                <td><button className="small-btn" onClick={() => setSelected(r.id)}>Details</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {selected && <DetailsModal id={selected} onClose={() => setSelected(null)} />}
        </div>
    )
}
