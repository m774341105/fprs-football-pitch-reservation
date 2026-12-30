param(
    [Parameter(Mandatory = $true)]
    [string]$RepoUrl
)

Write-Host "Configuring GitHub remote origin -> $RepoUrl" -ForegroundColor Cyan
$existing = git remote get-url origin 2>$null
if ($existing) {
    git remote set-url origin $RepoUrl
} else {
    git remote add origin $RepoUrl
}

Write-Host "Pushing production, dev, and all 4 student branches to GitHub..." -ForegroundColor Green
git push -u origin production dev student/mohannad-altarjumi student/hussein-habib student/ammar-almuhallal student/amjad-alqanawi

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nAll branches pushed successfully!" -ForegroundColor Green
    Write-Host "Next step for Team Leader (Mohannad):" -ForegroundColor Yellow
    Write-Host "1. Open GitHub -> Pull Requests -> Create PR from 'student/mohannad-altarjumi' into 'dev'."
    Write-Host "2. Invite Hussein, Ammar, and Amjad as Collaborators under Settings -> Collaborators."
    Write-Host "3. Enable Branch Protection on 'production' and 'dev' requiring PR + CI checks."
} else {
    Write-Host "Push failed. Check repository URL and GitHub authentication." -ForegroundColor Red
}
