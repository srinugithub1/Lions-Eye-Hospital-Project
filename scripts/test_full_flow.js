
async function testFullFlow() {
    const baseUrl = 'http://localhost:5002'; // Correct port
    const timestamp = Date.now();
    const patientName = `Test Patient ${timestamp}`;

    console.log(`\n--- STARTING SYSTEM TEST: ${patientName} ---\n`);

    // 1. REGISTER PATIENT
    let patientId, visitId, opNumber;
    try {
        console.log('1. Registering Patient...');
        const regRes = await fetch(`${baseUrl}/api/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: patientName,
                age: 40,
                gender: "Male",
                phone: "9988776655",
                address: "Test Address",
                email: `test${timestamp}@example.com`,
                type: "new",
                fee: 500,
                mrType: "paid"
            })
        });
        const regData = await regRes.json();
        if (!regData.success) throw new Error('Registration failed: ' + regData.message);

        patientId = regData.patientId;
        opNumber = regData.opNumber;
        console.log(`   ✓ Registered. ID: ${patientId}, OP: ${opNumber}`);

    } catch (e) { console.error('FAIL:', e.message); return; }

    // 2. GET VISIT ID FROM SCREENING QUEUE
    try {
        console.log('2. Fetching Screening 1 Queue to find Visit ID...');
        const qRes = await fetch(`${baseUrl}/api/screening/queue`);
        const qData = await qRes.json();

        const visit = qData.queue.find(v => v.opNo === opNumber);
        if (!visit) throw new Error('Patient not found in Screening 1 Queue');

        visitId = visit.visitId;
        console.log(`   ✓ Found Visit ID: ${visitId}`);

    } catch (e) { console.error('FAIL:', e.message); return; }

    // 3. SUBMIT SCREENING 1
    try {
        console.log('3. Submitting Screening 1...');
        const s1Res = await fetch(`${baseUrl}/api/screening/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                visitId,
                patientId,
                formData: {
                    chiefComplaint: "Blurry vision",
                    htn: false, dm: false, asthma: false, tb: false,
                    unaidedDistanceOD: "6/60", unaidedDistanceOS: "6/60",
                    diagnosis: "Refractive Error",
                    optometristName: "Test Optom"
                }
            })
        });
        const s1Data = await s1Res.json();
        if (!s1Data.success) throw new Error('Screening 1 submit failed');
        console.log('   ✓ Screening 1 Submitted.');

    } catch (e) { console.error('FAIL:', e.message); return; }

    // 4. SUBMIT SCREENING 2
    try {
        console.log('4. Submitting Screening 2...');
        const s2Res = await fetch(`${baseUrl}/api/screening-two/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                visitId,
                patientId,
                formData: {
                    lidsOD: "Normal", lidsOS: "Normal",
                    corneaOD: "Clear", corneaOS: "Clear",
                    diagnosis: "Myopia",
                    doctorName: "Test Tech"
                }
            })
        });
        const s2Data = await s2Res.json();
        if (!s2Data.success) throw new Error('Screening 2 submit failed');
        console.log('   ✓ Screening 2 Submitted.');

    } catch (e) { console.error('FAIL:', e.message); return; }

    // 5. SUBMIT DOCTOR CONSULTATION
    try {
        console.log('5. Submitting Doctor Consultation...');
        const docRes = await fetch(`${baseUrl}/api/doctor/submit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                visitId,
                patientId,
                diagnosis: "Simple Myopia",
                prescription: [
                    { name: "Eye Drops", dosage: "1 drop", frequency: "BD", duration: "5 days" }
                ],
                docNotes: "Wear glasses regularly",
                doctorName: "Dr. Test",
                advice: "Review in 6 months",
                followUp: "2025-06-01"
            })
        });
        const docData = await docRes.json();
        if (!docData.success) throw new Error('Doctor submit failed: ' + docData.message);
        console.log('   ✓ Doctor Consultation Submitted.');
        console.log('\n--- SYSTEM TEST PASSED SUCCESSFULLY ---');

    } catch (e) { console.error('FAIL:', e.message); return; }
}

testFullFlow();
