@echo off
rem Serves this folder at http://localhost:8080 so the 3D showroom can load its images.
cd /d "%~dp0"
start "" http://localhost:8080/
where python >nul 2>nul && (python -m http.server 8080) || (npx --yes serve -l 8080 .)
