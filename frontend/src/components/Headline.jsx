import React from 'react'

function Headline({text, bottom="0px"}) {
  return (
    <div style={{width: "100%", marginBottom: bottom}}>
      <h1>{text}</h1>
    </div>
  )
}

export default Headline
