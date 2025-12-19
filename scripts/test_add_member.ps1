$ErrorActionPreference = 'Stop'
$rand = Get-Random -Maximum 100000
$email = "test$rand@example.com"
Write-Host "Using email: $email"

# Register
try {
  $reg = Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/auth/register" -ContentType "application/json" -Body (@{name='Test User'; email=$email; password='Password123'; phone='+22990000000'} | ConvertTo-Json)
  Write-Host "Register response:"; $reg | ConvertTo-Json -Depth 5
} catch {
  Write-Host "Register failed:" 
  if ($_.Exception -ne $null) { Write-Host $_.Exception.Message } else { Write-Host $_ }
  exit 1
}

# Login
try {
  $login = Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/auth/login" -ContentType "application/json" -Body (@{email=$email; password='Password123'} | ConvertTo-Json)
  $token = $login.token
  Write-Host "Token:" $token
} catch {
  Write-Host "Login failed:" 
  if ($_.Exception -ne $null) { Write-Host $_.Exception.Message } else { Write-Host $_ }
  exit 1
}

# Create group
try {
  $group = Invoke-RestMethod -Method Post -Uri "http://localhost:5000/api/tontines" -Headers @{ Authorization = "Bearer $token" } -ContentType "application/json" -Body (@{name='Groupe Test'; cotisationAmount=1000; frequency='monthly'} | ConvertTo-Json)
  Write-Host "Group created:"; $group | ConvertTo-Json -Depth 5
} catch {
  Write-Host "Create group failed:" 
  if ($_.Exception -ne $null) { Write-Host $_.Exception.Message } else { Write-Host $_ }
  exit 1
}

# Extract group id (supports different response shapes)
$groupId = $null
if ($group -ne $null) {
  if ($group.data -ne $null -and $group.data._id) { $groupId = $group.data._id }
  elseif ($group._id) { $groupId = $group._id }
  elseif ($group.id) { $groupId = $group.id }
}
Write-Host "GroupId:" $groupId
if (-not $groupId) { Write-Host "Impossible de trouver l'ID du groupe."; exit 1 }

# Add member
try {
  $add = Invoke-RestMethod -Method Post -Uri ("http://localhost:5000/api/tontines/$groupId/members") -Headers @{ Authorization = "Bearer $token" } -ContentType "application/json" -Body (@{name='Membre Test'; phone='+22997123456'} | ConvertTo-Json)
  Write-Host "Add member response:"; $add | ConvertTo-Json -Depth 5
} catch {
  Write-Host "Add member failed:" 
  if ($_.Exception -ne $null) { Write-Host $_.Exception.Message } else { Write-Host $_ }
  exit 1
}

Write-Host "Test script completed."