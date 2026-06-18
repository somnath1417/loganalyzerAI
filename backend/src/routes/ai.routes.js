const express = require("express");
const { analyzeLogs, answerWithRag } = require("../services/claude.service");
const {
  saveLogChunks,
  searchRelevantChunks,
} = require("../services/rag.service");
const {
  saveAnalysis,
  getHistory,
  deleteHistoryById,
  clearHistory,
} = require("../services/history.service");

const {
  saveRagHistory,
  getRagHistory,
  deleteRagHistoryById,
  clearRagHistory,
} = require("../services/ragHistory.service");

const router = express.Router();

router.post("/analyze-logs", async (req, res) => {
  try {
    const { question, logs } = req.body;

    if (!question || !logs) {
      return res.status(400).json({
        status: false,
        message: "question and logs are required",
      });
    }

    const result = await analyzeLogs({ question, logs });

    const savedRecord = await saveAnalysis({
      question,
      logs,
      result,
    });

    await saveLogChunks({
      historyId: savedRecord.id,
      logs,
    });

    return res.json({
      status: true,
      data: result,
      historyId: savedRecord.id,
    });
  } catch (error) {
    console.error("AI analyze error:", error);
    return res.status(500).json({
      status: false,
      message: "Failed to analyze logs",
    });
  }
});

router.get("/history", async (req, res) => {
  try {
    const history = await getHistory();

    return res.json({
      status: true,
      data: history,
    });
  } catch (error) {
    console.error("History error:", error);
    return res.status(500).json({
      status: false,
      message: "Failed to load history",
    });
  }
});

router.delete("/history/:id", async (req, res) => {
  try {
    const updatedHistory = await deleteHistoryById(req.params.id);

    return res.json({
      status: true,
      data: updatedHistory,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Failed to delete history item",
    });
  }
});

router.delete("/history", async (req, res) => {
  try {
    const updatedHistory = await clearHistory();

    return res.json({
      status: true,
      data: updatedHistory,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Failed to clear history",
    });
  }
});

// router.post("/ask-rag", async (req, res) => {
//   try {
//     const { question } = req.body;

//     if (!question) {
//       return res.status(400).json({
//         status: false,
//         message: "question is required",
//       });
//     }

//     const relevantChunks = await searchRelevantChunks(question, 5);

//     const result = await answerWithRag({
//       question,
//       relevantChunks,
//     });

//     return res.json({
//       status: true,
//       data: result,
//       chunks: relevantChunks,
//     });
//   } catch (error) {
//     console.error("RAG ask error full:", error);

//     return res.status(500).json({
//       status: false,
//       message: "Failed to answer using RAG",
//     });
//   }
// });

router.post("/ask-rag", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        status: false,
        message: "question is required",
      });
    }

    const relevantChunks = await searchRelevantChunks(question, 5);

    const result = await answerWithRag({
      question,
      relevantChunks,
    });

    const savedRag = await saveRagHistory({
      question,
      answer: result,
      retrievedChunks: relevantChunks,
    });

    return res.json({
      status: true,
      data: result,
      chunks: relevantChunks,
      ragHistoryId: savedRag.id,
    });
  } catch (error) {
    console.error("RAG ask error full:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to answer using RAG",
    });
  }
});

router.get("/rag-history", async (req, res) => {
  try {
    const history = await getRagHistory();

    return res.json({
      status: true,
      data: history,
    });
  } catch (error) {
    console.error("RAG history error:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to load RAG history",
    });
  }
});

router.delete("/rag-history/:id", async (req, res) => {
  try {
    const history = await deleteRagHistoryById(req.params.id);

    return res.json({
      status: true,
      data: history,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Failed to delete RAG history",
    });
  }
});

router.delete("/rag-history", async (req, res) => {
  try {
    const history = await clearRagHistory();

    return res.json({
      status: true,
      data: history,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: "Failed to clear RAG history",
    });
  }
});

module.exports = router;
