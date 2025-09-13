import { useState, useRef, useEffect } from 'react'
import './App.css'
import { io } from "socket.io-client";

function App() {
  const[socket , setSocket] = useState(null)
  const [message, setMessage] = useState('')
  const [chatHistory, setChatHistory] = useState([
    { 
      text: "Hello! How can I help you today?", 
      sender: "assistant",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ])
  const messagesEndRef = useRef(null)

  const handleSend = () => {
    if (message.trim()) {
      const userMessage = {
        text: message,
        sender: 'user',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      setChatHistory(prev => [...prev, userMessage])
      
      socket.emit('ai-message', message)
      setMessage('')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend()
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [chatHistory])

useEffect(() => {
  let socketInstance = io("http://localhost:3000");
  setSocket(socketInstance)

  socketInstance.on("ai-message-response", (data) => {
    let responseText = "";
    if (data && Array.isArray(data.parts)) {
      responseText = data.parts.map(part => part.text).join(' ');
    } else if (typeof data === "string") {
      responseText = data;
    } else if (data && data.text) {
      responseText = data.text;
    } else {
      responseText = "Sorry, I didn't understand the response.";
    }

    const assistantMessage = {
      text: responseText,
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setChatHistory(prev => [...prev, assistantMessage])
  });
}, [])



  return (
    <div className="gpt-chat-container">
      <div className="gpt-chat-header">
        <span className="gpt-logo">🤖</span>
        <h2>ChatGPT</h2>
      </div>
      <div className="gpt-chat-messages">
        {chatHistory.map((msg, idx) => (
          <div
            key={idx}
            className={`gpt-message-row ${msg.sender === 'user' ? 'user' : 'assistant'}`}
          >
            <div className="gpt-message-bubble">
              {msg.text}
              <div className="gpt-message-timestamp">
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="gpt-chat-input">
        <input
          type="text"
          value={message}
          onChange={e => setMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Message ChatGPT..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  )
}

export default App
