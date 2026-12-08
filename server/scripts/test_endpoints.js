async function testBackend() {
  try {
    // 1. Login
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'teststudent@manastra.com',
        password: 'password123'
      })
    });
    const loginData = await loginRes.json();
    const token = loginData.token;
    if (!token) throw new Error('Login failed: ' + JSON.stringify(loginData));
    console.log('Login successful');

    // 2. Test learning-summary
    const summaryRes = await fetch('http://localhost:5000/api/users/learning-summary', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Learning Summary Status:', summaryRes.status);
    if (summaryRes.status === 200) {
      const data = await summaryRes.json();
      console.log('Pathways Count:', data.pathways.length);
    }

    // 3. Test careers/explore
    const exploreRes = await fetch('http://localhost:5000/api/careers/explore', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Explore Careers Status:', exploreRes.status);
    if (exploreRes.status === 200) {
      const data = await exploreRes.json();
      console.log('Careers Enrolled:', data.enrolledCount);
    }

    process.exit(0);
  } catch (err) {
    console.error('Test failed:', err.message);
    process.exit(1);
  }
}
testBackend();
