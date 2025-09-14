import React from "react";
import PropTypes from "prop-types";
import "./ErrorMessage.css";

/**
 * ErrorMessage - Component to display error messages with suggested actions
 *
 * @param {Object} props - Component props
 * @param {string} props.message - The error message to display
 * @param {Function} props.onRetry - Function to call when retry button is clicked
 * @param {boolean} props.showRetry - Whether to show the retry button
 */
const ErrorMessage = ({ message, onRetry, showRetry = true }) => {
  const cleanMessage =
    message?.replace("Failed to fetch tide data: ", "") || "An error occurred";

  return (
    <div className="error-container">
      <div className="error-icon">⚠️</div>
      <h3 className="error-title">Error</h3>
      <p className="error-message">{cleanMessage}</p>

      {showRetry && onRetry && (
        <button className="retry-button" onClick={onRetry}>
          Try Again
        </button>
      )}

      <div className="error-help">
        <p>Suggestions:</p>
        <ul>
          {cleanMessage.includes("API key") && (
            <li>
              Check your WorldTides API key configuration in the backend server
            </li>
          )}
          {cleanMessage.includes("location") && (
            <li>Try a different location closer to a coastline</li>
          )}
          {cleanMessage.includes("Latitude and longitude") && (
            <li>
              Make sure you've provided valid coordinates (latitude between -90
              and 90, longitude between -180 and 180)
            </li>
          )}
          {(cleanMessage.includes("connect") ||
            cleanMessage.includes("network")) && (
            <li>
              Check your internet connection and verify the backend server is
              running
            </li>
          )}
          {cleanMessage.includes("requests") && (
            <li>
              You've reached the API rate limit. Please wait and try again later
            </li>
          )}
          <li>Refresh the page and try again</li>
        </ul>
      </div>
    </div>
  );
};

ErrorMessage.propTypes = {
  message: PropTypes.string,
  onRetry: PropTypes.func,
  showRetry: PropTypes.bool,
};

export default ErrorMessage;
