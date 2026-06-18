const YAML = require("yaml");

function validateAutomationYaml(yamlText) {
  try {
    const parsed = YAML.parse(yamlText);

    const errors = [];

    if (!parsed || typeof parsed !== "object") {
      errors.push("YAML must be a valid object.");
    }

    if (!parsed.alias) {
      errors.push("Missing required field: alias");
    }

    if (!parsed.trigger) {
      errors.push("Missing required field: trigger");
    }

    if (!parsed.action) {
      errors.push("Missing required field: action");
    }

    if (!parsed.mode) {
      errors.push("Missing recommended field: mode");
    }

    return {
      valid: errors.length === 0,
      errors,
      parsed,
    };
  } catch (error) {
    return {
      valid: false,
      errors: [error.message],
      parsed: null,
    };
  }
}

module.exports = {
  validateAutomationYaml,
};
