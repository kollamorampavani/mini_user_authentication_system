const baseUrl = 'http://localhost:3000';

async function testSignup() {
    const randomEmail = `test${Math.floor(Math.random() * 10000)}@example.com`;
    const user = {
        name: 'TestUser' + Math.floor(Math.random() * 1000), // Randomize name too for clarity
        email: randomEmail,
        age: 25,
        location: 'New York',
        password: 'password123'
    };

    console.log('\n--- Testing POST /signup ---');
    console.log('Payload:', user);
    try {
        const res = await fetch(`${baseUrl}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        });
        const data = await res.json();
        console.log('Status:', res.status);
        console.log('Response:', data);
        return { email: user.email, name: user.name };
    } catch (err) {
        console.error('Signup failed:', err.message);
        return null;
    }
}

async function testProfile(name) {
    console.log(`\n--- Testing GET /myprofile?name=${name} ---`);
    try {
        const res = await fetch(`${baseUrl}/myprofile?name=${name}`);
        const data = await res.json();
        console.log('Status:', res.status);
        console.log('Response:', data);
    } catch (err) {
        console.error('Profile fetch failed:', err.message);
    }
}

async function run() {
    // Wait for server to potentially start if run immediately
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
        const user = await testSignup();
        if (user) {
            await testProfile(user.name);
        }
        // Test non-existent
        await testProfile('NonExistentOfTheWorld');
    } catch (e) {
        console.error(e);
    }
}

run();
