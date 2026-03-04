# Bolna Interview Agent

A minimal, professional web application built to simulate an AI technical screening interview using the Bolna Voice AI Agent API. 

## 🚀 Live Demo
- **Frontend (Web App):** https://bolna-agent-web.vercel.app
- **Backend (API):** https://bolna-agent-api.vercel.app

---

## 💻 Tech Stack
- **Frontend:** React, Vite, CSS (Vanilla with B&W minimalist styling), Lucide-React (Icons)
- **Backend:** Node.js, Express, Axios (for proxying Bolna API calls)
- **Deployment:** Vercel (Frontend & Serverless Backend API)
- **Voice AI Platform:** [Bolna API](https://bolna.ai/)

---

## ⚙️ Functionality
1. **Initiate Interview:** The user enters their phone number on the React web app.
2. **Proxy Call:** The frontend sends a request to the Node Express Backend, which securely proxies an authenticated `POST` request to the Bolna API to initiate an outbound call.
3. **The Call:** The candidate receives a real phone call from the Bolna AI agent.
4. **The Interview:** The agent asks three predefined questions:
   - *Detail your work experience and tech stack.*
   - *What is your expected CTC in LPA?*
   - *Are you open to relocating to Bangalore?*
5. **Real-time Status Polling:** While the call is going on, the frontend silently polls the backend to detect when the call has finished.
6. **Webhook Extraction:** Once the call concludes, Bolna triggers a POST webhook to the backend containing the extracted variables from the conversation.

---

## 🧠 Business Logic (Acceptance Criteria)
The Node backend processes the extracted candidate data and makes an immediate decision based on the following criteria:

- **Rejected** if:
  - Work Experience is `< 2` years, OR the Tech Stack *does not* include Python.
  - Expected CTC is `> 30` LPA.
  - The candidate is *not* open to relocating to Bangalore ("No").
- **Accepted** if:
  - All above conditions are met.

If accepted, the frontend updates dynamically to show: `"Success: Expectations are aligned, we'll get in touch with you soon"`. If rejected, it specifies the exact reason (e.g., `"Not Aligned: Budget not aligned"`).

---

## 🛠️ Local Development Setup

### 1. Backend Setup
1. Open the `/backend` directory: `cd backend`
2. Install dependencies: `npm install`
3. Create a `.env` file and add your Bolna credentials:
   ```env
   PORT=3001
   BOLNA_API_KEY=your_api_key_here
   BOLNA_AGENT_ID=your_agent_id_here
   ```
4. Start the Express server: `npm run dev`

### 2. Frontend Setup
1. Open the `/frontend` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Create a `.env` file (if testing a deployed API) or leave default for local testing:
   ```env
   VITE_API_URL=http://localhost:3001/api
   ```
4. Start the Vite React app: `npm run dev`

### 3. Testing
Ensure your personal phone number is added to the "Verified Callers" list on the Bolna Dashboard (if using a trial account), then place a call from the web UI!
