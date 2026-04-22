import React from "react";

const Badge = ({ type, text }) => (
  <span className={`badge badge-${type.toLowerCase()}`}>{text || type}</span>
);

export default Badge;
