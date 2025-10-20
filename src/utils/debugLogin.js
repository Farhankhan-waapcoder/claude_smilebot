// Debug utility for login testing
// Run this in browser console or use to test backend directly

export const debugLogin = async (email, password) => {
  console.log('=== LOGIN DEBUG START ===');
  console.log('Email:', email);
  console.log('Password:', password);

  // Test 1: Check if backend is reachable
  try {
    const healthCheck = await fetch('http://localhost:5070/api/auth/Login', {
      method: 'OPTIONS'
    });
    console.log('✅ Backend is reachable');
  } catch (error) {
    console.error('❌ Backend is NOT reachable:', error);
    return;
  }

  // Test 2: Check password hash (for debugging only)
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toLowerCase();
  console.log('Password SHA-256 hash:', hashHex);

  // Test 3: Try login
  try {
    const response = await fetch('http://localhost:5070/api/auth/Login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password })
    });

    console.log('Response Status:', response.status);
    console.log('Response OK:', response.ok);

    const data = await response.json();
    console.log('Response Data:', data);

    if (data.success) {
      console.log('✅ LOGIN SUCCESSFUL');
      console.log('Access Token:', data.accessToken);
      console.log('Role:', data.role);
    } else {
      console.error('❌ LOGIN FAILED:', data.message);
    }
  } catch (error) {
    console.error('❌ Request failed:', error);
  }

  console.log('=== LOGIN DEBUG END ===');
};

// Quick test function for browser console
window.testLogin = (email, password) => {
  debugLogin(email, password);
};

// SQL query to check user exists
export const generateCheckUserSQL = (email) => {
  return `
-- Check if user exists in database
SELECT
    UserId,
    Email,
    FullName,
    RoleId,
    IsActive,
    PasswordHash,
    CASE
        WHEN RoleId = 1 THEN 'SuperAdmin'
        WHEN RoleId = 2 THEN 'CompanyAdmin'
        ELSE 'Staff'
    END AS RoleName
FROM Users
WHERE Email = '${email}';

-- If password hash needed, generate with:
-- PowerShell:
-- $password = "YourPassword";
-- $hash = [System.Security.Cryptography.SHA256]::Create().ComputeHash([System.Text.Encoding]::UTF8.GetBytes($password));
-- ($hash | ForEach-Object { $_.ToString("X2") }) -join ""
  `;
};

export default { debugLogin, generateCheckUserSQL };
