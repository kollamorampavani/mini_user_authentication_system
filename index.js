const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const supabase = require('./supabaseClient');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());

// Signup API
app.post('/signup', async (req, res) => {
    try {
        const { name, email, age, location, password } = req.body;

        // Basic Validation
        if (!name || !email || !age || !location || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if user already exists
        const { data: existingUser, error: checkError } = await supabase
            .from('users1')
            .select('email')
            .eq('email', email)
            .single();

        // If .single() finds no rows, it returns an error with code 'PGRST116', which is fine.
        // If it finds a row, existingUser will be populated.
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists with this email' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert into Supabase
        const { data, error } = await supabase
            .from('users1')
            .insert([
                { name, email, age, location, password: hashedPassword }
            ])
            .select();

        if (error) {
            throw error;
        }

        res.status(201).json({ message: 'User registered successfully', user: data[0] });

    } catch (err) {
        console.error('Signup Error:', err);
        res.status(500).json({ error: 'Internal Server Error', details: err.message });
    }
});

// User Profile API
app.get('/myprofile', async (req, res) => {
    try {
        const { name } = req.query;

        if (!name) {
            return res.status(400).json({ error: 'Name query parameter is required' });
        }

        // Fetch user from Supabase (excluding password)
        const { data: users, error } = await supabase
            .from('users1')
            .select('id, name, email, age, location, created_at') // Explicitly selecting fields to exclude password
            .eq('name', name); // Note: Name might not be unique, requirement says "Fetch user using the name query parameter". 
        // If multiple users have same name, this will return all of them. 
        // Requirement implies returning a single user object: "Expected Response { ... }"
        // I'll return the first one found or handle multiple properly.
        // Given the ambiguity, usually ID is better, but I must follow requirement.
        // If multiple, I'll return the first one.

        if (error) {
            throw error;
        }

        if (!users || users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(users[0]);

    } catch (err) {
        console.error('Profile Error:', err);
        res.status(500).json({ error: 'Internal Server Error', details: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
