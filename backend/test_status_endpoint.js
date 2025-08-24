const { initializeDatabase } = require('./config/database');

async function testStatusEndpoint() {
  try {
    // Initialize the database
    await initializeDatabase();
    
    console.log('Testing /rooms/:id/status endpoint directly...');
    
    // Test updating room status to occupied via HTTP
    const http = require('http');
    const roomId = 4; // Use the room ID from the test
    
    // First login to get token
    const loginData = JSON.stringify({
      email: 'admin@hostel.com',
      password: 'admin123'
    });
    
    const loginOptions = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': loginData.length
      }
    };
    
    console.log('Logging in...');
    
    const loginReq = http.request(loginOptions, (loginRes) => {
      let loginResponse = '';
      loginRes.on('data', (chunk) => {
        loginResponse += chunk;
      });
      
      loginRes.on('end', () => {
        try {
          const loginResult = JSON.parse(loginResponse);
          if (loginRes.statusCode === 200 && loginResult.token) {
            console.log('✅ Login successful');
            
            // Test status endpoint
            const statusData = JSON.stringify({
              status: 'occupied'
            });
            
            const statusOptions = {
              hostname: 'localhost',
              port: 5000,
              path: `/api/rooms/${roomId}/status`,
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
                'Content-Length': statusData.length,
                'Authorization': `Bearer ${loginResult.token}`
              }
            };
            
            console.log('Calling status endpoint...');
            
            const statusReq = http.request(statusOptions, (statusRes) => {
              let statusResponse = '';
              statusRes.on('data', (chunk) => {
                statusResponse += chunk;
              });
              
              statusRes.on('end', () => {
                console.log(`Status Code: ${statusRes.statusCode}`);
                console.log('Response:', statusResponse);
                
                if (statusRes.statusCode === 200) {
                  console.log('✅ Status endpoint call successful');
                  
                  // Check the room status
                  const checkOptions = {
                    hostname: 'localhost',
                    port: 5000,
                    path: `/api/rooms/${roomId}`,
                    method: 'GET',
                    headers: {
                      'Authorization': `Bearer ${loginResult.token}`
                    }
                  };
                  
                  const checkReq = http.request(checkOptions, (checkRes) => {
                    let checkResponse = '';
                    checkRes.on('data', (chunk) => {
                      checkResponse += chunk;
                    });
                    
                    checkRes.on('end', () => {
                      console.log('Room status after update:');
                      console.log(checkResponse);
                    });
                  });
                  
                  checkReq.on('error', (error) => {
                    console.error('Check Error:', error);
                  });
                  
                  checkReq.end();
                  
                } else {
                  console.log('❌ Status endpoint call failed');
                }
              });
            });
            
            statusReq.on('error', (error) => {
              console.error('Status Error:', error);
            });
            
            statusReq.write(statusData);
            statusReq.end();
            
          } else {
            console.log('❌ Login failed:', loginResponse);
          }
        } catch (error) {
          console.error('Error parsing login response:', error);
        }
      });
    });
    
    loginReq.on('error', (error) => {
      console.error('Login Error:', error);
    });
    
    loginReq.write(loginData);
    loginReq.end();
    
  } catch (error) {
    console.error('Error testing status endpoint:', error);
  }
}

testStatusEndpoint();
