import React from 'react'

function Loading() {
  return (
    <div style={{display: "flex", width: "100%", height: "30vh", justifyContent: "center", alignItems: "center"}}>
      <div className="spinner"></div>
    </div>
  )
}

export default Loading
