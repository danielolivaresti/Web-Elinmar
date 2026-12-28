@echo off
cd /d "%~dp0"
npx --yes tailwindcss@3.4.17 -c tailwind.config.js -i estilos-base.css -o tailwind.css --minify
pause
