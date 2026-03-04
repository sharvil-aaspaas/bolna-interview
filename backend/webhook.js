const express = require('express');
const router = express.Router();

// Webhook endpoint to receive Bolna post-call data
router.post('/bolna-webhook', (req, res) => {
  const payload = req.body;
  
  console.log(`Received Bolna Webhook [${payload.status}]:`, JSON.stringify(payload, null, 2));

  // If the call is not completed (e.g. initiated, ringing, busy), just acknowledge it
  if (payload.status !== 'completed') {
    return res.status(200).json({ message: `Acknowledged status: ${payload.status}` });
  }

  // The specific payload structure will depend on how Bolna sends the extraction data
  // Assuming the extraction is within user_data or directly in the payload
  const extractedData = payload.data?.extracted_data || payload.extracted_data || {};

  const workexYears = parseFloat(extractedData.workex_years || 0);
  const techStack = (extractedData.tech_stack || '').toLowerCase();
  const expectedCtc = parseFloat(extractedData.expected_ctc || 0);
  const openToRelocate = (extractedData.open_to_relocate || '').toLowerCase();

  let status = 'Accepted';
  let reason = "Expectations are aligned, we'll get in touch with you soon";

  if (payload.conversation_duration === 0 || payload.answered_by_voice_mail) {
    status = 'Error';
    reason = 'The candidate did not answer the phone or went to voicemail.';
  } else if (workexYears < 2 || !techStack.includes('python')) {
    status = 'Rejected';
    reason = 'Experience or Tech Stack does not match requirements';
  } else if (expectedCtc > 30) {
    status = 'Rejected';
    reason = 'Budget not aligned';
  } else if (openToRelocate.includes('no') || openToRelocate === 'false') {
    status = 'Rejected';
    reason = 'Location requirement not met';
  }

  console.log(`Decision: ${status} - ${reason}`);

  // Store in global memory for the frontend to poll
  const userNumber = payload.user_number || (payload.telephony_data && payload.telephony_data.to_number);
  if (userNumber) {
    if (!global.callResults) global.callResults = {};
    global.callResults[userNumber] = { status, reason };
  }

  res.status(200).json({ status, reason });
});

module.exports = router;
