const express = require("express");
const router = express.Router();
const {
  saveAutomation,
  getAutomations,
  deleteAutomationById,
  clearAutomations,
  updateAutomationYaml,
  updateAutomationStatus,
} = require("../services/automationHistory.service");
const { generateAutomationYaml } = require("../services/automation.service");
const { validateAutomationYaml } = require("../services/yamlValidator.service");
const {
  checkHomeAssistantConnection,
} = require("../services/homeAssistant.service");

router.post("/generate", async (req, res) => {
  try {
    const { request, logs } = req.body;

    if (!request) {
      return res.status(400).json({
        status: false,
        message: "request is required",
      });
    }

    const yaml = await generateAutomationYaml({
      request,
      logs,
    });

    const saved = await saveAutomation({
      title: request.length > 60 ? request.substring(0, 60) : request,
      request,
      logs,
      yaml,
    });

    return res.json({
      status: true,
      data: {
        id: saved.id,
        yaml,
      },
    });
  } catch (error) {
    console.error("Automation generate error:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to generate automation",
    });
  }
});

router.get("/history", async (req, res) => {
  try {
    const automations = await getAutomations();

    return res.json({
      status: true,
      data: automations,
    });
  } catch (error) {
    console.error("Automation history error:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to load automation history",
    });
  }
});

router.delete("/history/:id", async (req, res) => {
  try {
    const automations = await deleteAutomationById(req.params.id);

    return res.json({
      status: true,
      data: automations,
    });
  } catch (error) {
    console.error("Delete automation error:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to delete automation",
    });
  }
});

router.delete("/history", async (req, res) => {
  try {
    const automations = await clearAutomations();

    return res.json({
      status: true,
      data: automations,
    });
  } catch (error) {
    console.error("Clear automation error:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to clear automation history",
    });
  }
});

router.put("/history/:id/yaml", async (req, res) => {
  try {
    const { yaml } = req.body;

    if (!yaml) {
      return res.status(400).json({
        status: false,
        message: "yaml is required",
      });
    }

    const updated = await updateAutomationYaml(req.params.id, yaml);

    return res.json({
      status: true,
      data: updated,
    });
  } catch (error) {
    console.error("Update automation YAML error:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to update automation YAML",
    });
  }
});

router.post("/validate-yaml", async (req, res) => {
  try {
    const { yaml } = req.body;

    if (!yaml) {
      return res.status(400).json({
        status: false,
        message: "yaml is required",
      });
    }

    const validation = validateAutomationYaml(yaml);

    return res.json({
      status: true,
      data: validation,
    });
  } catch (error) {
    console.error("Validate YAML error:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to validate YAML",
    });
  }
});

router.get("/ha-test", async (req, res) => {
  try {
    const result = await checkHomeAssistantConnection();

    return res.json({
      status: true,
      data: result,
    });
  } catch (error) {
    console.error(
      "HA connection error:",
      error.response?.data || error.message,
    );

    return res.status(500).json({
      status: false,
      message: "Failed to connect Home Assistant",
      error: error.response?.data || error.message,
    });
  }
});

router.post("/history/:id/deploy", async (req, res) => {
  try {
    const updated = await updateAutomationStatus({
      id: req.params.id,
      status: "READY_TO_DEPLOY",
    });

    return res.json({
      status: true,
      message:
        "Automation marked as READY_TO_DEPLOY. Direct HA automation creation needs HA config/write integration.",
      data: updated,
    });
  } catch (error) {
    console.error("Deploy automation error full:", error);

    return res.status(500).json({
      status: false,
      message: "Failed to mark automation for deploy",
      error: error.message,
    });
  }
});

module.exports = router;
