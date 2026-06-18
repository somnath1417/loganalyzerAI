import { useEffect, useState } from "react";
import { Routes, Route, NavLink } from "react-router-dom";
import AutomationBuilder from "./pages/AutomationBuilder";
import {
  analyzeLogsApi,
  getAnalysisHistoryApi,
  deleteHistoryItemApi,
  clearHistoryApi,
  askRagApi,
  getRagHistoryApi,
  deleteRagHistoryItemApi,
  clearRagHistoryApi,
} from "./api/aiApi";
import "./styles/main.css";

export default function App() {
  const [question, setQuestion] = useState("");
  const [logs, setLogs] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [history, setHistory] = useState([]);
  const [ragQuestion, setRagQuestion] = useState("");
  const [ragLoading, setRagLoading] = useState(false);
  const [retrievedChunks, setRetrievedChunks] = useState([]);
  const [ragHistory, setRagHistory] = useState([]);
  const [ragSourceCount, setRagSourceCount] = useState(0);
  const [ragSearch, setRagSearch] = useState("");
  const [ragCategoryFilter, setRagCategoryFilter] = useState("ALL");
  const [ragSeverityFilter, setRagSeverityFilter] = useState("ALL");

  const handleFileUpload = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.name.endsWith(".txt") && !file.name.endsWith(".log")) {
      alert("Only .txt or .log files are allowed");
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      setLogs(event.target.result);
      setFileName(file.name);
    };

    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!question.trim() || !logs.trim()) {
      alert("Please enter question and logs");
      return;
    }

    try {
      setLoading(true);
      setResult(null);

      const response = await analyzeLogsApi({ question, logs });

      if (response.status && response.data) {
        setResult(response.data);
        loadHistory();
      } else {
        setResult({
          severity: "UNKNOWN",
          category: "UNKNOWN",
          summary: "Something went wrong",
          probable_root_cause: "",
          evidence_from_logs: [],
          step_by_step_fix: [],
          prevention_tips: [],
          extra_logs_needed: [],
        });
      }
    } catch (error) {
      console.error(error);
      setResult({
        summary: "Failed to analyze logs. Please check backend.",
        probable_root_cause: "",
        evidence_from_logs: [],
        step_by_step_fix: [],
        prevention_tips: [],
        extra_logs_needed: [],
      });
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const response = await getAnalysisHistoryApi();

      if (response.status) {
        setHistory(response.data);
      }
    } catch (error) {
      console.error("Failed to load history", error);
    }
  };

  const handleDeleteHistory = async (id) => {
    try {
      await deleteHistoryItemApi(id);
      loadHistory();
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm("Clear all history?")) return;

    try {
      await clearHistoryApi();
      setHistory([]);
    } catch (error) {
      console.error("Clear history failed", error);
    }
  };

  useEffect(() => {
    loadHistory();
    loadRagHistory();
  }, []);

  const handleAskRag = async () => {
    if (!ragQuestion.trim()) {
      alert("Please enter RAG question");
      return;
    }

    try {
      setRagLoading(true);
      setResult(null);

      const response = await askRagApi({ question: ragQuestion });

      if (response.status) {
        setResult(response.data);
        setRetrievedChunks(response.chunks || []);
        setRagSourceCount(response.chunks?.length || 0);
        loadRagHistory();
      }
    } catch (error) {
      console.error(error);
      setResult({
        severity: "UNKNOWN",
        category: "UNKNOWN",
        summary: "Failed to ask from saved logs.",
        probable_root_cause: "Backend RAG API failed.",
        evidence_from_logs: [],
        step_by_step_fix: ["Check backend terminal logs."],
        prevention_tips: [],
        extra_logs_needed: [],
      });
    } finally {
      setRagLoading(false);
    }
  };

  const loadRagHistory = async () => {
    try {
      const response = await getRagHistoryApi();

      if (response.status) {
        setRagHistory(response.data);
      }
    } catch (error) {
      console.error("Failed to load RAG history", error);
    }
  };

  const handleDeleteRagHistory = async (id) => {
    try {
      await deleteRagHistoryItemApi(id);
      loadRagHistory();
    } catch (error) {
      console.error("Delete RAG history failed", error);
    }
  };

  const handleClearRagHistory = async () => {
    if (!confirm("Clear all RAG history?")) return;

    try {
      await clearRagHistoryApi();
      setRagHistory([]);
    } catch (error) {
      console.error("Clear RAG history failed", error);
    }
  };

  const filteredRagHistory = ragHistory.filter((item) => {
    const question = item.question?.toLowerCase() || "";
    const category = item.answer?.category || "UNKNOWN";
    const severity = item.answer?.severity || "UNKNOWN";

    const matchesSearch = question.includes(ragSearch.toLowerCase());

    const matchesCategory =
      ragCategoryFilter === "ALL" || category === ragCategoryFilter;

    const matchesSeverity =
      ragSeverityFilter === "ALL" || severity === ragSeverityFilter;

    return matchesSearch && matchesCategory && matchesSeverity;
  });

  return (
    // <div className="app-wrapper">
    //   <div className="container">
    //     <header className="header">
    //       <h1>AI MQTT / Home Assistant Assistant</h1>
    //       <p>
    //         Upload logs or paste Home Assistant / MQTT / Zigbee2MQTT errors.
    //       </p>
    //     </header>

    //     <div className="card">
    //       <label>Your Question</label>
    //       <input
    //         type="text"
    //         placeholder="Example: Why is my light state not updating in Home Assistant?"
    //         value={question}
    //         onChange={(e) => setQuestion(e.target.value)}
    //       />

    //       <label>Upload Log File</label>
    //       <input type="file" accept=".txt,.log" onChange={handleFileUpload} />

    //       {fileName && <p className="file-name">Selected file: {fileName}</p>}

    //       <label>Logs</label>
    //       <textarea
    //         placeholder="Paste Home Assistant / Zigbee2MQTT / MQTT logs here..."
    //         value={logs}
    //         onChange={(e) => setLogs(e.target.value)}
    //       />

    //       <button onClick={handleAnalyze} disabled={loading}>
    //         {loading ? "Analyzing..." : "Analyze Logs"}
    //       </button>
    //     </div>

    //     {history.length > 0 && (
    //       <div className="history-card">
    //         <div className="history-header">
    //           <h2>Analysis History</h2>
    //           <button className="clear-btn" onClick={handleClearHistory}>
    //             Clear All
    //           </button>
    //         </div>
    //         {history.map((item) => (
    //           <div
    //             key={item.id}
    //             className="history-item"
    //             onClick={() => {
    //               setQuestion(item.question);
    //               setLogs(item.logs);
    //               setResult(item.result);
    //             }}
    //           >
    //             <strong>{item.question}</strong>
    //             <p>
    //               {item.result?.category} | {item.result?.severity}
    //             </p>
    //             <small>{new Date(item.createdAt).toLocaleString()}</small>

    //             <button
    //               className="delete-btn"
    //               onClick={(e) => {
    //                 e.stopPropagation();
    //                 handleDeleteHistory(item.id);
    //               }}
    //             >
    //               Delete
    //             </button>
    //           </div>
    //         ))}
    //       </div>
    //     )}

    //     <div className="card">
    //       <h2>Ask From Saved Logs</h2>

    //       <label>RAG Question</label>
    //       <input
    //         type="text"
    //         placeholder="Example: Why is Home Assistant entity state not updating?"
    //         value={ragQuestion}
    //         onChange={(e) => setRagQuestion(e.target.value)}
    //       />

    //       <button onClick={handleAskRag} disabled={ragLoading}>
    //         {ragLoading ? "Searching Logs..." : "Ask From Saved Logs"}
    //       </button>
    //     </div>

    //     {ragHistory.length > 0 && (
    //       <div className="history-card">
    //         <div className="history-header">
    //           <h2>RAG History</h2>
    //           <button className="clear-btn" onClick={handleClearRagHistory}>
    //             Clear All
    //           </button>
    //         </div>
    //         <div className="filter-row">
    //           <input
    //             type="text"
    //             placeholder="Search RAG questions..."
    //             value={ragSearch}
    //             onChange={(e) => setRagSearch(e.target.value)}
    //           />

    //           <select
    //             value={ragCategoryFilter}
    //             onChange={(e) => setRagCategoryFilter(e.target.value)}
    //           >
    //             <option value="ALL">All Categories</option>
    //             <option value="MQTT">MQTT</option>
    //             <option value="HOME_ASSISTANT">HOME_ASSISTANT</option>
    //             <option value="ZIGBEE2MQTT">ZIGBEE2MQTT</option>
    //             <option value="API">API</option>
    //             <option value="NETWORK">NETWORK</option>
    //             <option value="DEVICE">DEVICE</option>
    //             <option value="CONFIG">CONFIG</option>
    //             <option value="UNKNOWN">UNKNOWN</option>
    //           </select>

    //           <select
    //             value={ragSeverityFilter}
    //             onChange={(e) => setRagSeverityFilter(e.target.value)}
    //           >
    //             <option value="ALL">All Severity</option>
    //             <option value="LOW">LOW</option>
    //             <option value="MEDIUM">MEDIUM</option>
    //             <option value="HIGH">HIGH</option>
    //             <option value="CRITICAL">CRITICAL</option>
    //             <option value="UNKNOWN">UNKNOWN</option>
    //           </select>
    //         </div>

    //         {filteredRagHistory.length === 0 && (
    //           <p className="empty-text">No matching RAG history found.</p>
    //         )}

    //         {filteredRagHistory.map((item) => (
    //           <div
    //             key={item.id}
    //             className="history-item"
    //             onClick={() => {
    //               setRagQuestion(item.question);
    //               setResult(item.answer);
    //               setRetrievedChunks(
    //                 item.retrievedChunks || item.retrieved_chunks || [],
    //               );
    //             }}
    //           >
    //             <strong>{item.question}</strong>

    //             <p>
    //               {item.answer?.category || "UNKNOWN"} |{" "}
    //               {item.answer?.severity || "UNKNOWN"}
    //             </p>

    //             <small>{new Date(item.createdAt).toLocaleString()}</small>
    //             <button
    //               className="delete-btn"
    //               onClick={(e) => {
    //                 e.stopPropagation();
    //                 handleDeleteRagHistory(item.id);
    //               }}
    //             >
    //               Delete
    //             </button>
    //           </div>
    //         ))}
    //       </div>
    //     )}

    //     {result && ragSourceCount === 0 && (
    //       <div className="warning-card">
    //         No relevant saved log chunks found. First upload/analyze logs, then
    //         ask again.
    //       </div>
    //     )}

    //     {result && (
    //       <div className="result-card">
    //         <h2>AI Analysis</h2>
    //         {ragSourceCount > 0 && (
    //           <p className="source-count">
    //             Sources used: {ragSourceCount} log chunk
    //             {ragSourceCount > 1 ? "s" : ""}
    //           </p>
    //         )}
    //         <div className="meta-row">
    //           <span
    //             className={`badge severity-${result.severity?.toLowerCase()}`}
    //           >
    //             Severity: {result.severity}
    //           </span>

    //           <span className="badge category-badge">
    //             Category: {result.category}
    //           </span>
    //         </div>

    //         <h3>Summary</h3>
    //         <p>{result.summary}</p>

    //         <h3>Probable Root Cause</h3>
    //         <p>{result.probable_root_cause}</p>

    //         <h3>Evidence From Logs</h3>
    //         <ul>
    //           {result.evidence_from_logs?.map((item, index) => (
    //             <li key={index}>{item}</li>
    //           ))}
    //         </ul>

    //         <h3>Step-by-step Fix</h3>
    //         <ol>
    //           {result.step_by_step_fix?.map((item, index) => (
    //             <li key={index}>{item}</li>
    //           ))}
    //         </ol>

    //         <h3>Prevention Tips</h3>
    //         <ul>
    //           {result.prevention_tips?.map((item, index) => (
    //             <li key={index}>{item}</li>
    //           ))}
    //         </ul>

    //         {result.extra_logs_needed?.length > 0 && (
    //           <>
    //             <h3>Extra Logs Needed</h3>
    //             <ul>
    //               {result.extra_logs_needed.map((item, index) => (
    //                 <li key={index}>{item}</li>
    //               ))}
    //             </ul>
    //           </>
    //         )}
    //       </div>
    //     )}

    //     {retrievedChunks.length > 0 && (
    //       <div className="result-card">
    //         <h2>Retrieved Log Chunks</h2>

    //         {retrievedChunks.map((chunk, index) => (
    //           <details key={chunk.id || index} className="chunk-box">
    //             <summary>
    //               Chunk {index + 1} | Rank: {Number(chunk.rank || 0).toFixed(4)}
    //             </summary>
    //             <pre>{chunk.content}</pre>
    //           </details>
    //         ))}
    //       </div>
    //     )}
    //   </div>
    // </div>
    <div className="app-wrapper">
      <nav className="top-nav">
        <NavLink to="/" end>
          Log Analyzer
        </NavLink>

        <NavLink to="/automation-builder">Automation Builder</NavLink>
      </nav>

      <Routes>
        <Route
          path="/"
          element={<>{/* your current existing log analyzer UI here */}</>}
        />

        <Route path="/automation-builder" element={<AutomationBuilder />} />
      </Routes>
    </div>
  );
}
