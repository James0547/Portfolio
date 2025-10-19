const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();

const PORT = 3000;

// Middleware to parse JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (HTML, CSS, images)
app.use(express.static(path.join(__dirname, 'public')));

// Store messages in a JSON file (in production, use a database)
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

// Helper function to read messages
function readMessages() {
    try {
        if (fs.existsSync(MESSAGES_FILE)) {
            const data = fs.readFileSync(MESSAGES_FILE, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error reading messages:', error);
    }
    return [];
}

// Helper function to save messages
function saveMessages(messages) {
    try {
        fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving messages:', error);
        return false;
    }
}

// Home route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Inbox route - to view messages
app.get('/inbox', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'inbox.html'));
});

// API endpoint to get all messages
app.get('/api/messages', (req, res) => {
    const messages = readMessages();
    res.json({ success: true, messages });
});

// Contact form submission endpoint
app.post('/contact', (req, res) => {
    const { name, email, message } = req.body;
    
    // Validate input
    if (!name || !email || !message) {
        return res.status(400).json({ 
            success: false, 
            message: 'All fields are required' 
        });
    }
    
    // Create message object
    const newMessage = {
        id: Date.now(),
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        timestamp: new Date().toISOString(),
        read: false
    };
    
    // Save to messages file
    const messages = readMessages();
    messages.unshift(newMessage); // Add new message at the beginning
    
    if (saveMessages(messages)) {
        console.log('New message received:');
        console.log('Name:', name);
        console.log('Email:', email);
        console.log('Message:', message);
        
        res.json({ 
            success: true, 
            message: 'Thank you for your message! I will get back to you soon.' 
        });
    } else {
        res.status(500).json({ 
            success: false, 
            message: 'Failed to save message. Please try again.' 
        });
    }
});

// Mark message as read
app.put('/api/messages/:id/read', (req, res) => {
    const messageId = parseInt(req.params.id);
    const messages = readMessages();
    
    const messageIndex = messages.findIndex(msg => msg.id === messageId);
    if (messageIndex !== -1) {
        messages[messageIndex].read = true;
        if (saveMessages(messages)) {
            res.json({ success: true, message: 'Message marked as read' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to update message' });
        }
    } else {
        res.status(404).json({ success: false, message: 'Message not found' });
    }
});

// Delete message
app.delete('/api/messages/:id', (req, res) => {
    const messageId = parseInt(req.params.id);
    const messages = readMessages();
    
    const filteredMessages = messages.filter(msg => msg.id !== messageId);
    if (filteredMessages.length < messages.length) {
        if (saveMessages(filteredMessages)) {
            res.json({ success: true, message: 'Message deleted successfully' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to delete message' });
        }
    } else {
        res.status(404).json({ success: false, message: 'Message not found' });
    }
});

// API endpoint to get portfolio info
app.get('/api/portfolio', (req, res) => {
    const portfolioData = {
        name: "James Quaicoe",
        nickname: "Hero Hero",
        phone: "+233505166252",
        alternatePhone: "+233547774821",
        email: "james@example.com",
        bio: "Let's be friends in developing the World through Technology",
        services: "Contact me to develop projects for you at competitive rates"
    };
    
    res.json(portfolioData);
});

// API endpoint with parameter
app.get('/api/message/:wordCount', (req, res) => {
    const wordCount = parseInt(req.params.wordCount);
    
    if (wordCount > 1000) {
        return res.json({ 
            message: "Your input is too long. Please keep it under 1000 words." 
        });
    } else {
        return res.json({ 
            message: "Contact me on +233505166252 or call me on +233547774821" 
        });
    }
});

// Your original home route logic
app.get('/home', (req, res) => {
    const wordCount = parseInt(req.query.words) || 0;
    
    if (wordCount > 1000) {
        return res.send("Your input is more than 1000 words");
    } else {
        return res.send("Contact me on +233505166252 or call me on +233547774821");
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        success: false, 
        message: 'Something went wrong!' 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ 
        success: false, 
        message: 'Route not found' 
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Visit: http://localhost:${PORT}`);
    console.log(`Inbox: http://localhost:${PORT}/inbox`);
});