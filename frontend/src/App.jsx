import { useState, useEffect } from 'react';
import { Phone, PhoneOff, Mic, Loader2, Info } from 'lucide-react';
import './index.css';

// Using environment variable for production, or local backend for development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function App() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [status, setStatus] = useState('idle'); // idle, connecting, active, completed, error
  const [errorMessage, setErrorMessage] = useState('');
  const [executionId, setExecutionId] = useState('');
  const [decision, setDecision] = useState(null);

  // 3-minute hard timeout hook
  useEffect(() => {
    let timeoutId;
    if (status === 'active') {
      timeoutId = setTimeout(() => {
        setStatus('error');
        setErrorMessage('Call timed out after 3 minutes. Please start a new interview.');
      }, 3 * 60 * 1000); // 3 minutes
    }
    return () => clearTimeout(timeoutId);
  }, [status]);

  useEffect(() => {
    let interval;
    if (status === 'active') {
      const formattedNumber = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;
      interval = setInterval(async () => {
        try {
          const res = await fetch(`${API_BASE_URL}/status/${encodeURIComponent(formattedNumber)}`);
          if (!res.ok) return;
          const data = await res.json();
          if (data.status && data.status !== 'pending') {
            if (data.status === 'Error') {
               setStatus('error');
               setErrorMessage(data.reason);
            } else {
               setDecision(data);
               setStatus('completed');
            }
          }
        } catch (e) {
          console.error("Failed to poll status", e);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [status, phoneNumber]);

  const handleStartCall = async (e) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.length < 10) {
      setErrorMessage('Please enter a valid phone number with country code');
      return;
    }

    setStatus('connecting');
    setErrorMessage('');

    try {
      const formattedNumber = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;
      
      const response = await fetch(`${API_BASE_URL}/call`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber: formattedNumber }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to initiate phone call');
      }

      setExecutionId(data.execution_id || 'unknown');
      setDecision(null);
      setStatus('active');
    } catch (error) {
      const errorMsg = error.message.toLowerCase();
      if (errorMsg.includes('verified phone number') || errorMsg.includes('trial account')) {
        setErrorMessage('Please contact sharvilpsheth@gmail.com to get your phone number verified for testing');
      } else {
        setErrorMessage('unexpected error. please contact sharvilpsheth@gmail.com');
      }
      
      setStatus('error');
      
      // Reset back to idle after a few seconds on error
      setTimeout(() => {
        if (status === 'error' || status === 'connecting') {
           setStatus('idle');
        }
      }, 5000);
    }
  };

  const handleEndCall = () => {
    setStatus('completed');
    
    // Fallback if websocket webhook doesn't fire
    setTimeout(() => {
      setStatus('idle');
      setPhoneNumber('');
      setExecutionId('');
    }, 4000);
  };

  return (
    <div className="interface-container">
      <div className="blob-decoration"></div>
      
      <div className="header">
        <h1>Bolna AI</h1>
        <p>Technical screening interview agent</p>
      </div>

      {(status === 'idle' || status === 'error') && (
        <form onSubmit={handleStartCall} className="fade-enter-active">
          <div className="form-group">
            <label className="input-label" htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              type="tel"
              className="phone-input"
              placeholder="+91 98765 43210"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={status === 'connecting'}
            />
          </div>

          <button 
            type="submit" 
            className="call-btn"
            disabled={status === 'connecting'}
          >
            {status === 'connecting' ? (
              <>
                <Loader2 className="animate-spin" size={18} strokeWidth={2.5} />
                Connecting
              </>
            ) : (
              <>
                <Phone size={18} strokeWidth={2.5} />
                Start Interview
              </>
            )}
          </button>

          {status === 'error' && (
            <div className="error-message">
              {errorMessage}
            </div>
          )}
          
          <div className="info-text">
            <Info size={16} />
            <p>You will receive an outbound call to begin the mock interview.</p>
          </div>
        </form>
      )}

      {(status === 'connecting' && !errorMessage) && (
        <div className="status-interface">
             <h2 className="status-text" style={{marginTop: '2rem'}}>Connecting</h2>
             <p className="status-sub">Initiating outbound call...</p>
             <Loader2 className="animate-spin" size={32} color="var(--accent-black)" style={{margin: '0 auto'}}/>
        </div>
      )}

      {status === 'active' && (
        <div className="status-interface fade-enter-active">
          <div className="avatar-container">
            <div className="ripple"></div>
            <div className="ripple"></div>
            <div className="ripple"></div>
            <div className="avatar">
              <Mic size={32} color="var(--accent-black)" strokeWidth={1.5} />
            </div>
          </div>
          
          <h2 className="status-text">In Progress</h2>
          <p className="status-sub">Please answer your phone</p>

          <button onClick={handleEndCall} className="end-btn" title="End Call Simulation">
            <PhoneOff size={24} color="var(--accent-black)" strokeWidth={1.5} />
          </button>
        </div>
      )}

      {status === 'completed' && (
        <div className="status-interface fade-enter-active">
          <div className="avatar-container" style={{marginBottom: '2rem'}}>
             <div className="avatar" style={{
               borderColor: decision?.status === 'Rejected' ? 'var(--error)' : 'var(--success)'
             }}>
               <PhoneOff size={32} color={decision?.status === 'Rejected' ? 'var(--error)' : 'var(--success)'} strokeWidth={1.5} />
             </div>
          </div>
          <h2 className="status-text">
            {decision ? 
              (decision.status === 'Accepted' ? 'Success' : 'Not Aligned') 
              : 'Complete'}
          </h2>
          <p className="status-sub" style={{color: decision?.status === 'Rejected' ? 'var(--error)' : 'var(--text-secondary)'}}>
            {decision ? decision.reason : 'Results are being processed'}
          </p>
          
          <button 
            onClick={() => {
              setStatus('idle');
              setPhoneNumber('');
              setExecutionId('');
              setDecision(null);
            }} 
            className="call-btn" 
            style={{marginTop: '3rem'}}
          >
            Start New Interview
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
