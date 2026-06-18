import { useEffect, useState } from "react";
import "../styles/main.css";
import {
  generateAutomationApi,
  getAutomationHistoryApi,
  deleteAutomationHistoryItemApi,
  clearAutomationHistoryApi,
  updateAutomationYamlApi,
  validateAutomationYamlApi,
  deployAutomationApi,
} from "../api/automationApi";

export default function AutomationBuilder() {
  const [request, setRequest] = useState("");
  const [logs, setLogs] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [automationHistory, setAutomationHistory] = useState([]);
  const [selectedAutomationId, setSelectedAutomationId] = useState(null);
  const [validationResult, setValidationResult] = useState(null);

  const handleGenerateAutomation = async () => {
    if (!request.trim()) {
      alert("Please enter automation request");
      return;
    }

    try {
      setLoading(true);
      setResult("");
      const data = await generateAutomationApi({ request, logs });

      if (data.status) {
        setResult(data.data.yaml);
        setSelectedAutomationId(data.data.id);
        loadAutomationHistory();
      } else {
        setResult("Failed to generate automation");
      }
    } catch (error) {
      console.error(error);
      setResult("Backend error while generating automation");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    alert("Automation YAML copied");
  };

  const loadAutomationHistory = async () => {
    try {
      const response = await getAutomationHistoryApi();
      if (response.status) {
        setAutomationHistory(response.data);
      }
    } catch (error) {
      console.error("Failed to load automation history", error);
    }
  };
  useEffect(() => {
    loadAutomationHistory();
  }, []);

  const handleDeleteAutomation = async (id) => {
    try {
      await deleteAutomationHistoryItemApi(id);
      loadAutomationHistory();
    } catch (error) {
      console.error("Delete automation failed", error);
    }
  };

  const handleClearAutomations = async () => {
    if (!confirm("Clear all automation history?")) return;

    try {
      await clearAutomationHistoryApi();
      setAutomationHistory([]);
    } catch (error) {
      console.error("Clear automation history failed", error);
    }
  };

  const handleSaveEditedYaml = async () => {
    if (!selectedAutomationId) {
      alert("No automation selected to update");
      return;
    }

    if (!result.trim()) {
      alert("YAML cannot be empty");
      return;
    }

    try {
      await updateAutomationYamlApi(selectedAutomationId, result);
      alert("Edited YAML saved");
      loadAutomationHistory();
    } catch (error) {
      console.error("Save edited YAML failed", error);
      alert("Failed to save edited YAML");
    }
  };

  const handleValidateYaml = async () => {
    if (!result.trim()) {
      alert("YAML is empty");
      return;
    }

    try {
      const response = await validateAutomationYamlApi(result);

      if (response.status) {
        setValidationResult(response.data);
      }
    } catch (error) {
      console.error("YAML validation failed", error);
      alert("Validation failed");
    }
  };

  const handleDeployAutomation = async () => {
    if (!selectedAutomationId) {
      alert("Select or generate automation first");
      return;
    }

    try {
      const response = await deployAutomationApi(selectedAutomationId);

      if (response.status) {
        alert(response.message);
        loadAutomationHistory();
      }
    } catch (error) {
      console.error("Deploy failed", error);
      alert("Deploy failed");
    }
  };

  return (
    <div className="app-wrapper">
      <div className="container">
        <div className="history-header">
          <h2>Automation History</h2>

          <button className="clear-btn" onClick={handleClearAutomations}>
            Clear All
          </button>
        </div>

        <div className="card">
          <label>Automation Request</label>
          <textarea
            placeholder="Example: Turn on bedroom light at 7 PM and turn it off after 10 minutes"
            value={request}
            onChange={(e) => setRequest(e.target.value)}
          />

          <label>Optional Logs / Context</label>
          <textarea
            placeholder="Paste HA/MQTT/Zigbee2MQTT logs if automation depends on issue/context..."
            value={logs}
            onChange={(e) => setLogs(e.target.value)}
          />

          <button onClick={handleGenerateAutomation} disabled={loading}>
            {loading ? "Generating..." : "Generate Automation"}
          </button>
        </div>

        {result && (
          <div className="result-card">
            <h2>Generated Home Assistant Automation YAML</h2>
            <button onClick={handleCopy}>Copy Edited YAML</button>{" "}
            <button onClick={handleSaveEditedYaml}>Save Edited YAML</button>
            <button onClick={handleValidateYaml}>Validate YAML</button>
            <button onClick={handleDeployAutomation}>
              Mark Ready To Deploy
            </button>
            {validationResult && (
              <div
                className={
                  validationResult.valid ? "success-card" : "warning-card"
                }
              >
                <h3>
                  {validationResult.valid ? "YAML is valid" : "YAML has issues"}
                </h3>

                {validationResult.errors?.length > 0 && (
                  <ul>
                    {validationResult.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <textarea
              className="yaml-editor"
              value={result}
              onChange={(e) => setResult(e.target.value)}
            />{" "}
          </div>
        )}

        {automationHistory.length > 0 && (
          <div className="history-card">
            <div className="history-header">
              <h2>Automation History</h2>
            </div>

            {automationHistory.map((item) => (
              <div
                key={item.id}
                className="history-item"
                onClick={() => {
                  setSelectedAutomationId(item.id);
                  setRequest(item.request);
                  setLogs(item.logs || "");
                  setResult(item.yaml);
                }}
              >
                <strong>{item.title}</strong>
                <p>{item.status}</p>
                <small>{new Date(item.createdAt).toLocaleString()}</small>
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteAutomation(item.id);
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
