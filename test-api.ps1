$headers = @{
    "Cookie" = "zhige_token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJlODUwNWI5Mi04NDk2LTRmYjQtYmFjMy01NWI4N2Q0MjkxYzUiLCJpYXQiOjE3NDQxMDAwMDAsImV4cCI6MTc0NDE4NjQwMH0.test"
}

# 测试数据看板 API
Write-Host "=== 测试数据看板 API ===" -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3001/api/admin/stats?timeRangeType=monthly&month=2026-04" -Headers $headers -Method GET
    Write-Host "VIP 会员数：" $response.data.businessOverview.vipMembers -ForegroundColor Green
    Write-Host "VIP 趋势：" $response.data.businessOverview.trends.vipMembers -ForegroundColor Green
} catch {
    Write-Host "错误：" $_.Exception.Message -ForegroundColor Red
}

# 测试用户列表 API
Write-Host "`n=== 测试用户列表 API ===" -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3001/api/admin/users?page=1&limit=20" -Headers $headers -Method GET
    Write-Host "VIP 会员统计：" $response.data.stats.vip -ForegroundColor Green
    Write-Host "总用户数：" $response.data.stats.total -ForegroundColor Green
} catch {
    Write-Host "错误：" $_.Exception.Message -ForegroundColor Red
}
