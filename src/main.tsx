import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import PetWidget from './components/pet/PetWidget'
import './index.css'

const isPet = window.location.search.includes('pet=1') || window.location.hash.includes('pet')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isPet ? <PetWidget /> : <App />}
  </React.StrictMode>,
)
