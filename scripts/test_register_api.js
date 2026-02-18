// Native fetch in Node 18+

async function testRegistration() {
    console.log('Testing Registration API...');
    try {
        const response = await fetch('http://localhost:5002/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: "Test Patient API",
                age: 40,
                gender: "Male",
                phone: "9988776655",
                address: "Test API Address",
                email: "test.api@example.com",
                type: "new",
                fee: 300,
                mrType: "paid"
            })
        });

        const data = await response.json();
        console.log('Status Code:', response.status);
        console.log('Response Body:', data);

        if (data.success) {
            console.log("TEST PASSED: Patient Registered Successfully.");
        } else {
            console.log("TEST FAILED: API return success=false.");
        }
    } catch (err) {
        console.error('TEST ERROR: Could not connect to API:', err.message);
    }
}

testRegistration();
