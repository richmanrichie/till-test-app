/**
 * Simple WebSocket server for testing the POS application
 * Run with: node server/websocket-server.js
 */

const WebSocket = require('ws');

const PORT = 8080;
const wss = new WebSocket.Server({ port: PORT });

console.log(`WebSocket server started on ws://localhost:${PORT}`);

wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      console.log('Received:', data);

      if (data.type === 'payment_request') {
        // Simulate payment processing delay
        const processingTime = 1500 + Math.random() * 1000;

        setTimeout(() => {
          // 90% success rate
          const isSuccess = Math.random() > 0.1;

          const response = {
            type: 'payment_response',
            transactionId: data.transactionId,
            status: isSuccess ? 'approved' : 'declined',
            message: isSuccess
              ? 'Payment processed successfully'
              : 'Insufficient funds',
            approvalCode: isSuccess
              ? generateApprovalCode()
              : undefined,
            timestamp: new Date().toISOString()
          };

          console.log('Sending response:', response);
          ws.send(JSON.stringify(response));
        }, processingTime);
      }
    } catch (error) {
      console.error('Error processing message:', error);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });

  // Send welcome message
  ws.send(JSON.stringify({
    type: 'connected',
    message: 'Connected to payment server',
    timestamp: new Date().toISOString()
  }));
});

function generateApprovalCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Handle server errors
wss.on('error', (error) => {
  console.error('Server error:', error);
});

process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  wss.close();
  process.exit(0);
});
