$headers = @{
    "Cookie" = "zhige_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJlODUwNWI5Mi04NDk2LTRmYjQtYmFjMy01NWI4N2Q0MjkxYzUiLCJpYXQiOjE3NDQxMDAwMDAsImV4cCI6MTc0NDE4NjQwMH0.test"
}

$response = Invoke-RestMethod -Uri "http://localhost:3001/api/admin/stats?timeRangeType=monthly&month=2026-04" -Headers $headers -Method GET

Write-Host "VIP 会员数：" $response.data.businessOverview.vipMembers
Write-Host "VIP 趋势：" $response.data.businessOverview.trends.vipMembers
Write-Host "用户分布:"
$response.data.totalUserDistribution | ForEach-Object {
    Write-Host "$($_.name): $($_.value)人"
}
