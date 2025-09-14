if (import.meta.env.DEV) {
  const originalConsoleError = console.error;

  console.error = function (...args) {
    const message = args[0] || "";
    if (
      typeof message === "string" &&
      message.includes("non-boolean attribute") &&
      message.includes("jsx")
    ) {
      console.warn("🔍 REACT JSX ATTRIBUTE DEBUG:");
      console.warn(
        "The warning above is related to an incorrect boolean attribute in JSX."
      );
      console.warn("Common causes:");
      console.warn(
        '1. Using string instead of boolean: <Element attr="true" /> instead of <Element attr={true} />'
      );
      console.warn('2. Using non-standard attributes without "data-" prefix');
      console.warn("3. Using xmlns:* attributes in SVG components");

      console.warn("Component stack trace:");

      const stackMatch = message.match(/\n\s*in\s+([A-Za-z0-9_$]+)/);
      if (stackMatch && stackMatch[1]) {
        console.warn(`Component: ${stackMatch[1]}`);
      }
    }

    return originalConsoleError.apply(console, args);
  };
}
