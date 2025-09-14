export function applyJsxAttributeFix() {
  if (typeof window === "undefined" || typeof Element === "undefined") return;

  try {
    if (import.meta.env.DEV) {
      console.log("🛠️ Applying JSX attribute fix for React 19+");

      const originalSetAttribute = Element.prototype.setAttribute;

      Element.prototype.setAttribute = function (name, value) {
        if (name === "jsx" && value === true) {
          return originalSetAttribute.call(this, name, "true");
        }

        return originalSetAttribute.call(this, name, value);
      };

      console.log("✅ JSX attribute fix applied successfully");
    }
  } catch (error) {
    console.error("❌ Failed to apply JSX attribute fix:", error);
  }
}
