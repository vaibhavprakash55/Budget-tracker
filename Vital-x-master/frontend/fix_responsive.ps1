$file = 'c:\Users\mayan\start\src\index.css'
$content = Get-Content $file -Raw

# Fix summary-cards: force 4 columns on desktop
$content = $content -replace '(\.summary-cards \{[^}]*grid-template-columns: )repeat\(auto-fit, minmax\(160px, 1fr\)\)', '${1}repeat(4, 1fr)'

# Fix gap on summary cards too
$content = $content -replace '(\.summary-cards \{[^}]*gap: )1\.5rem', '${1}1rem'

Set-Content $file $content -NoNewline -Encoding UTF8
Write-Host "Summary cards fixed to 4 columns!"
