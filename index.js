const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logger middleware
const requestLogger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.path}`);
    next();
};

app.use(requestLogger);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Customer API is running',
        endpoints: {
            POST_customer: '/api/customers',
            GET_health: '/health'
        },
        timestamp: new Date().toISOString()
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'customer-api'
    });
});

// Customer endpoint
app.post('/api/customers', (req, res) => {
    try {
        const { customer_name, customer_phone } = req.body;
        const timestamp = new Date().toISOString();

        // Validate required fields
        if (!customer_name || !customer_phone) {
            return res.status(400).json({
                error: 'Missing required fields',
                required: ['customer_name', 'customer_phone'],
                received: req.body
            });
        }

        // Log the received data
        console.log(`\n=== Customer Data Received [${timestamp}] ===`);
        console.log('Customer Name:', customer_name);
        console.log('Customer Phone:', customer_phone);
        console.log('Full Request Body:', JSON.stringify(req.body, null, 2));
        console.log('==========================================\n');

        // Send success response
        res.status(201).json({
            message: 'Customer data added successfully',
            data: {
                customer_name,
                customer_phone,
                timestamp,
                received_at: timestamp,
                status: 'processed'
            }
        });

    } catch (error) {
        console.error('Error processing request:', error);
        res.status(500).json({
            error: 'Internal server error',
            message: error.message
        });
    }
});

// Handle 404 - Route not found
app.use((req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        path: req.path,
        method: req.method,
        available_endpoints: ['POST /api/customers', 'GET /', 'GET /health']
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Server is running on port ${PORT}`);
    console.log(`📅 Started at: ${new Date().toISOString()}`);
    console.log(`🌐 Local URL: http://localhost:${PORT}`);
    console.log(`✅ Health check: http://localhost:${PORT}/health\n`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    process.exit(0);
});
