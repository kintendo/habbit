import React from 'react'
import ReactDOM from 'react-dom/client'
import Habbit from './Habbit.jsx'

const style = document.createElement('style')
style.textContent = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #FFF5F0; }
`
document.head.appendChild(style)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Habbit />
  </React.StrictMode>
)
