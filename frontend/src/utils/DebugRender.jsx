import React from "react";

const DebugRender = ({ componentName, children }) => {
  React.useEffect(() => {
    console.log(`[DebugRender] Component "${componentName}" mounted`);
    return () =>
      console.log(`[DebugRender] Component "${componentName}" unmounted`);
  }, [componentName]);

  return (
    <>
      <div data-debug-id={componentName} style={{ display: "none" }}></div>
      {children}
    </>
  );
};

export default DebugRender;
